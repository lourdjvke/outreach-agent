// Hybrid Web + Mach Android APK notification & local outreach bridge manager.
// Strictly uses window.Mach.isMachApk() / window.Mach.env.isMachApk() before executing
// any native APK-only bridges and never fakes permission grants or installed apps in Web previews.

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

export interface DetectedLocalAppChannel {
  id: string;
  packageName: string;
  name: string;
  installed: boolean;
  category?: string;
}

interface NotifyMessage {
  id?: string;
  title?: string;
  body?: string;
  url?: string;
  route?: string;
  data?: Record<string, unknown>;
}

interface RawLocalChannelEntry {
  id?: string;
  channel?: string;
  packageName?: string;
  name?: string;
  installed?: boolean;
  category?: string;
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
      onCaptured?: (fn: (ev: Record<string, unknown>) => void) => () => void;
    };
    background?: {
      ensureUnrestricted?: () => Promise<unknown>;
      updateNotification?: (opts: { title: string; body: string }) => Promise<unknown>;
      updateStats?: (opts: Record<string, unknown>) => Promise<unknown>;
      isIgnoringBatteryOptimizations?: () => Promise<boolean>;
      isDeviceLocked?: () => Promise<boolean>;
      onTick?: (fn: () => void) => void;
    };
    overlay?: {
      checkPermission?: () => Promise<boolean>;
      requestPermission?: () => Promise<unknown>;
    };
    permissions?: {
      check?: (perm: string) => Promise<{ granted?: boolean } | boolean | string>;
      request?: (perm: string) => Promise<unknown>;
      openSettings?: (id: string) => Promise<{ ok?: boolean; id?: string; error?: string }>;
    };
    notify?: {
      configure?: (opts: Record<string, unknown>) => void;
      register?: (opts: { userId?: string; tags?: string[]; meta?: Record<string, unknown> }) => Promise<unknown>;
      registerInBackground?: (opts: { userId?: string; tags?: string[]; meta?: Record<string, unknown> }) => Promise<unknown>;
      getSubscriber?: () => Promise<Record<string, unknown> | null>;
      onMessage?: (fn: (msg: NotifyMessage) => void) => void;
    };
    whatsapp?: {
      getStatus?: () => Promise<{
        personalInstalled?: boolean;
        businessInstalled?: boolean;
        whatsappInstalled?: boolean;
        whatsappBusinessInstalled?: boolean;
        preferredPackage?: string;
        accessibilityRunning?: boolean;
      }>;
      configure?: (opts: Record<string, unknown>) => Promise<unknown> | void;
      send?: (opts: Record<string, unknown>) => Promise<{
        ok?: boolean;
        status?: string;
        mode?: string;
        channel?: string;
        package?: string;
        assistClickedSend?: boolean;
        error?: string;
      }>;
      onIncoming?: (fn: (ev: Record<string, unknown>) => void) => () => void;
    };
    localApps?: {
      checkPermission?: () => Promise<{
        ok?: boolean;
        granted?: boolean;
        listenerEnabled?: boolean;
        listenerRunning?: boolean;
        notificationListenerEnabled?: boolean;
        notificationListenerRunning?: boolean;
        accessibilityRunning?: boolean;
      }>;
      requestPermission?: () => Promise<unknown>;
      openListenerSettings?: () => Promise<unknown>;
      openAccessibilitySettings?: () => Promise<unknown>;
      listChannels?: () => Promise<{
        channels?: RawLocalChannelEntry[];
        accessibilityEnabled?: boolean;
        accessibilityRunning?: boolean;
        notificationListenerRunning?: boolean;
      } | RawLocalChannelEntry[]>;
      isInstalled?: (pkgOrAlias: string) => Promise<{ installed?: boolean; packageName?: string } | boolean>;
      configure?: (opts: Record<string, unknown>) => Promise<unknown> | void;
      send?: (opts: Record<string, unknown>) => Promise<{
        ok?: boolean;
        status?: string;
        mode?: string;
        channel?: string;
        packageName?: string;
        assistClickedSend?: boolean;
        error?: string;
      }>;
      pollNow?: () => Promise<unknown>;
      onIncoming?: (fn: (ev: Record<string, unknown>) => void) => () => void;
    };
    accessibility?: {
      isEnabled?: () => Promise<boolean>;
      isRunning?: () => Promise<boolean>;
      checkPermission?: () => Promise<{ enabled?: boolean; running?: boolean; granted?: boolean } | boolean>;
      openSettings?: () => Promise<unknown> | void;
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
  title: 'Abbadon: AI is inactive',
  body: '0 jobs sent • Last active: --',
};

