import { auth, type StoredSettings } from './firebase';

export const DEFAULT_WORKER_URL = 'https://outreach-agent-api.levity-build.workers.dev';

export interface AgentStatusData {
  state: 'running' | 'idle';
  paused: boolean;
  label?: string;
  openAlerts?: number;
  unattendedWhatsapp?: number;
  message: string;
  subMessage: string;
  endpoint: string;
  operation: string;
  lastActiveAt: number;
  updatedAt: number;
}

export interface StatsBucket {
  opportunitiesDiscovered: number;
  opportunitiesEvaluated: number;
  applicationsSubmitted: number;
  emailsSent: number;
  emailsOpened: number;
  emailsReplied: number;
  whatsappLogged: number;
  whatsappAttended: number;
  whatsappReplied?: number;
  pendingResponses: number;
  dmsSent: number;
  dmsReplied: number;
  otherActivities: number;
  alertsCreated: number;
}

export interface WeeklyEmailPoint {
  dateKey: string;
  dayName: string;
  short: string;
  count: number;
}

export interface AgentStats {
  lifetime: StatsBucket;
  last7d: StatsBucket;
  last24h: StatsBucket;
  weeklyEmails: WeeklyEmailPoint[];
  openRate: number;
  replyRate: number;
  dailyAverage: number;
  computedAt: number;
}

export interface LiveOpportunity {
  id: string;
  title: string;
  company?: string;
  type?: string;
  socialType?: string;
  postUrl?: string;
  url?: string;
  snippet?: string;
  source?: string;
  location?: string;
  channel?: string;
  status?: string;
  contactEmail?: string;
  contactPhone?: string;
  evaluated?: boolean;
  fitScore?: number | null;
  evaluationDecision?: string;
  evaluationReason?: string;
  recommendedChannel?: string;
  discoveredAt?: number;
  appliedAt?: number;
}

export interface DreamHireData {
  text: string;
  tags: string[];
  hasTags: boolean;
  tagsGeneratedAt?: number;
  updatedAt?: number;
}

export interface LiveEmailRecord {
  id: string;
  to: string;
  recipientName?: string;
  company?: string;
  subject: string;
  bodyText?: string;
  bodyPreview?: string;
  replyText?: string;
  replyPreview?: string;
  gmailUrl?: string;
  status?: string;
  opened?: boolean;
  replied?: boolean;
  priorTouchCount?: number;
  sentAt?: number;
  repliedAt?: number;
  submittedAt?: number;
  createdAt?: number;
  note?: string;
}

export interface LiveWhatsAppLead {
  id: string;
  name: string;
  phone?: string;
  category?: string;
  message: string;
  sourcePlatform?: string;
  sourceUrl?: string;
  attended?: boolean;
  attendedAt?: number;
  handoffNote?: string;
  deliveryMode?: 'auto_send' | 'draft_only' | string;
  deliveryStatus?: string;
  targetChannel?: string;
  targetPackage?: string;
  autoSent?: boolean;
  badLead?: boolean;
  notOnWhatsapp?: boolean;
  alreadyContacted?: boolean;
  waitingForUnlock?: boolean;
  lastError?: string;
  loggedAt?: number;
  createdAt?: number;
}

export interface PlanTierLimits {
  tier: 'free' | 'pro' | 'premium' | string;
  label: string;
  priceNgn?: number;
  priceLabel: string;
  dailyEmails: number;
  dailyWhatsapp: number;
  dailyDms: number;
  totalLeads: number;
  autoSendEnabled: boolean;
  minSendIntervalSec: number;
  promptTemplates?: number;
}

export interface PlanSnapshot {
  tier: 'free' | 'pro' | 'premium';
  priceNgn?: number;
  status: string;
  renewsAt?: number;
  provider?: string;
  enforcementEnabled: boolean;
  limits: PlanTierLimits;
  currency?: string;
  proLimits: PlanTierLimits;
  premiumLimits?: PlanTierLimits;
  plans?: { free: PlanTierLimits; pro: PlanTierLimits; premium: PlanTierLimits };
  usage: {
    dateKey: string;
    dailyEmails: number;
    dailyWhatsapp: number;
    dailyDms: number;
    totalLeads: number;
  };
  remaining: {
    dailyEmails: number;
    dailyWhatsapp: number;
    dailyDms: number;
    totalLeads: number;
  };
  upgradeAvailable: boolean;
}

