// Hybrid Web + Mach Android APK notification client & bridge manager.
// Strictly uses window.Mach.isMachApk() / window.Mach.env.isMachApk() before executing
// any native APK-only bridges and never fakes permission grants in Web previews.

const NOTIFY_ORIGIN = 'https://notify.getmach.cloud';
const ACCOUNT_ID = '75a80e655f62ceb9c9b94eba9dc3ae89';
const PROJECT_SLUG = 'outreach-agent';
const BROWSER_KEY = '2a15e1fd37c7ce00f87bd51b4548f3c2450f4c948ff373450574a20fb41ea306';
const APP_ICON_URL = 'https://outreach-agent.getmach.cloud/icon.png';

const SEEN_KEY = '__mach_notify_seen__';
const DID_KEY = '__mach_notify_did__';

export type PushPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export interface PersistentStatusInput {
  paused: boolean;
  state: 'running' | 'idle';
  message?: string;
  operation?: string;
  openAlertCount?: number;
  unattendedWaCount?: number;
}

interface NotifyMessage {
  id?: string;
  title?: string;
  body?: string;
  url?: string;
  route?: string;
  data?: Record<string, unknown>;
}

interface MachBridgeWindow extends Window {
  Mach?: {
    isMachApk?: () => boolean;
    isWeb?: () => boolean;
    env?: {
      isMachApk?: () => boolean;
      isWeb?: () => boolean;
      getInfo?: () => Record<string, unknown>;
    };
    display?: {
      setDrawUnderStatusBar?: (enabled: boolean) => Promise<unknown> | void;
      setOrientation?: (orientation: string) => Promise<unknown> | void;
    };
    notifications?: {
      checkPermission?: () => Promise<{ granted?: boolean; permission?: string } | boolean>;
      requestPermission?: () => Promise<{ granted?: boolean; permission?: string } | boolean>;
      openSettings?: () => Promise<unknown> | void;
      show?: (msg: Record<string, unknown>) => Promise<unknown> | void;
    };
    background?: {
      ensureUnrestricted?: () => Promise<unknown>;
      updateNotification?: (opts: { title: string; body: string }) => Promise<unknown>;
      onTick?: (fn: () => void) => void;
    };
    notify?: {
      configure?: (opts: Record<string, unknown>) => void;
      register?: (opts: { userId?: string; tags?: string[]; meta?: Record<string, unknown> }) => Promise<unknown>;
      registerInBackground?: (opts: { userId?: string; tags?: string[]; meta?: Record<string, unknown> }) => Promise<unknown>;
      getSubscriber?: () => Promise<Record<string, unknown> | null>;
      onMessage?: (fn: (msg: NotifyMessage) => void) => void;
    };
    haptics?: {
      impact?: (style: 'light' | 'medium' | 'heavy') => void;
      notify?: (type: 'success' | 'warning' | 'error') => void;
    };
  };
}

let pollTimer: number | null = null;
let currentUserId = '';
let cachedDeviceId = '';
let messageHooked = false;
let bgTickHooked = false;
let lastForegroundCopy = {
  title: 'Outreach Agent · Idle',
  body: 'Syncing live status from your workspace',
};

export function isMachApkRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as MachBridgeWindow;
  try {
    return Boolean(w.Mach?.isMachApk?.() || w.Mach?.env?.isMachApk?.());
  } catch {
    return false;
  }
}

export function initMachDisplay(): void {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    void w.Mach?.display?.setDrawUnderStatusBar?.(true);
    void w.Mach?.display?.setOrientation?.('portrait');
  } catch {
    // Ignore unsupported display bridge calls
  }
}

function normalizePermResult(raw: unknown): PushPermissionState {
  if (raw === true || raw === 'granted') return 'granted';
  if (raw === false || raw === 'denied') return 'denied';
  if (raw && typeof raw === 'object') {
    const obj = raw as { granted?: boolean; permission?: string; status?: string };
    if (obj.granted === true || obj.permission === 'granted' || obj.status === 'granted') {
      return 'granted';
    }
    if (obj.permission === 'denied' || obj.status === 'denied') {
      return 'denied';
    }
    if (obj.permission === 'default' || obj.permission === 'prompt') {
      return 'default';
    }
  }
  return 'default';
}