const OUTREACH_CHANNEL_CATALOG: Array<{
  id: string;
  packageName: string;
  defaultName: string;
  category: string;
}> = [
  { id: 'whatsapp', packageName: 'com.whatsapp', defaultName: 'WhatsApp', category: 'messaging' },
  { id: 'whatsapp_business', packageName: 'com.whatsapp.w4b', defaultName: 'WhatsApp Business', category: 'messaging' },
  { id: 'linkedin', packageName: 'com.linkedin.android', defaultName: 'LinkedIn', category: 'social' },
  { id: 'instagram', packageName: 'com.instagram.android', defaultName: 'Instagram', category: 'social' },
  { id: 'x', packageName: 'com.twitter.android', defaultName: 'X (Twitter)', category: 'social' },
  { id: 'facebook', packageName: 'com.facebook.katana', defaultName: 'Facebook', category: 'social' },
  { id: 'messenger', packageName: 'com.facebook.orca', defaultName: 'Messenger', category: 'messaging' },
  { id: 'telegram', packageName: 'org.telegram.messenger', defaultName: 'Telegram', category: 'messaging' },
  { id: 'signal', packageName: 'org.thoughtcrime.securesms', defaultName: 'Signal', category: 'messaging' },
  { id: 'gmail', packageName: 'com.google.android.gm', defaultName: 'Gmail', category: 'email' },
  { id: 'sms', packageName: 'com.google.android.apps.messaging', defaultName: 'Messages (SMS)', category: 'messaging' },
];

export function normalizeChannelId(raw?: string, pkg?: string): string {
  const p = String(pkg || '').trim().toLowerCase();
  if (p === 'com.whatsapp') return 'whatsapp';
  if (p === 'com.whatsapp.w4b') return 'whatsapp_business';
  if (p === 'com.linkedin.android') return 'linkedin';
  if (p === 'com.instagram.android') return 'instagram';
  if (p === 'com.twitter.android') return 'x';
  if (p === 'com.facebook.katana') return 'facebook';
  if (p === 'com.facebook.orca') return 'messenger';
  if (p === 'org.telegram.messenger' || p === 'org.telegram.plus') return 'telegram';
  if (p === 'org.thoughtcrime.securesms') return 'signal';
  if (p === 'com.google.android.gm') return 'gmail';
  if (p === 'com.google.android.apps.messaging') return 'sms';
  const k = String(raw || '').trim().toLowerCase();
  if (k === 'whatsapp_personal' || k === 'wa' || k === 'personal') return 'whatsapp';
  if (k === 'w4b' || k === 'business' || k === 'wa_business') return 'whatsapp_business';
  if (k === 'twitter') return 'x';
  return k;
}

export function isMachApkRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as MachBridgeWindow & { MachBridge?: unknown };
  try {
    return Boolean(w.MachBridge || w.Mach?.isMachApk?.() || w.Mach?.env?.isMachApk?.());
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

export async function checkAccessibilityReady(): Promise<{ enabled: boolean; running: boolean }> {
  if (!isMachApkRuntime()) return { enabled: false, running: false };
  const w = window as MachBridgeWindow;
  try {
    const chk = await w.Mach?.accessibility?.checkPermission?.();
    if (chk && typeof chk === 'object') {
      return {
        enabled: Boolean(chk.enabled),
        running: Boolean(chk.running),
      };
    }
    const [en, run] = await Promise.all([
      w.Mach?.accessibility?.isEnabled?.().catch(() => false),
      w.Mach?.accessibility?.isRunning?.().catch(() => false),
    ]);
    return { enabled: Boolean(en), running: Boolean(run) };
  } catch {
    return { enabled: false, running: false };
  }
}

export async function openAppDetailsSettings(): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    await w.Mach?.permissions?.openSettings?.('appDetails');
  } catch {
    // Ignore if unavailable
  }
}

export async function openDeviceAccessibilitySettings(): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    if (w.Mach?.permissions?.openSettings) {
      const res = await w.Mach.permissions.openSettings('accessibilityControl');
      if (res?.ok) return;
    }
    if (w.Mach?.accessibility?.openSettings) {
      await w.Mach.accessibility.openSettings();
      return;
    }
    await w.Mach?.localApps?.openAccessibilitySettings?.();
  } catch {
    // Ignore if unavailable
  }
}