export interface AppReleaseInfo {
  versionName: string;
  versionCode: number;
  minVersionCode?: number;
  forceUpdate?: boolean;
  installUrl: string;
  apkUrl?: string;
  title?: string;
  releaseNotes?: string[];
  updatedAt?: number;
}

export interface LiveLocalOutreachDraft {
  id: string;
  name: string;
  channel: string;
  packageName?: string;
  to?: string;
  uri?: string;
  subject?: string;
  message: string;
  opportunityId?: string;
  deliveryMode?: 'auto_send' | 'draft_only' | string;
  deliveryStatus?: string;
  status?: string;
  autoSent?: boolean;
  sentPackage?: string;
  lastError?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface LiveDmRecord {
  id: string;
  title: string;
  platform?: string;
  status?: string;
  detail?: string;
  replied?: boolean;
  sentAt?: number;
  createdAt?: number;
}

export interface LiveAlertRecord {
  id: string;
  type?: string;
  severity?: string;
  title: string;
  subject?: string;
  detail?: string;
  fromEmail?: string;
  emailId?: string;
  gmailUrl?: string;
  route?: string;
  phone?: string;
  resolved?: boolean;
  createdAt?: number;
}

export interface LiveLogRecord {
  id: string;
  endpoint: string;
  operation: string;
  message?: string;
  timestamp: number;
}

export interface LiveContactRecord {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  role?: string;
  opportunityIds?: string[];
  lastContactedAt?: number;
}

export interface AgentInstructions {
  explicitInstructions: string;
  nonNegotiables: string[];
  preferences: string[];
  updatedAt?: number;
}

export interface SearchConfig {
  keywords: string[];
  locations: string[];
  recencyDays: number;
  opportunityTypes?: string[];
  updatedAt?: number;
}


export type PromptTemplateMode = 'job_hunt' | 'gtme';
export type PromptTemplateColor = 'violet' | 'coral' | 'green' | 'blue' | 'amber' | 'slate';
export type PromptTemplateIcon = 'briefcase' | 'target' | 'radar' | 'mail' | 'code' | 'sparkles' | 'globe' | 'compass';

export interface PromptTemplate {
  id: string;
  title: string;
  mode: PromptTemplateMode;
  color: PromptTemplateColor;
  icon: PromptTemplateIcon;
  description: string;
  instructions: string;
  targetRolesOrIcp: string;
  needsGtmSkill: boolean;
  guideUrl?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface PortfolioData {
  ownerName: string;
  whatsappNumber: string;
  portfolioUrl: string;
  xProfileUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  dribbbleUrl: string;
  behanceUrl: string;
  headline: string;
  bio: string;
  machAapEndpoint: string;
  machAapProjectSlug: string;
  machAapConfigured: boolean;
  updatedAt?: number;
}

export interface CvStatusData {
  cvReady: boolean;
  hasUploadedFile: boolean;
  hasSummary: boolean;
  fileName: string | null;
  fileExt: string | null;
  cvUrl: string;
  githubPath: string;
  sha: string;
  size: number;
  uploadedAt: number;
  summary: string;
  githubConfigured: boolean;
  githubRepo: string | null;
  statusLabel: string;
}

export interface HealthCheckData {
  date: string;
  checkedToday: boolean;
  needsAttention: boolean;
  readyScore: number;
  maxScore: number;
  missing: string[];
  compulsoryReminder: string;
  endpoint: string;
  checks: {
    cv: { ok: boolean; status: string; fileName: string | null; cvUrl: string | null; action: string | null };
    portfolio: { ok: boolean; portfolioUrl: string | null; machAapConfigured: boolean; action: string | null };
    xProfile: { ok: boolean; xProfileUrl: string | null; action: string | null };
    connectors: { ok: boolean; gmailReady: boolean; localAutoSendReady: boolean; action: string | null };
  };
}

export interface DashboardPayload {
  ok: boolean;
  userId: string;
  paused: boolean;
  status: AgentStatusData;
  stats: AgentStats;
  settings?: Partial<StoredSettings>;
  dreamHire?: DreamHireData;
  portfolio?: PortfolioData;
  cvStatus?: CvStatusData;
  promptTemplates?: PromptTemplate[];
  healthCheck?: HealthCheckData;
  opportunities: LiveOpportunity[];
  emails: LiveEmailRecord[];
  whatsapp: LiveWhatsAppLead[];
  localDrafts?: LiveLocalOutreachDraft[];
  dms: LiveDmRecord[];
  alerts: LiveAlertRecord[];
  logs: LiveLogRecord[];
  contacts: LiveContactRecord[];
  instructions: AgentInstructions;
  searchConfig: SearchConfig;
  plan?: PlanSnapshot;
  latestRelease?: AppReleaseInfo;
}

export function resolveWorkerBase(customAgentUrl?: string): string {
  const raw = (customAgentUrl || '').trim();
  if (raw && /^https?:\/\//i.test(raw)) {
    return raw.replace(/\/+$/, '');
  }
  return DEFAULT_WORKER_URL;
}

export function getGuideUrl(uid: string, customAgentUrl?: string, templateId?: string): string {
  const base = `${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/guide`;
  return templateId ? `${base}?template=${encodeURIComponent(templateId)}` : base;
}

export function getLocalAppsQueueUrl(uid: string, customAgentUrl?: string): string {
  return `${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/local-apps/queue`;
}

export function getLocalAppsAckUrl(uid: string, customAgentUrl?: string): string {
  return `${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/local-apps/queue/ack`;
}

async function authHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const user = auth.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // Proceed without token if unavailable
    }
  }
  return headers;
}

