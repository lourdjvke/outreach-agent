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
    };
    notify?: {
      configure?: (opts: Record<string, unknown>) => void;
      register?: (opts: { userId?: string; tags?: string[]; meta?: Record<string, unknown> }) => Promise<unknown>;
      registerInBackground?: (opts: { userId?: string; tags?: string[]; meta?: Record<string, unknown> }) => Promise<unknown>;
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

async function registerWebSubscriber(userId: string): Promise<void> {
  const did = getDeviceId();
  try {
    await fetch(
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
  } catch {
    // Subscription failure should never break app flow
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

function configureApkNotifyBridge(userId: string): void {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  const did = getDeviceId();
  try {
    w.Mach?.notify?.configure?.({
      enabled: true,
      accountId: ACCOUNT_ID,
      projectSlug: PROJECT_SLUG,
      browserKey: BROWSER_KEY,
      userId,
      deviceId: did,
      pollIntervalMs: 12000,
      foregroundTitle: 'Outreach Agent active',
      foregroundBody: 'Monitoring replies, WhatsApp leads & alerts',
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

export async function requestPushPermissions(userId?: string): Promise<PushPermissionState> {
  const uid = userId || currentUserId;
  if (typeof window === 'undefined') return 'unsupported';

  if (isMachApkRuntime()) {
    const w = window as MachBridgeWindow;
    if (uid) configureApkNotifyBridge(uid);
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

export async function syncMachBackgroundStatus(paused: boolean, openAlertCount: number): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    await w.Mach?.background?.updateNotification?.({
      title: paused ? 'Outreach Agent paused' : 'Outreach Agent active',
      body: paused
        ? 'Sending paused — tap to resume anytime'
        : openAlertCount > 0
        ? `${openAlertCount} update${openAlertCount === 1 ? '' : 's'} need your attention`
        : 'Monitoring replies, WhatsApp leads & alerts',
    });
  } catch {
    // Ignore if :mach_bg is not running yet
  }
}

export async function subscribeMachNotify(
  userId: string,
  options?: { autoPrompt?: boolean }
): Promise<PushPermissionState> {
  if (!userId || typeof window === 'undefined') return 'unsupported';
  currentUserId = userId;
  initMachDisplay();

  if (isMachApkRuntime()) {
    const w = window as MachBridgeWindow;
    configureApkNotifyBridge(userId);
    try {
      await w.Mach?.notifications?.requestPermission?.();
      await w.Mach?.background?.ensureUnrestricted?.().catch(() => {});
      await w.Mach?.notify?.registerInBackground?.({
        userId,
        tags: ['outreach-agent', 'mobile-apk'],
      }).catch(() => {});
    } catch {
      // Ignore transient permission errors
    }
    await registerWebSubscriber(userId);
    if (pollTimer === null) {
      pollTimer = window.setInterval(() => {
        void pollNotifications();
      }, 20000);
    }
    return getPushPermissionStatus();
  }

  // Web runtime: request browser permission cleanly when still default & allowed
  let perm: PushPermissionState =
    typeof Notification !== 'undefined' ? (Notification.permission as PushPermissionState) : 'unsupported';

  if (options?.autoPrompt !== false && perm === 'default' && typeof Notification !== 'undefined') {
    try {
      perm = (await Notification.requestPermission()) as PushPermissionState;
    } catch {
      // Browsers requiring user gesture keep 'default' until user clicks the 1-tap prompt
    }
  }

  await registerWebSubscriber(userId);

  if (pollTimer === null) {
    pollTimer = window.setInterval(() => {
      void pollNotifications();
    }, 20000);
  }
  return perm;
}

export function stopMachNotify(): void {
  currentUserId = '';
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
}