export async function checkNotificationListenerReady(): Promise<{ enabled: boolean; running: boolean }> {
  if (!isMachApkRuntime()) return { enabled: false, running: false };
  const w = window as MachBridgeWindow;
  try {
    const lp = await w.Mach?.localApps?.checkPermission?.();
    if (lp && typeof lp === 'object') {
      const enabled = Boolean(
        lp.notificationListenerEnabled ?? lp.listenerEnabled ?? lp.granted
      );
      const running = Boolean(
        lp.notificationListenerRunning ?? lp.listenerRunning
      );
      if (enabled || running) return { enabled, running };
    }
    const np = await w.Mach?.notifications?.checkPermission?.() as {
      listenerEnabled?: boolean;
      listenerRunning?: boolean;
      notificationListenerEnabled?: boolean;
      notificationListenerRunning?: boolean;
    } | undefined;
    if (np && typeof np === 'object') {
      return {
        enabled: Boolean(np.notificationListenerEnabled ?? np.listenerEnabled),
        running: Boolean(np.notificationListenerRunning ?? np.listenerRunning),
      };
    }
  } catch {
    // Ignore permission lookup errors
  }
  return { enabled: false, running: false };
}

export async function openDeviceListenerSettings(): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    if (w.Mach?.permissions?.openSettings) {
      const res = await w.Mach.permissions.openSettings('notificationListener');
      if (res?.ok) return;
    }
    if (w.Mach?.localApps?.openListenerSettings) {
      await w.Mach.localApps.openListenerSettings();
      return;
    }
    if (w.Mach?.localApps?.requestPermission) {
      await w.Mach.localApps.requestPermission();
      return;
    }
  } catch {
    // Ignore if unavailable
  }
}

export async function detectInstalledOutreachApps(): Promise<{
  channels: DetectedLocalAppChannel[];
  accessibilityEnabled: boolean;
  accessibilityRunning: boolean;
  listenerEnabled: boolean;
  listenerRunning: boolean;
}> {
  if (!isMachApkRuntime()) {
    return {
      channels: [],
      accessibilityEnabled: false,
      accessibilityRunning: false,
      listenerEnabled: false,
      listenerRunning: false,
    };
  }
  const w = window as MachBridgeWindow;
  const map = new Map<string, DetectedLocalAppChannel>();
  let a11yEnabled = false;
  let a11yRunning = false;
  let listenerEnabled = false;
  let listenerRunning = false;

  try {
    const listRes = await w.Mach?.localApps?.listChannels?.();
    const rawList: RawLocalChannelEntry[] = Array.isArray(listRes)
      ? listRes
      : Array.isArray(listRes?.channels)
      ? listRes.channels
      : [];
    if (listRes && !Array.isArray(listRes)) {
      a11yEnabled = Boolean(listRes.accessibilityEnabled);
      a11yRunning = Boolean(listRes.accessibilityRunning);
      listenerRunning = Boolean(listRes.notificationListenerRunning);
    }
    for (const item of rawList) {
      const id = normalizeChannelId(item.id || item.channel, item.packageName);
      if (!id) continue;
      const meta = OUTREACH_CHANNEL_CATALOG.find((c) => c.id === id);
      if (!meta) continue;
      const existing = map.get(id);
      const installed = Boolean(item.installed);
      if (!existing || (!existing.installed && installed)) {
        map.set(id, {
          id,
          packageName: item.packageName || meta.packageName,
          name: item.name || meta.defaultName,
          installed,
          category: item.category || meta.category,
        });
      }
    }
  } catch {
    // Fallback below
  }

  try {
    const waStatus = await w.Mach?.whatsapp?.getStatus?.();
    if (waStatus) {
      if (typeof waStatus.accessibilityRunning === 'boolean') {
        a11yRunning = a11yRunning || waStatus.accessibilityRunning;
      }
      const personalOk = Boolean(waStatus.personalInstalled ?? waStatus.whatsappInstalled);
      const businessOk = Boolean(waStatus.businessInstalled ?? waStatus.whatsappBusinessInstalled);
      if (personalOk && !map.get('whatsapp')?.installed) {
        map.set('whatsapp', {
          id: 'whatsapp',
          packageName: 'com.whatsapp',
          name: 'WhatsApp',
          installed: true,
          category: 'messaging',
        });
      }
      if (businessOk && !map.get('whatsapp_business')?.installed) {
        map.set('whatsapp_business', {
          id: 'whatsapp_business',
          packageName: 'com.whatsapp.w4b',
          name: 'WhatsApp Business',
          installed: true,
          category: 'messaging',
        });
      }
    }
  } catch {
    // Ignore optional whatsapp status error
  }

  try {
    const [a11y, lp] = await Promise.all([
      checkAccessibilityReady(),
      checkNotificationListenerReady(),
    ]);
    a11yEnabled = a11y.enabled || a11yEnabled;
    a11yRunning = a11y.running;
    listenerEnabled = lp.enabled;
    listenerRunning = lp.running;
  } catch {
    // Keep honest verified defaults
  }

  const ordered: DetectedLocalAppChannel[] = [];
  for (const meta of OUTREACH_CHANNEL_CATALOG) {
    const found = map.get(meta.id);
    if (found) ordered.push(found);
  }
  return {
    channels: ordered,
    accessibilityEnabled: a11yEnabled,
    accessibilityRunning: Boolean(a11yEnabled && a11yRunning),
    listenerEnabled,
    listenerRunning: Boolean(listenerEnabled && listenerRunning),
  };
}