export async function fetchDashboard(
  uid: string,
  customAgentUrl?: string
): Promise<DashboardPayload> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/dashboard`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Worker dashboard request failed (${res.status})`);
  }
  return (await res.json()) as DashboardPayload;
}

export async function fetchStatusApi(
  uid: string,
  customAgentUrl?: string
): Promise<{ ok: boolean; status: AgentStatusData }> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/status`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Worker status request failed (${res.status})`);
  }
  return (await res.json()) as { ok: boolean; status: AgentStatusData };
}

export async function saveInstructionsApi(
  uid: string,
  payload: Partial<AgentInstructions>,
  customAgentUrl?: string
): Promise<void> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/instructions`, {
    method: 'PUT',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `Failed to save instructions (${res.status})`);
  }
}

export async function saveSearchConfigApi(
  uid: string,
  payload: Partial<SearchConfig>,
  customAgentUrl?: string
): Promise<void> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/config`, {
    method: 'PATCH',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `Failed to save search config (${res.status})`);
  }
}

export async function updateWhatsAppLeadStateApi(
  uid: string,
  leadId: string,
  patch: {
    attended?: boolean;
    badLead?: boolean;
    notOnWhatsapp?: boolean;
    alreadyContacted?: boolean;
    deliveryStatus?: string;
    autoSent?: boolean;
    sentPackage?: string;
    lastError?: string;
    note?: string;
  },
  customAgentUrl?: string
): Promise<void> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(
    `${base}/${encodeURIComponent(uid)}/whatsapp/${encodeURIComponent(leadId)}`,
    {
      method: 'PATCH',
      headers: await authHeaders(),
      body: JSON.stringify(patch),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to update lead (${res.status})`);
  }
}

export async function fetchAppVersionApi(customAgentUrl?: string): Promise<AppReleaseInfo | null> {
  try {
    const base = resolveWorkerBase(customAgentUrl);
    const res = await fetch(`${base}/app/version`);
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; release?: AppReleaseInfo };
    return data?.ok && data.release ? data.release : null;
  } catch {
    return null;
  }
}

export async function updateWhatsAppAttendedApi(
  uid: string,
  leadId: string,
  attended: boolean,
  customAgentUrl?: string
): Promise<void> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(
    `${base}/${encodeURIComponent(uid)}/whatsapp/${encodeURIComponent(leadId)}`,
    {
      method: 'PATCH',
      headers: await authHeaders(),
      body: JSON.stringify({ attended }),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to update lead (${res.status})`);
  }
}

export async function resolveAlertApi(
  uid: string,
  alertId: string,
  resolved: boolean,
  customAgentUrl?: string
): Promise<void> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(
    `${base}/${encodeURIComponent(uid)}/alerts/${encodeURIComponent(alertId)}`,
    {
      method: 'PATCH',
      headers: await authHeaders(),
      body: JSON.stringify({ resolved }),
    }
  );
  if (!res.ok) {
    throw new Error(`Failed to update alert (${res.status})`);
  }
}

