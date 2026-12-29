// Self-contained Mach Notify browser client.
// Replaces the remote https://notify.getmach.cloud/sdk.js script (which currently has a SyntaxError).
// Uses public browserKey only — serverKey lives exclusively in Cloudflare Worker secrets.

const NOTIFY_ORIGIN = 'https://notify.getmach.cloud';
const ACCOUNT_ID = '75a80e655f62ceb9c9b94eba9dc3ae89';
const PROJECT_SLUG = 'outreach-agent';
const BROWSER_KEY = '2a15e1fd37c7ce00f87bd51b4548f3c2450f4c948ff373450574a20fb41ea306';

const SEEN_KEY = '__mach_notify_seen__';
const DID_KEY = '__mach_notify_did__';

let pollTimer: number | null = null;
let currentUserId = '';
let cachedDeviceId = '';

interface NotifyMessage {
  id?: string;
  title?: string;
  body?: string;
  url?: string;
  data?: Record<string, unknown>;
}

function getDeviceId(): string {
  if (cachedDeviceId) return cachedDeviceId;
  try {
    const existing = window.localStorage.getItem(DID_KEY);
    if (existing) {
      cachedDeviceId = existing;
      return existing;
    }
    const created = `mach_web_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(DID_KEY, created);
    cachedDeviceId = created;
    return created;
  } catch {
    cachedDeviceId = `mach_web_${Math.random().toString(36).slice(2, 12)}`;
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
  try {
    const w = window as Window & {
      Mach?: { notifications?: { show?: (m: NotifyMessage) => Promise<void> | void } };
    };
    if (w.Mach?.notifications?.show) {
      await w.Mach.notifications.show(msg);
      return;
    }
  } catch {
    // Fall through to Web Notification API
  }
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(msg.title || 'Outreach agent', {
        body: msg.body || '',
        data: msg,
      });
    }
  } catch {
    // Notifications optional when unsupported or denied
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

export async function subscribeMachNotify(userId: string): Promise<void> {
  if (!userId || typeof window === 'undefined') return;
  currentUserId = userId;
  const did = getDeviceId();

  try {
    const w = window as Window & {
      Mach?: {
        system?: unknown;
        notify?: { configure?: (opts: Record<string, unknown>) => void };
      };
    };
    w.Mach?.notify?.configure?.({
      enabled: true,
      accountId: ACCOUNT_ID,
      projectSlug: PROJECT_SLUG,
      userId,
      deviceId: did,
      pollIntervalMs: 15000,
    });
  } catch {
    // Ignore native bridge absence in web browser
  }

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
          tags: ['outreach-agent'],
          platform:
            typeof (window as Window & { Mach?: { system?: unknown } }).Mach?.system !== 'undefined'
              ? 'android'
              : 'web',
        }),
      }
    );
  } catch {
    // Subscription failure should never break app flow
  }

  if (pollTimer === null) {
    pollTimer = window.setInterval(() => {
      void pollNotifications();
    }, 20000);
  }
}

export function stopMachNotify(): void {
  currentUserId = '';
  if (pollTimer !== null) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
}