export async function syncNativeAutoSendConfig(opts: {
  enabled: boolean;
  pollUrl: string;
  ackUrl: string;
  preferredWhatsappPackage?: string;
  pollIntervalSec?: number;
  returnToApp?: boolean;
}): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  const interval = Math.max(5, Math.min(120, Number(opts.pollIntervalSec) || 10));
  const useBiz = opts.preferredWhatsappPackage === 'com.whatsapp.w4b';
  try {
    await w.Mach?.localApps?.configure?.({
      enabled: Boolean(opts.enabled),
      pollUrl: opts.enabled ? opts.pollUrl : '',
      ackUrl: opts.enabled ? opts.ackUrl : '',
      pollIntervalSec: interval,
    });
  } catch {
    // Ignore if bridge not present in older APK build
  }
  try {
    await w.Mach?.whatsapp?.configure?.({
      enabled: Boolean(opts.enabled),
      mode: 'assist',
      assistAutoSend: Boolean(opts.enabled),
      useBusinessApp: useBiz,
      returnToApp: opts.returnToApp ?? true,
      clearCloud: true,
      preferredPackage: opts.preferredWhatsappPackage || 'com.whatsapp',
      pollIntervalSec: interval,
    });
  } catch {
    // Ignore if bridge not present in older APK build
  }
}

export async function pollLocalOutreachQueueNow(): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    await w.Mach?.localApps?.pollNow?.();
  } catch {
    // Ignore transient poll errors
  }
}

export function getInstalledAppVersionInfo(): { versionName: string; versionCode: number } {
  const fallback = { versionName: '1.0.15', versionCode: 18 };
  try {
    const win = window as MachBridgeWindow & {
      __MACH_APP_VERSION__?: { versionName?: string; versionCode?: number };
    };
    const injected = win.__MACH_APP_VERSION__;
    if (injected && (injected.versionName || Number(injected.versionCode) > 0)) {
      return {
        versionName: String(injected.versionName || fallback.versionName).trim(),
        versionCode: Number(injected.versionCode) > 0 ? Math.floor(Number(injected.versionCode)) : fallback.versionCode,
      };
    }
    const info = win.Mach?.env?.getInfo?.() as Record<string, unknown> | undefined;
    const vName = String(info?.versionName || info?.appVersion || '').trim();
    const vCode = Number(info?.versionCode || info?.buildNumber || 0);
    if (vName || vCode > 0) {
      return {
        versionName: vName || fallback.versionName,
        versionCode: vCode > 0 ? Math.floor(vCode) : fallback.versionCode,
      };
    }
  } catch {
    // Fallback
  }
  return fallback;
}

export async function notifyAppUpdateAvailable(opts: {
  versionName: string;
  versionCode: number;
  title?: string;
  installUrl: string;
}): Promise<void> {
  if (!opts.versionCode) return;
  const dedupeId = 'app_update_v' + opts.versionCode;
  try {
    const seen = getSeenMap();
    if (seen[dedupeId]) return;
    markSeen(dedupeId);
    await deliverLocal({
      id: dedupeId,
      title: opts.title || ('Abbadon ' + opts.versionName + ' is ready'),
      body: 'Tap to install the latest update from your Abbadon install page.',
      route: '/settings',
      data: { type: 'app_update', versionCode: opts.versionCode, installUrl: opts.installUrl },
    });
  } catch {
    // Non-blocking
  }
}