export async function saveDreamHireTagsApi(
  uid: string,
  payload: { text?: string; tags?: string[] },
  customAgentUrl?: string
): Promise<DreamHireData> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/dream-hire/tags`, {
    method: 'PUT',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    dreamHire?: DreamHireData;
    error?: string;
  };
  if (!res.ok || !data.dreamHire) {
    throw new Error(data.error || `Failed to save dream hire tags (${res.status})`);
  }
  return data.dreamHire;
}

export async function saveAccountApi(
  uid: string,
  payload: { gmail: string; appPassword?: string },
  customAgentUrl?: string
): Promise<{
  ok: boolean;
  gmail: string;
  hasAppPassword: boolean;
  needsAppPasswordReentry?: boolean;
  appPasswordHint: string;
  appPasswordLength?: number;
  appPasswordUpdatedAt?: number;
  notSupported?: boolean;
}> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/account`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(payload),
  });
  if (res.status === 404) {
    return {
      ok: false,
      notSupported: true,
      gmail: payload.gmail,
      hasAppPassword: Boolean(payload.appPassword),
      appPasswordHint: payload.appPassword ? payload.appPassword.slice(-4) : '',
    };
  }
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    gmail?: string;
    hasAppPassword?: boolean;
    needsAppPasswordReentry?: boolean;
    appPasswordHint?: string;
    appPasswordLength?: number;
    appPasswordUpdatedAt?: number;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || `Failed to save Google account (${res.status})`);
  }
  return {
    ok: true,
    gmail: data.gmail || payload.gmail,
    hasAppPassword: Boolean(data.hasAppPassword),
    needsAppPasswordReentry: Boolean(data.needsAppPasswordReentry),
    appPasswordHint: data.appPasswordHint || '',
    appPasswordLength: data.appPasswordLength,
    appPasswordUpdatedAt: data.appPasswordUpdatedAt,
  };
}

export async function fetchAccountApi(
  uid: string,
  customAgentUrl?: string
): Promise<{
  ok: boolean;
  gmail: string;
  hasAppPassword: boolean;
  needsAppPasswordReentry?: boolean;
  appPasswordHint: string;
  appPasswordLength?: number;
  appPasswordUpdatedAt?: number;
} | null> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/account`, {
    method: 'GET',
    headers: await authHeaders(),
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as {
    ok?: boolean;
    gmail?: string;
    hasAppPassword?: boolean;
    needsAppPasswordReentry?: boolean;
    appPasswordHint?: string;
    appPasswordLength?: number;
    appPasswordUpdatedAt?: number;
  } | null;
  if (!data?.ok) return null;
  return {
    ok: true,
    gmail: data.gmail || '',
    hasAppPassword: Boolean(data.hasAppPassword),
    needsAppPasswordReentry: Boolean(data.needsAppPasswordReentry),
    appPasswordHint: data.appPasswordHint || '',
    appPasswordLength: data.appPasswordLength,
    appPasswordUpdatedAt: data.appPasswordUpdatedAt,
  };
}

export async function flushQueuedEmailsApi(
  uid: string,
  customAgentUrl?: string
): Promise<{
  ok: boolean;
  attempted: number;
  sentCount: number;
  failedCount: number;
  lastError?: string;
}> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/emails/flush`, {
    method: 'POST',
    headers: await authHeaders(),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    attempted?: number;
    sentCount?: number;
    failedCount?: number;
    lastError?: string;
    error?: string;
  };
  if (!res.ok && !data.attempted) {
    throw new Error(data.error || data.lastError || `Failed to send queued emails (${res.status})`);
  }
  return {
    ok: Boolean(data.ok),
    attempted: Number(data.attempted) || 0,
    sentCount: Number(data.sentCount) || 0,
    failedCount: Number(data.failedCount) || 0,
    lastError: data.lastError,
  };
}

export async function sendTestNotificationApi(
  uid: string,
  customAgentUrl?: string
): Promise<{ ok: boolean; result?: unknown }> {
  const base = resolveWorkerBase(customAgentUrl);
  const res = await fetch(`${base}/${encodeURIComponent(uid)}/notify/test`, {
    method: 'POST',
    headers: await authHeaders(),
  });
  const data = (await res.json().catch(() => ({ ok: false }))) as {
    ok: boolean;
    result?: unknown;
  };
  return data;
}