export async function getPushPermissionStatus(): Promise<PushPermissionState> {
  if (typeof window === 'undefined') return 'unsupported';
  if (isMachApkRuntime()) {
    const w = window as MachBridgeWindow;
    try {
      const check = await w.Mach?.notifications?.checkPermission?.();
      if (check !== undefined) return normalizePermResult(check);
    } catch {
      // Fallback below
    }
    return 'default';
  }
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission as PushPermissionState;
}

export async function getMachNotifySubscribed(): Promise<boolean> {
  if (!isMachApkRuntime()) return false;
  const w = window as MachBridgeWindow;
  try {
    const sub = await w.Mach?.notify?.getSubscriber?.();
    if (sub && (sub.deviceId || sub.id || sub.subscribed === true || sub.userId)) {
      return true;
    }
  } catch {
    // Fall back to permission status check when subscriber object isn't returned
  }
  const perm = await getPushPermissionStatus();
  return perm === 'granted' && Boolean(currentUserId || window.localStorage.getItem(DID_KEY));
}

function getDeviceId(): string {
  if (cachedDeviceId) return cachedDeviceId;
  try {
    const existing = window.localStorage.getItem(DID_KEY);
    if (existing) {
      cachedDeviceId = existing;
      return existing;
    }
    const created = `mach_${isMachApkRuntime() ? 'apk' : 'web'}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(DID_KEY, created);
    cachedDeviceId = created;
    return created;
  } catch {
    cachedDeviceId = `mach_${isMachApkRuntime() ? 'apk' : 'web'}_${Math.random().toString(36).slice(2, 12)}`;
    return cachedDeviceId;
  }
}

function getSeenMap(): Record<string, number> {
  try {
    return JSON.parse(window.localStorage.getItem(SEEN_KEY) || '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

function markSeen(id: string): void {
  try {
    const map = getSeenMap();
    map[id] = Date.now();
    const keys = Object.keys(map);
    if (keys.length > 120) {
      keys.slice(0, keys.length - 100).forEach((k) => delete map[k]);
    }
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage restriction errors in sandboxed iframes
  }
}

async function deliverLocal(msg: NotifyMessage): Promise<void> {
  if (isMachApkRuntime()) {
    const w = window as MachBridgeWindow;
    try {
      if (w.Mach?.notifications?.show) {
        await w.Mach.notifications.show({
          title: msg.title || 'Outreach agent',
          body: msg.body || '',
          route: msg.route || (typeof msg.data?.route === 'string' ? msg.data.route : '/'),
          borderless: true,
        });
        return;
      }
    } catch {
      // Fall through if show fails
    }
  }
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const n = new Notification(msg.title || 'Outreach agent', {
        body: msg.body || '',
        icon: './icon.png',
        badge: './icon.png',
        data: msg,
      });
      n.onclick = () => {
        try {
          window.focus();
          const targetRoute =
            msg.route || (typeof msg.data?.route === 'string' ? msg.data.route : '');
          if (targetRoute && targetRoute.startsWith('/')) {
            window.location.hash = `#${targetRoute}`;
          }
          n.close();
        } catch {
          // Ignore focus errors
        }
      };
    }
  } catch {
    // Notifications optional when unsupported or denied
  }
}