export async function dispatchNativeWhatsApp(opts: {
  to: string;
  sender?: string;
  text: string;
  packageName?: string;
  channel?: string;
  preferReply?: boolean;
  assistAutoSend?: boolean;
  allowManualOpenWithoutA11y?: boolean;
  skipIfExistingChat?: boolean;
  returnToApp?: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  assistClickedSend?: boolean;
  notOnWhatsapp?: boolean;
  badLead?: boolean;
  alreadyContacted?: boolean;
  needsAccessibility?: boolean;
  package?: string;
  mode?: string;
  status?: string;
}> {
  if (!isMachApkRuntime()) return { ok: false, error: 'not_mach_apk' };
  const w = window as MachBridgeWindow;
  try {
    if (w.Mach?.whatsapp?.send) {
      const res = (await w.Mach.whatsapp.send({
        to: opts.to,
        sender: opts.sender || undefined,
        text: opts.text,
        packageName: opts.packageName || undefined,
        channel: opts.channel || undefined,
        strictPackage: Boolean(opts.packageName),
        preferReply: opts.preferReply ?? true,
        mode: opts.assistAutoSend ? 'assist' : 'intent',
        assistAutoSend: Boolean(opts.assistAutoSend),
        allowManualOpenWithoutA11y: opts.allowManualOpenWithoutA11y ?? true,
        skipIfExistingChat: opts.skipIfExistingChat ?? true,
        returnToApp: opts.returnToApp ?? true,
      })) as Record<string, unknown>;
      return {
        ok: Boolean(res?.ok),
        error: typeof res?.error === 'string' ? res.error : undefined,
        assistClickedSend: Boolean(res?.assistClickedSend),
        notOnWhatsapp: Boolean(res?.notOnWhatsapp),
        badLead: Boolean(res?.badLead),
        alreadyContacted: Boolean(res?.alreadyContacted),
        needsAccessibility: Boolean(res?.needsAccessibility),
        package: typeof res?.package === 'string' ? res.package : undefined,
        mode: typeof res?.mode === 'string' ? res.mode : undefined,
        status: typeof res?.status === 'string' ? res.status : undefined,
      };
    }
    if (w.Mach?.localApps?.send) {
      const res = (await w.Mach.localApps.send({
        app: opts.channel || 'whatsapp',
        packageName: opts.packageName || undefined,
        strictPackage: Boolean(opts.packageName),
        to: opts.to,
        sender: opts.sender || undefined,
        text: opts.text,
        preferReply: opts.preferReply ?? true,
        mode: opts.assistAutoSend ? 'assist' : 'auto',
        assistAutoSend: Boolean(opts.assistAutoSend),
        allowManualOpenWithoutA11y: opts.allowManualOpenWithoutA11y ?? true,
        skipIfExistingChat: opts.skipIfExistingChat ?? true,
        returnToApp: opts.returnToApp ?? true,
      })) as Record<string, unknown>;
      return {
        ok: Boolean(res?.ok),
        error: typeof res?.error === 'string' ? res.error : undefined,
        assistClickedSend: Boolean(res?.assistClickedSend),
        notOnWhatsapp: Boolean(res?.notOnWhatsapp),
        badLead: Boolean(res?.badLead),
        alreadyContacted: Boolean(res?.alreadyContacted),
        needsAccessibility: Boolean(res?.needsAccessibility),
        package: typeof res?.packageName === 'string' ? res.packageName : undefined,
        mode: typeof res?.mode === 'string' ? res.mode : undefined,
        status: typeof res?.status === 'string' ? res.status : undefined,
      };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'native_send_failed' };
  }
  return { ok: false, error: 'bridge_unavailable' };
}

export interface IncomingReplySignal {
  channel: string;
  packageName?: string;
  sender?: string;
  email?: string;
  phone?: string;
  subject?: string;
  text?: string;
  notificationKey?: string;
  ts: number;
}

export function subscribeIncomingReplies(
  onSignal: (signal: IncomingReplySignal) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const emit = (channelFallback: string, raw: unknown) => {
    const d = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    if (d.isOngoing === true || d.isClearable === false) return;
    const pkg = String(d.packageName || d.package || '').trim();
    if (pkg === 'cloud.getmach.outreachagent') return;
    const channel = normalizeChannelId(String(d.channel || channelFallback), pkg) || channelFallback;
    const sender = String(d.sender || d.title || d.conversationTitle || d.from || '').trim();
    const text = String(d.text || d.message || d.body || '').trim();
    if (!sender && !text) return;
    const emailMatch = sender.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i) || text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    const rawDigits = sender.replace(/[^0-9]/g, '');
    onSignal({
      channel,
      packageName: pkg || undefined,
      sender,
      email: emailMatch ? emailMatch[0].toLowerCase() : undefined,
      phone: rawDigits.length >= 7 ? rawDigits : undefined,
      subject: String(d.subject || d.title || '').trim() || undefined,
      text: text.slice(0, 400),
      notificationKey: String(d.key || d.notificationKey || d.id || '').trim() || undefined,
      ts: Number(d.postTime || d.ts) || Date.now(),
    });
  };
  const onNotif = (e: Event) => emit('notification', (e as CustomEvent)?.detail);
  const onWa = (e: Event) => emit('whatsapp', (e as CustomEvent)?.detail);
  const onLocal = (e: Event) => emit('local_app', (e as CustomEvent)?.detail);
  window.addEventListener('mach-notification-posted', onNotif);
  window.addEventListener('mach-whatsapp-incoming', onWa);
  window.addEventListener('mach-local-app-incoming', onLocal);
  return () => {
    window.removeEventListener('mach-notification-posted', onNotif);
    window.removeEventListener('mach-whatsapp-incoming', onWa);
    window.removeEventListener('mach-local-app-incoming', onLocal);
  };
}