export function createEmptyStats(): AgentStats {
  const emptyBucket: StatsBucket = {
    opportunitiesDiscovered: 0,
    opportunitiesEvaluated: 0,
    applicationsSubmitted: 0,
    emailsSent: 0,
    emailsOpened: 0,
    emailsReplied: 0,
    whatsappLogged: 0,
    whatsappAttended: 0,
    whatsappReplied: 0,
    pendingResponses: 0,
    dmsSent: 0,
    dmsReplied: 0,
    otherActivities: 0,
    alertsCreated: 0,
  };
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const shortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = Date.now();
  const weeklyEmails: WeeklyEmailPoint[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now - offset * 86400000);
    weeklyEmails.push({
      dateKey: d.toISOString().slice(0, 10),
      dayName: dayNames[d.getUTCDay()],
      short: shortNames[d.getUTCDay()],
      count: 0,
    });
  }
  return {
    lifetime: { ...emptyBucket },
    last7d: { ...emptyBucket },
    last24h: { ...emptyBucket },
    weeklyEmails,
    openRate: 0,
    replyRate: 0,
    dailyAverage: 0,
    computedAt: now,
  };
}


export async function savePortfolioApi(
  uid: string,
  payload: Partial<PortfolioData>,
  customAgentUrl?: string
): Promise<{ ok: boolean; portfolio: PortfolioData }> {
  const headers = await authHeaders();
  const res = await fetch(`${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/portfolio`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not save portfolio settings.');
  return data;
}

export async function createPromptTemplateApi(
  uid: string,
  payload: Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'guideUrl'>,
  customAgentUrl?: string
): Promise<{ ok: boolean; paywall?: boolean; template?: PromptTemplate; error?: string }> {
  const headers = await authHeaders();
  const res = await fetch(`${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/templates`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 402 || data?.paywall) {
    return { ok: false, paywall: true, error: data?.error || 'Free plan allows 1 prompt template.' };
  }
  if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not save prompt template.');
  return data;
}

export async function updatePromptTemplateApi(
  uid: string,
  templateId: string,
  payload: Partial<Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'guideUrl'>>,
  customAgentUrl?: string
): Promise<{ ok: boolean; template: PromptTemplate }> {
  const headers = await authHeaders();
  const res = await fetch(
    `${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/templates/${encodeURIComponent(templateId)}`,
    { method: 'PATCH', headers, body: JSON.stringify(payload) }
  );
  const data = await res.json();
  if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not update prompt template.');
  return data;
}

export async function deletePromptTemplateApi(
  uid: string,
  templateId: string,
  customAgentUrl?: string
): Promise<void> {
  const headers = await authHeaders();
  const res = await fetch(
    `${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/templates/${encodeURIComponent(templateId)}`,
    { method: 'DELETE', headers }
  );
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || 'Could not delete prompt template.');
  }
}

export async function uploadCvToWorkerApi(
  uid: string,
  file: File,
  extra?: { about?: string; portfolioUrl?: string },
  customAgentUrl?: string
): Promise<{ ok: boolean; cv: CvStatusData }> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read CV file.'));
    reader.readAsDataURL(file);
  });
  const headers = await authHeaders();
  const res = await fetch(`${resolveWorkerBase(customAgentUrl)}/${encodeURIComponent(uid)}/cv/upload`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type || 'application/pdf',
      contentBase64: base64,
      about: extra?.about,
      portfolioUrl: extra?.portfolioUrl,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) throw new Error(data?.error || 'Could not upload CV to GitHub storage.');
  return data;
}

export async function trackReplyApi(
  uid: string,
  payload: {
    channel: string;
    recordId?: string;
    email?: string;
    phone?: string;
    sender?: string;
    subject?: string;
    replyPreview?: string;
    notificationKey?: string;
    packageName?: string;
  },
  customAgentUrl?: string
): Promise<{ ok: boolean; matched?: boolean; deduped?: boolean; channel?: string; recordId?: string }> {
  try {
    const base = resolveWorkerBase(customAgentUrl);
    const res = await fetch(`${base}/${encodeURIComponent(uid)}/track/reply`, {
      method: 'POST',
      headers: await authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return {
      ok: Boolean(res.ok && data?.ok),
      matched: Boolean(data?.matched),
      deduped: Boolean(data?.deduped),
      channel: data?.channel,
      recordId: data?.recordId,
    };
  } catch {
    return { ok: false };
  }
}