async function registerWebSubscriber(userId: string): Promise<boolean> {
  const did = getDeviceId();
  try {
    const res = await fetch(
      `${NOTIFY_ORIGIN}/subscribe/${encodeURIComponent(ACCOUNT_ID)}/${encodeURIComponent(
        PROJECT_SLUG
      )}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Mach-Notify-Key': BROWSER_KEY,
        },
        body: JSON.stringify({
          deviceId: did,
          userId,
          tags: ['outreach-agent', isMachApkRuntime() ? 'mobile-apk' : 'web'],
          platform: isMachApkRuntime() ? 'android' : 'web',
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

async function pollNotifications(): Promise<void> {
  if (!currentUserId) return;
  try {
    const did = getDeviceId();
    const url = `${NOTIFY_ORIGIN}/poll/${encodeURIComponent(ACCOUNT_ID)}/${encodeURIComponent(
      PROJECT_SLUG
    )}/${encodeURIComponent(did)}?userId=${encodeURIComponent(currentUserId)}`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = (await res.json()) as { ok?: boolean; messages?: NotifyMessage[] };
    if (!data?.ok || !Array.isArray(data.messages)) return;
    const seen = getSeenMap();
    for (const msg of data.messages) {
      if (!msg?.id || seen[msg.id]) continue;
      markSeen(msg.id);
      await deliverLocal(msg);
    }
  } catch {
    // Silent retry on next interval
  }
}

export function formatPersistentNotificationCopy(input: PersistentStatusInput): {
  title: string;
  body: string;
} {
  const openCount = Number(input.openAlertCount) || 0;
  const waCount = Number(input.unattendedWaCount) || 0;
  const detailMsg = String(input.message || '').trim();
  const opMsg = String(input.operation || '').trim();

  if (input.paused) {
    return {
      title: 'Outreach Agent · Paused',
      body:
        waCount > 0
          ? `Paused · ${waCount} WhatsApp lead${waCount === 1 ? '' : 's'} waiting`
          : 'Paused · Nothing is being sent',
    };
  }

  if (input.state === 'running') {
    const extra =
      waCount > 0
        ? ` · ${waCount} WA waiting`
        : openCount > 0
        ? ` · ${openCount} alert${openCount === 1 ? '' : 's'}`
        : '';
    return {
      title: 'Outreach Agent · Working',
      body: `${detailMsg || opMsg || 'Working through your outreach queue'}${extra}`.slice(0, 120),
    };
  }

  const idleSummary =
    waCount > 0
      ? `${waCount} WhatsApp lead${waCount === 1 ? '' : 's'} waiting`
      : openCount > 0
      ? `${openCount} update${openCount === 1 ? '' : 's'} need attention`
      : detailMsg || 'Waiting for the next agent run';

  return {
    title: 'Outreach Agent · Idle',
    body: idleSummary.slice(0, 120),
  };
}

function configureApkNotifyBridge(
  userId: string,
  copy: { title: string; body: string } = lastForegroundCopy
): void {
  if (!isMachApkRuntime() || !userId) return;
  const w = window as MachBridgeWindow;
  const did = getDeviceId();
  lastForegroundCopy = copy;
  try {
    w.Mach?.notify?.configure?.({
      enabled: true,
      accountId: ACCOUNT_ID,
      projectSlug: PROJECT_SLUG,
      browserKey: BROWSER_KEY,
      userId,
      deviceId: did,
      pollIntervalMs: 12000,
      foregroundTitle: copy.title,
      foregroundBody: copy.body,
      iconUrl: APP_ICON_URL,
    });
    if (!messageHooked && w.Mach?.notify?.onMessage) {
      messageHooked = true;
      w.Mach.notify.onMessage((msg) => {
        if (msg?.id) markSeen(msg.id);
      });
    }
  } catch {
    // Ignore native bridge error
  }
}

export function registerBackgroundTickWatcher(onTick: () => void): void {
  if (!isMachApkRuntime() || bgTickHooked) return;
  const w = window as MachBridgeWindow;
  try {
    if (w.Mach?.background?.onTick) {
      bgTickHooked = true;
      w.Mach.background.onTick(onTick);
    }
  } catch {
    // Ignore if unavailable
  }
}

export async function requestPushPermissions(userId?: string): Promise<PushPermissionState> {
  const uid = userId || currentUserId;
  if (typeof window === 'undefined') return 'unsupported';

  if (isMachApkRuntime()) {
    const w = window as MachBridgeWindow;
    if (uid) configureApkNotifyBridge(uid, lastForegroundCopy);
    try {
      const res = await w.Mach?.notifications?.requestPermission?.();
      const status = res !== undefined ? normalizePermResult(res) : await getPushPermissionStatus();
      await w.Mach?.background?.ensureUnrestricted?.().catch(() => {});
      if (uid) {
        await w.Mach?.notify?.registerInBackground?.({
          userId: uid,
          tags: ['outreach-agent', 'mobile-apk'],
        }).catch(() => {});
        await registerWebSubscriber(uid);
        await w.Mach?.background?.updateNotification?.(lastForegroundCopy).catch(() => {});
      }
      return status;
    } catch {
      return getPushPermissionStatus();
    }
  }

  if (typeof Notification === 'undefined') return 'unsupported';
  try {
    let perm: PushPermissionState = Notification.permission as PushPermissionState;
    if (perm === 'default') {
      perm = (await Notification.requestPermission()) as PushPermissionState;
    }
    if (uid) {
      await registerWebSubscriber(uid);
    }
    return perm;
  } catch {
    return getPushPermissionStatus();
  }
}

export async function openSystemNotificationSettings(): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    await w.Mach?.notifications?.openSettings?.();
  } catch {
    // Ignore if unavailable
  }
}

export async function syncMachBackgroundStatus(input: PersistentStatusInput): Promise<void> {
  const copy = formatPersistentNotificationCopy(input);
  lastForegroundCopy = copy;
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  if (currentUserId) {
    configureApkNotifyBridge(currentUserId, copy);
  }
  try {
    await w.Mach?.background?.updateNotification?.(copy);
  } catch {
    // Ignore if :mach_bg is not running yet
  }
}

export async function subscribeMachNotify(
  userId: string,
  options?: { autoPrompt?: boolean }
): Promise<{ permission: PushPermissionState; subscribed: boolean }> {
  if (!userId || typeof window === 'undefined') {
    return { permission: 'unsupported', subscribed: false };
  }
  currentUserId = userId;
  initMachDisplay();

  if (isMachApkRuntime()) {
    const w = window as MachBridgeWindow;
    configureApkNotifyBridge(userId, lastForegroundCopy);
    try {
      await w.Mach?.notifications?.requestPermission?.();
      await w.Mach?.background?.ensureUnrestricted?.().catch(() => {});
      await w.Mach?.notify?.registerInBackground?.({
        userId,
        tags: ['outreach-agent', 'mobile-apk'],
      }).catch(() => {});
      await w.Mach?.background?.updateNotification?.(lastForegroundCopy).catch(() => {});
    } catch {
      // Ignore transient permission errors
    }
    const webSub = await registerWebSubscriber(userId);
    if (pollTimer === null) {
      pollTimer = window.setInterval(() => {
        void pollNotifications();
      }, 20000);
    }
    const [permission, nativeSub] = await Promise.all([
      getPushPermissionStatus(),
      getMachNotifySubscribed(),
    ]);
    return { permission, subscribed: nativeSub || (webSub && permission === 'granted') };
  }

  let perm: PushPermissionState =
    typeof Notification !== 'undefined' ? (Notification.permission as PushPermissionState) : 'unsupported';

  if (options?.autoPrompt !== false && perm === 'default' && typeof Notification !== 'undefined') {
    try {
      perm = (await Notification.requestPermission()) as PushPermissionState;
    } catch {
      // Browsers requiring user gesture keep 'default' until user clicks the 1-tap prompt
    }
  }

  const webSub = await registerWebSubscriber(userId);

  if (pollTimer === null) {
    pollTimer = window.setInterval(() => {
      void pollNotifications();
    }, 20000);
  }
  return { permission: perm, subscribed: webSub && perm === 'granted' };
}

export function stopMachNotify(): void {
  currentUserId = '';
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
}