export async function dispatchNativeLocalApp(opts: {
  channel: string;
  packageName?: string;
  actionType?: string;
  targetMode?: 'link' | 'number' | string;
  to?: string;
  sender?: string;
  uri?: string;
  subject?: string;
  text: string;
  preferReply?: boolean;
  assistAutoSend?: boolean;
  allowManualOpenWithoutA11y?: boolean;
  skipIfExistingChat?: boolean;
  returnToApp?: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  status?: string;
  channel?: string;
  packageName?: string;
  assistClickedSend?: boolean;
  notOnWhatsapp?: boolean;
  badLead?: boolean;
  alreadyContacted?: boolean;
  needsAccessibility?: boolean;
  hasOverlay?: boolean;
  ignoringBattery?: boolean;
}> {
  if (!isMachApkRuntime()) return { ok: false, error: 'not_mach_apk' };
  const w = window as MachBridgeWindow;
  try {
    if (w.Mach?.localApps?.send) {
      const res = (await w.Mach.localApps.send({
        app: opts.channel,
        channel: opts.channel,
        packageName: opts.packageName || undefined,
        actionType: opts.actionType || undefined,
        targetMode: opts.targetMode || undefined,
        strictPackage: Boolean(opts.packageName),
        to: opts.to || '',
        sender: opts.sender || opts.to || '',
        uri: opts.uri || '',
        subject: opts.subject || '',
        text: opts.text,
        preferReply: opts.preferReply ?? true,
        mode: opts.assistAutoSend ? 'assist' : 'auto',
        assistAutoSend: Boolean(opts.assistAutoSend),
        allowManualOpenWithoutA11y: opts.allowManualOpenWithoutA11y ?? !opts.assistAutoSend,
        skipIfExistingChat: opts.skipIfExistingChat ?? false,
        returnToApp: opts.returnToApp ?? true,
      })) as Record<string, unknown>;
      return {
        ok: Boolean(res?.ok),
        error: typeof res?.error === 'string' ? res.error : undefined,
        status: typeof res?.status === 'string' ? res.status : undefined,
        channel: typeof res?.channel === 'string' ? res.channel : undefined,
        packageName: typeof res?.packageName === 'string' ? res.packageName : undefined,
        assistClickedSend: Boolean(res?.assistClickedSend),
        notOnWhatsapp: Boolean(res?.notOnWhatsapp),
        badLead: Boolean(res?.badLead),
        alreadyContacted: Boolean(res?.alreadyContacted),
        needsAccessibility: Boolean(res?.needsAccessibility),
        hasOverlay: typeof res?.hasOverlay === 'boolean' ? res.hasOverlay : undefined,
        ignoringBattery: typeof res?.ignoringBattery === 'boolean' ? res.ignoringBattery : undefined,
      };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'native_send_failed' };
  }
  return { ok: false, error: 'bridge_unavailable' };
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
  if (!id) return;
  try {
    const map = getSeenMap();
    map[id] = Date.now();
    const entries = Object.entries(map).slice(-80);
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore
  }
}

async function deliverLocal(msg: NotifyMessage): Promise<void> {
  try {
    if (isMachApkRuntime()) {
      const w = window as MachBridgeWindow;
      await w.Mach?.notifications?.show?.({
        title: msg.title || 'Abbadon',
        body: msg.body || '',
        route: msg.route || '/',
        data: msg.data || {},
      });
      return;
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const n = new Notification(msg.title || 'Abbadon', {
        body: msg.body || '',
        icon: APP_ICON_URL,
      });
      n.onclick = () => {
        try {
          window.focus();
          const targetRoute = msg.route || (typeof msg.data?.route === 'string' ? msg.data.route : '');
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
    // Notifications optional
  }
}

async function registerWebSubscriber(userId: string): Promise<boolean> {
  const did = getDeviceId();
  try {
    const res = await fetch(
      `${NOTIFY_ORIGIN}/subscribe/${encodeURIComponent(ACCOUNT_ID)}/${encodeURIComponent(PROJECT_SLUG)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Mach-Notify-Key': BROWSER_KEY,
        },
        body: JSON.stringify({
          deviceId: did,
          userId,
          tags: ['outreach-agent', 'abbadon', isMachApkRuntime() ? 'mobile-apk' : 'web'],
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
    const url = `${NOTIFY_ORIGIN}/poll/${encodeURIComponent(ACCOUNT_ID)}/${encodeURIComponent(PROJECT_SLUG)}/${encodeURIComponent(did)}?userId=${encodeURIComponent(currentUserId)}`;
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
    // Silent retry
  }
}

export function formatPersistentNotificationCopy(input: PersistentStatusInput & {
  totalJobsSent?: number;
  lastActiveAt?: number;
}): {
  title: string;
  body: string;
} {
  const jobsCount = Math.max(0, Number(input.totalJobsSent) || 0);
  const now = Date.now();
  const lastActive = Number(input.lastActiveAt) || 0;

  let relative = '--';
  let diffMs = 0;
  if (lastActive > 0 && lastActive <= now) {
    diffMs = now - lastActive;
    if (diffMs < 60_000) {
      relative = 'just now';
    } else if (diffMs < 3_600_000) {
      relative = Math.floor(diffMs / 60_000) + 'm ago';
    } else if (diffMs < 86_400_000) {
      relative = Math.floor(diffMs / 3_600_000) + 'h ago';
    } else {
      relative = Math.floor(diffMs / 86_400_000) + 'd ago';
    }
  }

  const isDaysInactive = lastActive > 0 && diffMs >= 86_400_000;
  const isWorking = input.state === 'running' && !input.paused;

  let title = 'Abbadon: AI is inactive';
  if (isWorking) {
    title = 'Abbadon working...';
  } else if (isDaysInactive) {
    title = 'Abbadon misses you';
  }

  const body = jobsCount + ' jobs sent • Last active: ' + relative;

  return { title, body };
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
          tags: ['outreach-agent', 'abbadon', 'mobile-apk'],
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

export async function syncNativeAgentStats(opts: {
  totalJobsSent?: number;
  jobsSent?: number;
  lastActiveAt?: number;
  state?: 'running' | 'idle';
  paused?: boolean;
}): Promise<void> {
  const jobs = opts.totalJobsSent ?? opts.jobsSent ?? 0;
  const lastActive = opts.lastActiveAt ?? 0;
  const state = opts.state || 'idle';
  const paused = Boolean(opts.paused);

  const copy = formatPersistentNotificationCopy({
    paused,
    state,
    totalJobsSent: jobs,
    lastActiveAt: lastActive,
  });
  lastForegroundCopy = copy;

  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    await w.Mach?.background?.updateStats?.({
      totalJobsSent: jobs,
      lastActiveAt: lastActive,
      state,
      paused,
      workingTitle: 'Abbadon working...',
      idleTitle: 'Abbadon: AI is inactive',
      missesYouTitle: 'Abbadon misses you',
    }).catch(() => {});
    await w.Mach?.background?.updateNotification?.(copy).catch(() => {});
  } catch {
    // Ignore native notification errors
  }
}

export async function checkOverlayPermission(): Promise<boolean> {
  if (!isMachApkRuntime()) return false;
  const w = window as MachBridgeWindow;
  try {
    if (typeof w.Mach?.overlay?.checkPermission === 'function') {
      const res = await w.Mach.overlay.checkPermission() as boolean | { granted?: boolean };
      if (typeof res === 'boolean') return res;
      if (res && typeof res === 'object' && 'granted' in res) return Boolean(res.granted);
    }
    if (typeof w.Mach?.permissions?.check === 'function') {
      const res = await w.Mach.permissions.check('SYSTEM_ALERT_WINDOW');
      return Boolean(res === true || (typeof res === 'object' && res !== null && res?.granted));
    }
  } catch {
    // Ignore permission lookup errors
  }
  return false;
}

export async function requestOverlayPermission(): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    if (typeof w.Mach?.permissions?.openSettings === 'function') {
      const r = await w.Mach.permissions.openSettings('overlay');
      if (r?.ok) return;
    }
    if (typeof w.Mach?.overlay?.requestPermission === 'function') {
      await w.Mach.overlay.requestPermission();
      return;
    }
    if (typeof w.Mach?.permissions?.request === 'function') {
      await w.Mach.permissions.request('SYSTEM_ALERT_WINDOW');
    }
  } catch {
    // Ignore
  }
}

export async function checkBatteryUnrestricted(): Promise<boolean> {
  if (!isMachApkRuntime()) return false;
  const w = window as MachBridgeWindow;
  try {
    if (typeof w.Mach?.background?.isIgnoringBatteryOptimizations === 'function') {
      const res = await w.Mach.background.isIgnoringBatteryOptimizations() as
        | boolean
        | { ignoring?: boolean; ignoringBatteryOptimizations?: boolean; granted?: boolean };
      if (typeof res === 'boolean') return res;
      if (res && typeof res === 'object') {
        return Boolean(res.ignoring ?? res.ignoringBatteryOptimizations ?? res.granted);
      }
    }
  } catch {
    // Ignore
  }
  return false;
}

export async function requestBatteryUnrestricted(): Promise<void> {
  if (!isMachApkRuntime()) return;
  const w = window as MachBridgeWindow;
  try {
    if (typeof w.Mach?.permissions?.openSettings === 'function') {
      const r = await w.Mach.permissions.openSettings('batteryUnrestricted');
      if (r?.ok) return;
    }
    if (typeof w.Mach?.background?.ensureUnrestricted === 'function') {
      await w.Mach.background.ensureUnrestricted();
    }
  } catch {
    // Ignore
  }
}

export async function checkDeviceLocked(): Promise<boolean> {
  if (!isMachApkRuntime()) return false;
  const w = window as MachBridgeWindow;
  try {
    if (typeof w.Mach?.background?.isDeviceLocked === 'function') {
      const res = await w.Mach.background.isDeviceLocked() as
        | boolean
        | { locked?: boolean; isDeviceLocked?: boolean };
      if (typeof res === 'boolean') return res;
      if (res && typeof res === 'object') {
        return Boolean(res.locked ?? res.isDeviceLocked);
      }
    }
  } catch {
    // Ignore
  }
  return false;
}

export async function syncMachBackgroundStatus(
  input: PersistentStatusInput & {
    totalJobsSent?: number;
    lastActiveAt?: number;
  }
): Promise<void> {
  return syncNativeAgentStats({
    totalJobsSent: input.totalJobsSent ?? 0,
    lastActiveAt: input.lastActiveAt ?? 0,
    state: input.state,
    paused: input.paused,
  });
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
        tags: ['outreach-agent', 'abbadon', 'mobile-apk'],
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
      // Keep default until user interaction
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

export async function openBackgroundPopupSettings(): Promise<void> {
  if (!isMachApkRuntime()) return;
  try {
    const w = window as unknown as {
      Mach?: { env?: { openSpecialPermission?: (id: string) => Promise<unknown> } };
    };
    await w.Mach?.env?.openSpecialPermission?.('backgroundPopup');
  } catch {
    // ignore
  }
}

export async function openFullScreenIntentSettings(): Promise<void> {
  if (!isMachApkRuntime()) return;
  try {
    const w = window as unknown as {
      Mach?: { env?: { openSpecialPermission?: (id: string) => Promise<unknown> } };
    };
    await w.Mach?.env?.openSpecialPermission?.('fullScreenIntent');
  } catch {
    // ignore
  }
}
