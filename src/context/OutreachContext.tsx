import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { useLocation } from 'react-router-dom';
import { onValue, ref } from 'firebase/database';
import {
  DEFAULT_SETTINGS,
  auth,
  googleProvider,
  loadUserNode,
  rtdb,
  saveUserDreamHire,
  saveUserOnboarding,
  saveUserPaused,
  saveUserProfileMeta,
  saveUserSettingsPatch,
  saveUserTasks,
  type StoredOnboarding,
  type StoredSettings,
} from '../lib/firebase';
import {
  createEmptyStats,
  fetchAccountApi,
  fetchDashboard,
  fetchStatusApi,
  flushQueuedEmailsApi,
  getLocalAppsAckUrl,
  getLocalAppsQueueUrl,
  resolveAlertApi,
  saveAccountApi,
  saveDreamHireTagsApi,
  saveInstructionsApi,
  saveSearchConfigApi,
  fetchAppVersionApi,
  updateWhatsAppAttendedApi,
  updateWhatsAppLeadStateApi,
  type AgentInstructions,
  type AppReleaseInfo,
  type PlanSnapshot,
  type AgentStats,
  type AgentStatusData,
  type DreamHireData,
  type LiveAlertRecord,
  type LiveContactRecord,
  type LiveDmRecord,
  type LiveEmailRecord,
  type LiveLocalOutreachDraft,
  type LiveLogRecord,
  type LiveOpportunity,
  type LiveWhatsAppLead,
  type SearchConfig,
  type PortfolioData,
  type CvStatusData,
  type PromptTemplate,
  type HealthCheckData,
  savePortfolioApi,
  createPromptTemplateApi,
  updatePromptTemplateApi,
  deletePromptTemplateApi,
  uploadCvToWorkerApi,
  trackReplyApi,
} from '../lib/workerApi';
import {
  checkBatteryUnrestricted,
  checkDeviceLocked,
  checkOverlayPermission,
  detectInstalledOutreachApps,
  getInstalledAppVersionInfo,
  getMachNotifySubscribed,
  notifyAppUpdateAvailable,
  getPushPermissionStatus,
  initMachDisplay,
  isMachApkRuntime,
  pollLocalOutreachQueueNow,
  registerBackgroundTickWatcher,
  requestBatteryUnrestricted,
  requestOverlayPermission,
  requestPushPermissions,
  stopMachNotify,
  subscribeIncomingReplies,
  subscribeMachNotify,
  syncMachBackgroundStatus,
  syncNativeAgentStats,
  syncNativeAutoSendConfig,
  type DetectedLocalAppChannel,
  type PushPermissionState,
} from '../lib/machNotify';
import { DEFAULT_TASKS, type CvPayload, type OutreachItem } from '../types/outreach';
import { buzz, createPdfUrl } from '../utils/geometry';

const LS_KEY = 'oa_onboarding_v1';

interface LocalOnboardingDraft {
  goal: string;
  selectedNiches: string[];
  ownNiche: string;
  dreamHire: string;
  about: string;
  acceptedLegal?: boolean;
  uploadedFileName?: string | null;
  uploadedFileExt?: string | null;
  readyForAuth?: boolean;
}

interface PendingUpload {
  uploaded: boolean;
  file?: File;
}

interface OutreachContextValue {
  user: User | null;
  authLoading: boolean;
  onboarded: boolean;
  readyForAuth: boolean;
  canFinishOnboarding: boolean;
  authGateError: string | null;
  clearAuthGateError: () => void;
  setReadyForAuth: (v: boolean) => void;
  goal: string;
  setGoal: (v: string) => void;
  selectedNiches: string[];
  setSelectedNiches: React.Dispatch<React.SetStateAction<string[]>>;
  ownNiche: string;
  setOwnNiche: (v: string) => void;
  dreamHire: string;
  setDreamHire: (v: string) => void;
  acceptedLegal: boolean;
  setAcceptedLegal: (v: boolean) => void;
  about: string;
  setAbout: (v: string) => void;
  allPicks: () => string[];
  pendingUpload: PendingUpload;
  setPendingUpload: (p: PendingUpload) => void;
  cv: CvPayload | null;
  cvStatus: CvStatusData | null;
  portfolio: PortfolioData | null;
  promptTemplates: PromptTemplate[];
  healthCheck: HealthCheckData | null;
  savePortfolio: (payload: Partial<PortfolioData>) => Promise<PortfolioData>;
  createPromptTemplate: (payload: Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'guideUrl'>) => Promise<{ ok: boolean; paywall?: boolean; template?: PromptTemplate; error?: string }>;
  updatePromptTemplate: (id: string, payload: Partial<Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'guideUrl'>>) => Promise<PromptTemplate>;
  deletePromptTemplate: (id: string) => Promise<void>;
  uploadCvFile: (file: File) => Promise<CvStatusData>;
  // Auth methods
  signInGoogle: (opts?: { loginOnly?: boolean }) => Promise<User>;
  signInEmail: (email: string, password: string, opts?: { loginOnly?: boolean }) => Promise<User>;
  signUpEmail: (email: string, password: string) => Promise<User>;
  signOutUser: () => Promise<void>;
  // App state
  paused: boolean;
  togglePause: () => void;
  checkedTasks: boolean[];
  toggleTask: (index: number) => void;
  fallbackItem: OutreachItem | null;
  setFallbackItem: (item: OutreachItem | null) => void;
  openItemSheet: (
    source: HTMLElement,
    item: OutreachItem,
    action?: { label: string; href: string }
  ) => void;
  // Settings persisted to Firebase Realtime Database
  settings: StoredSettings;
  settingsSaving: boolean;
  settingsError: string | null;
  updateSetting: <K extends keyof StoredSettings>(
    key: K,
    value: StoredSettings[K],
    options?: { debounce?: boolean }
  ) => Promise<void>;
  updateLocalAutoSendChannel: (channelId: string, enabled: boolean) => Promise<void>;
  installedLocalApps: DetectedLocalAppChannel[];
  accessibilityEnabled: boolean;
  accessibilityReady: boolean;
  listenerEnabled: boolean;
  listenerReady: boolean;
  overlayReady: boolean;
  batteryUnrestricted: boolean;
  deviceLocked: boolean;
  requestOverlayAccess: () => Promise<void>;
  requestBatteryExemption: () => Promise<void>;
  refreshLocalDeviceStatus: () => Promise<void>;
  saveAgentUrl: (url: string) => Promise<void>;
  saveAccount: (gmail: string, appPassword: string) => Promise<void>;
  // Live Worker + RTDB data (zero mock data)
  agentStatus: AgentStatusData;
  agentStats: AgentStats;
  dreamHireData: DreamHireData;
  opportunities: LiveOpportunity[];
  emails: LiveEmailRecord[];
  whatsappLeads: LiveWhatsAppLead[];
  localDrafts: LiveLocalOutreachDraft[];
  dms: LiveDmRecord[];
  alerts: LiveAlertRecord[];
  logs: LiveLogRecord[];
  contacts: LiveContactRecord[];
  instructions: AgentInstructions;
  searchConfig: SearchConfig;
  dashboardLoading: boolean;
  dashboardError: string | null;
  refreshDashboard: () => Promise<void>;
  saveInstructions: (payload: Partial<AgentInstructions>) => Promise<void>;
  saveSearchConfig: (payload: Partial<SearchConfig>) => Promise<void>;
  saveDreamHireTags: (payload: { text?: string; tags?: string[] }) => Promise<void>;
  toggleWhatsAppAttended: (leadId: string, attended: boolean) => Promise<void>;
  updateWhatsAppLeadState: (leadId: string, patch: {
    attended?: boolean;
    badLead?: boolean;
    notOnWhatsapp?: boolean;
    alreadyContacted?: boolean;
    deliveryStatus?: string;
    autoSent?: boolean;
    sentPackage?: string;
    lastError?: string;
    note?: string;
  }) => Promise<void>;
  plan: PlanSnapshot | null;
  latestRelease: AppReleaseInfo | null;
  installedVersion: { versionName: string; versionCode: number };
  updateAvailable: boolean;
  showUpdatePrompt: boolean;
  openUpdatePrompt: () => void;
  dismissUpdatePrompt: () => void;
  checkForUpdates: () => Promise<boolean>;
  paywallState: { open: boolean; reason?: string; featureLabel?: string };
  openPaywall: (opts?: { reason?: string; featureLabel?: string }) => void;
  closePaywall: () => void;
  resolveAlert: (alertId: string, resolved: boolean) => Promise<void>;
  flushQueuedEmails: () => Promise<{ attempted: number; sentCount: number; failedCount: number; lastError?: string }>;
  pushPermission: PushPermissionState;
  pushSubscribed: boolean;
  enablePushNotifications: () => Promise<PushPermissionState>;
  // Scroll / nav memory
  theme: 'system' | 'light' | 'dark';
  resolvedTheme: 'light' | 'dark';
  setTheme: (next: 'system' | 'light' | 'dark') => void;
  lastAppPath: string;
  setLastAppPath: (path: string) => void;
}

const OutreachContext = createContext<OutreachContextValue | null>(null);

function readLocalDraft(): LocalOnboardingDraft {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) {
      return {
        goal: '',
        selectedNiches: [],
        ownNiche: '',
        dreamHire: '',
        about: '',
        acceptedLegal: false,
        readyForAuth: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalOnboardingDraft>;
    return {
      goal: typeof parsed.goal === 'string' ? parsed.goal : '',
      selectedNiches: Array.isArray(parsed.selectedNiches) ? parsed.selectedNiches : [],
      ownNiche: typeof parsed.ownNiche === 'string' ? parsed.ownNiche : '',
      dreamHire: typeof parsed.dreamHire === 'string' ? parsed.dreamHire : '',
      about: typeof parsed.about === 'string' ? parsed.about : '',
      acceptedLegal: Boolean(parsed.acceptedLegal),
      uploadedFileName: parsed.uploadedFileName ?? null,
      uploadedFileExt: parsed.uploadedFileExt ?? null,
      readyForAuth: Boolean(parsed.readyForAuth),
    };
  } catch {
    return {
      goal: '',
      selectedNiches: [],
      ownNiche: '',
      dreamHire: '',
      about: '',
      acceptedLegal: false,
      readyForAuth: false,
    };
  }
}

function writeLocalDraft(draft: LocalOnboardingDraft): void {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

export function isOnboardingDraftComplete(draft: {
  goal?: string;
  selectedNiches?: string[];
  ownNiche?: string;
  dreamHire?: string;
  about?: string;
  uploadedFileName?: string | null;
  uploaded?: boolean;
}): boolean {
  const hasGoal = Boolean((draft.goal || "").trim());
  const hasNiche = Boolean(
    (Array.isArray(draft.selectedNiches) && draft.selectedNiches.length > 0) ||
    (draft.ownNiche || "").trim()
  );
  const hasDreamHire = Boolean((draft.dreamHire || "").trim());
  const hasCv = Boolean(
    (draft.about || "").trim() ||
    draft.uploaded ||
    draft.uploadedFileName
  );
  return hasGoal && hasNiche && hasDreamHire && hasCv;
}

function buildCvFromData(
  data: {
    goal: string;
    selectedNiches: string[];
    ownNiche: string;
    about: string;
    uploadedFileName?: string | null;
    uploadedFileExt?: string | null;
  },
  file?: File
): CvPayload {
  const finalGoal = data.goal.trim();
  const nicheList = [
    ...data.selectedNiches,
    ...(data.ownNiche.trim() ? [data.ownNiche.trim()] : []),
  ];
  const finalNiche = nicheList.join(' and ');
  const finalAbout = data.about.trim();
  const lines = [
    'My CV (sample draft)',
    `Niche: ${finalNiche}`,
    `Goal for 2027: ${finalGoal}`,
    `About: ${finalAbout}`,
  ];
  const mdUrl = URL.createObjectURL(
    new Blob([`# ${lines.join('\n\n')}`], { type: 'text/markdown' })
  );

  if (file) {
    const ext = (file.name.split('.').pop() || 'PDF').toUpperCase();
    const base = file.name.replace(/\.[^.]+$/, '') || 'My CV';
    return {
      goal: finalGoal,
      niche: finalNiche,
      about: finalAbout,
      uploaded: true,
      primaryUrl: URL.createObjectURL(file),
      primaryName: file.name,
      primaryExt: ext,
      primaryBaseName: base,
      mdUrl,
      mdName: `${base}.md`,
      hideMd: ext === 'MD',
    };
  }

  const baseName = data.uploadedFileName
    ? data.uploadedFileName.replace(/\.[^.]+$/, '') || 'My CV'
    : 'My CV';
  const ext = data.uploadedFileExt || 'PDF';
  return {
    goal: finalGoal,
    niche: finalNiche,
    about: finalAbout,
    uploaded: Boolean(data.uploadedFileName),
    primaryUrl: createPdfUrl(lines),
    primaryName: data.uploadedFileName || 'My CV.pdf',
    primaryExt: ext,
    primaryBaseName: baseName,
    mdUrl,
    mdName: `${baseName}.md`,
    hideMd: ext === 'MD',
  };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function useScrollMemory() {
  const location = useLocation();
  const scrollMapRef = useRef<Map<string, number>>(new Map());
  const prevKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const key = location.pathname;
    const saveScroll = () => {
      scrollMapRef.current.set(key, window.scrollY);
    };

    const restoreY = scrollMapRef.current.get(key) ?? 0;
    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      requestAnimationFrame(() => {
        window.scrollTo({ top: restoreY, behavior: 'auto' });
      });
    }

    window.addEventListener('scroll', saveScroll, { passive: true });
    return () => {
      saveScroll();
      window.removeEventListener('scroll', saveScroll);
    };
  }, [location.pathname]);
}

export function OutreachProvider({ children }: { children: ReactNode }) {
  const initialDraft = readLocalDraft();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [onboarded, setOnboarded] = useState(false);

  const [goal, setGoal] = useState(initialDraft.goal);
  const [selectedNiches, setSelectedNiches] = useState<string[]>(
    initialDraft.selectedNiches
  );
  const [ownNiche, setOwnNiche] = useState(initialDraft.ownNiche);
  const [dreamHire, setDreamHire] = useState(initialDraft.dreamHire);
  const [acceptedLegal, setAcceptedLegal] = useState(Boolean(initialDraft.acceptedLegal));
  const [about, setAbout] = useState(initialDraft.about);
  const [readyForAuth, setReadyForAuth] = useState(
    Boolean(initialDraft.readyForAuth && isOnboardingDraftComplete(initialDraft))
  );
  const [authGateError, setAuthGateError] = useState<string | null>(null);
  const loginOnlyIntentRef = useRef(false);
  const [pendingUpload, setPendingUpload] = useState<PendingUpload>({
    uploaded: Boolean(initialDraft.uploadedFileName),
  });
  const [cv, setCv] = useState<CvPayload | null>(null);

  const [paused, setPaused] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState<boolean[]>(() =>
    DEFAULT_TASKS.map(() => false)
  );
  const [fallbackItem, setFallbackItem] = useState<OutreachItem | null>(null);

  const [settings, setSettings] = useState<StoredSettings>(DEFAULT_SETTINGS);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [lastAppPath, setLastAppPath] = useState('/');
  const [theme, setThemeState] = useState<'system' | 'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('oa_theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore
    }
    return 'system';
  });
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch {
      return false;
    }
  });
  const resolvedTheme: 'light' | 'dark' =
    theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : systemDark ? 'dark' : 'light';

  const setTheme = useCallback((next: 'system' | 'light' | 'dark') => {
    setThemeState(next);
    try {
      window.localStorage.setItem('oa_theme', next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    setSystemDark(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const isDark = resolvedTheme === 'dark';
    const cls = isDark ? 'gl-dark' : 'gl-light';
    document.documentElement.classList.remove('gl-light', 'gl-dark');
    document.documentElement.classList.add(cls);
    document.body.classList.remove('gl-light', 'gl-dark');
    document.body.classList.add(cls);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#09090b' : '#ffffff');
    try {
      const disp = (window as unknown as { Mach?: { display?: { setSystemBarsTheme?: (t: string) => void; setStatusBarColor?: (c: string, d?: boolean) => void } } }).Mach?.display;
      disp?.setSystemBarsTheme?.(isDark ? 'dark' : 'light');
      disp?.setStatusBarColor?.(isDark ? '#09090b' : '#ffffff', !isDark);
    } catch {
      // ignore
    }
  }, [resolvedTheme]);

  useEffect(() => {
    if (!authLoading) {
      const t = window.setTimeout(() => {
        try {
          (window as unknown as { __abbadonSplashDone?: () => void }).__abbadonSplashDone?.();
        } catch {
          // ignore
        }
      }, 60);
      return () => window.clearTimeout(t);
    }
  }, [authLoading]);

  // Live Worker + RTDB state (no mock values)
  const [agentStatus, setAgentStatus] = useState<AgentStatusData>({
    state: 'idle',
    paused: false,
    message: 'Waiting for your agent to connect',
    subMessage: 'Copy your guide URL from Settings to begin',
    endpoint: '',
    operation: '',
    lastActiveAt: 0,
    updatedAt: 0,
  });
  const [agentStats, setAgentStats] = useState<AgentStats>(() => createEmptyStats());
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [cvStatus, setCvStatus] = useState<CvStatusData | null>(null);
  const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>([]);
  const [healthCheck, setHealthCheck] = useState<HealthCheckData | null>(null);
  const [dreamHireData, setDreamHireData] = useState<DreamHireData>({
    text: initialDraft.dreamHire || '',
    tags: [],
    hasTags: false,
  });
  const [opportunities, setOpportunities] = useState<LiveOpportunity[]>([]);
  const [emails, setEmails] = useState<LiveEmailRecord[]>([]);
  const [whatsappLeads, setWhatsappLeads] = useState<LiveWhatsAppLead[]>([]);
  const [localDrafts, setLocalDrafts] = useState<LiveLocalOutreachDraft[]>([]);
  const [dms, setDms] = useState<LiveDmRecord[]>([]);
  const [installedLocalApps, setInstalledLocalApps] = useState<DetectedLocalAppChannel[]>([]);
  const [accessibilityEnabled, setAccessibilityEnabled] = useState(false);
  const [accessibilityReady, setAccessibilityReady] = useState(false);
  const [listenerEnabled, setListenerEnabled] = useState(false);
  const [listenerReady, setListenerReady] = useState(false);
  const [overlayReady, setOverlayReady] = useState(false);
  const [batteryUnrestricted, setBatteryUnrestricted] = useState(false);
  const [deviceLocked, setDeviceLocked] = useState(false);
  const [plan, setPlan] = useState<PlanSnapshot | null>(null);
  const planRef = useRef<PlanSnapshot | null>(null);
  useEffect(() => { planRef.current = plan; }, [plan]);
  const [latestRelease, setLatestRelease] = useState<AppReleaseInfo | null>(null);
  const [installedVersion] = useState(() => getInstalledAppVersionInfo());
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [paywallState, setPaywallState] = useState<{ open: boolean; reason?: string; featureLabel?: string }>({ open: false });
  const dismissedUpdateRef = useRef<number>(0);
  const [alerts, setAlerts] = useState<LiveAlertRecord[]>([]);
  const [logs, setLogs] = useState<LiveLogRecord[]>([]);
  const [contacts, setContacts] = useState<LiveContactRecord[]>([]);
  const [instructions, setInstructions] = useState<AgentInstructions>({
    explicitInstructions: '',
    nonNegotiables: [],
    preferences: [],
  });
  const [searchConfig, setSearchConfig] = useState<SearchConfig>({
    keywords: [],
    locations: ['Remote'],
    recencyDays: 7,
  });
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [pushPermission, setPushPermission] = useState<PushPermissionState>('default');
  const [pushSubscribed, setPushSubscribed] = useState(false);

  useEffect(() => {
    initMachDisplay();
    void getPushPermissionStatus().then(setPushPermission);
    void getMachNotifySubscribed().then(setPushSubscribed);
  }, []);

  const settingsRef = useRef<StoredSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const rtdbDebounceRef = useRef<number | null>(null);

  const debounceTimersRef = useRef<Record<string, number>>({});
  const draftRef = useRef({
    goal,
    selectedNiches,
    ownNiche,
    dreamHire,
    about,
    acceptedLegal,
    pendingUpload,
    readyForAuth,
  });

  useEffect(() => {
    draftRef.current = {
      goal,
      selectedNiches,
      ownNiche,
      dreamHire,
      about,
      acceptedLegal,
      pendingUpload,
      readyForAuth,
    };
  }, [goal, selectedNiches, ownNiche, dreamHire, about, acceptedLegal, pendingUpload, readyForAuth]);

  // Persist onboarding progress to localStorage
  useEffect(() => {
    const file = pendingUpload.file;
    writeLocalDraft({
      goal,
      selectedNiches,
      ownNiche,
      dreamHire,
      about,
      acceptedLegal,
      uploadedFileName: file?.name ?? initialDraft.uploadedFileName ?? null,
      uploadedFileExt: file
        ? (file.name.split('.').pop() || 'PDF').toUpperCase()
        : initialDraft.uploadedFileExt ?? null,
      readyForAuth: Boolean(
        readyForAuth &&
          isOnboardingDraftComplete({
            goal,
            selectedNiches,
            ownNiche,
            dreamHire,
            about,
            uploadedFileName: file?.name ?? initialDraft.uploadedFileName ?? null,
            uploaded: pendingUpload.uploaded,
          })
      ),
    });
  }, [goal, selectedNiches, ownNiche, dreamHire, about, acceptedLegal, pendingUpload, readyForAuth]);

  useEffect(() => {
    document.body.classList.toggle('paused', paused);
    return () => document.body.classList.remove('paused');
  }, [paused]);

  useEffect(() => {
    const openCount = alerts.filter((a) => !a.resolved).length;
    const unattendedWaCount = whatsappLeads.filter((w) => !w.attended).length;

    const emailSentCount = emails.filter((e) => e.status === 'sent').length;
    const waAttendedCount = whatsappLeads.filter((w) => w.attended).length;
    const statEmail = agentStats?.lifetime?.emailsSent || 0;
    const statDms = agentStats?.lifetime?.dmsSent || 0;
    const statWa = agentStats?.lifetime?.whatsappAttended || 0;
    const totalJobsSent = Math.max(statEmail + statDms + statWa, emailSentCount + waAttendedCount);
    const lastActiveAt = agentStatus?.lastActiveAt || agentStatus?.updatedAt || 0;

    void syncMachBackgroundStatus({
      paused,
      state: agentStatus.state,
      message: agentStatus.message,
      operation: agentStatus.operation,
      openAlertCount: openCount,
      unattendedWaCount,
      totalJobsSent,
      lastActiveAt,
    });
  }, [
    paused,
    agentStatus.state,
    agentStatus.message,
    agentStatus.operation,
    agentStatus.lastActiveAt,
    agentStatus.updatedAt,
    alerts,
    whatsappLeads,
    emails,
    agentStats,
  ]);

  const hydrateForUser = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    try {
      const snapshot = await loadUserNode(uid);
      const localDraft = readLocalDraft();
      const memDraft = draftRef.current;

      const remoteOnboarding = snapshot?.onboarding;
      const hasExistingOnboarding = Boolean(
        remoteOnboarding &&
          (Boolean(remoteOnboarding.goal?.trim()) ||
            (Array.isArray(remoteOnboarding.selectedNiches) &&
              remoteOnboarding.selectedNiches.length > 0) ||
            Boolean(remoteOnboarding.ownNiche?.trim()))
      );
      const hasCompletedLocalDraft = Boolean(
        (memDraft.readyForAuth || localDraft.readyForAuth) &&
          isOnboardingDraftComplete({
            goal: memDraft.goal || localDraft.goal,
            selectedNiches: memDraft.selectedNiches.length
              ? memDraft.selectedNiches
              : localDraft.selectedNiches,
            ownNiche: memDraft.ownNiche || localDraft.ownNiche,
            dreamHire: memDraft.dreamHire || localDraft.dreamHire,
            about: memDraft.about || localDraft.about,
            uploadedFileName:
              memDraft.pendingUpload.file?.name ?? localDraft.uploadedFileName ?? null,
            uploaded: memDraft.pendingUpload.uploaded,
          })
      );

      // NEVER allow creating/entering an account via /login without completing onboarding first!
      if (!hasExistingOnboarding && !hasCompletedLocalDraft) {
        const wasLoginOnly = loginOnlyIntentRef.current;
        loginOnlyIntentRef.current = false;
        if (wasLoginOnly) {
          setAuthGateError(
            'No Abbadon account exists for this login yet. Complete the quick onboarding first to create your account.'
          );
          try {
            await firebaseUser.delete();
          } catch {
            // If re-auth needed for delete, signing out still blocks account entry
          }
          await signOut(auth).catch(() => {});
        } else {
          setReadyForAuth(false);
        }
        setOnboarded(false);
        return;
      }

      loginOnlyIntentRef.current = false;
      setAuthGateError(null);

      await saveUserProfileMeta(uid, {
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
      });

      if (snapshot?.settings) {
        setSettings((prev) => ({
          ...DEFAULT_SETTINGS,
          ...prev,
          ...snapshot.settings,
          gmail: snapshot.settings?.gmail || firebaseUser.email || prev.gmail || '',
        }));
      } else if (firebaseUser.email) {
        setSettings((prev) => ({
          ...prev,
          gmail: prev.gmail || firebaseUser.email || '',
        }));
      }

      if (Array.isArray(snapshot?.tasks) && snapshot.tasks.length === DEFAULT_TASKS.length) {
        setCheckedTasks(snapshot.tasks);
      }
      if (typeof snapshot?.paused === 'boolean') {
        setPaused(snapshot.paused);
      }

      let activeOnboarding: StoredOnboarding;

      if (hasExistingOnboarding && remoteOnboarding && (!hasCompletedLocalDraft || !memDraft.readyForAuth)) {
        activeOnboarding = remoteOnboarding;
        setGoal(activeOnboarding.goal || '');
        setSelectedNiches(activeOnboarding.selectedNiches || []);
        setOwnNiche(activeOnboarding.ownNiche || '');
        setDreamHire(activeOnboarding.dreamHire || snapshot?.dreamHire?.text || '');
        setAbout(activeOnboarding.about || '');
        setReadyForAuth(true);
      } else {
        const file = memDraft.pendingUpload.file;
        const acceptedAt = memDraft.acceptedLegal || localDraft.acceptedLegal
          ? Date.now()
          : snapshot?.onboarding?.acceptedLegalAt ?? null;
        activeOnboarding = {
          goal: memDraft.goal || localDraft.goal,
          selectedNiches: memDraft.selectedNiches.length
            ? memDraft.selectedNiches
            : localDraft.selectedNiches,
          ownNiche: memDraft.ownNiche || localDraft.ownNiche,
          dreamHire: memDraft.dreamHire || localDraft.dreamHire,
          about: memDraft.about || localDraft.about,
          ...(typeof acceptedAt === 'number' ? { acceptedLegalAt: acceptedAt } : {}),
          uploadedFileName: file?.name ?? localDraft.uploadedFileName ?? null,
          uploadedFileExt: file
            ? (file.name.split('.').pop() || 'PDF').toUpperCase()
            : localDraft.uploadedFileExt ?? null,
        };
        if (activeOnboarding.goal || activeOnboarding.selectedNiches.length || activeOnboarding.ownNiche) {
          await saveUserOnboarding(uid, activeOnboarding).catch(() => {});
        }
        if (activeOnboarding.dreamHire) {
          await saveUserDreamHire(uid, {
            text: activeOnboarding.dreamHire,
            tags: snapshot?.dreamHire?.tags || [],
          }).catch(() => {});
        }
      }

      if (snapshot?.dreamHire) {
        setDreamHireData({
          text: snapshot.dreamHire.text || activeOnboarding.dreamHire || '',
          tags: Array.isArray(snapshot.dreamHire.tags) ? snapshot.dreamHire.tags : [],
          hasTags: Array.isArray(snapshot.dreamHire.tags) && snapshot.dreamHire.tags.length > 0,
          tagsGeneratedAt: snapshot.dreamHire.tagsGeneratedAt,
          updatedAt: snapshot.dreamHire.updatedAt,
        });
      }

      setCv(buildCvFromData(activeOnboarding, memDraft.pendingUpload.file));
      setSettingsError(null);
      setOnboarded(true);
    } catch (err) {
      const memDraft = draftRef.current;
      const localDraft = readLocalDraft();
      const canFallback = isOnboardingDraftComplete({
        goal: memDraft.goal || localDraft.goal,
        selectedNiches: memDraft.selectedNiches.length
          ? memDraft.selectedNiches
          : localDraft.selectedNiches,
        ownNiche: memDraft.ownNiche || localDraft.ownNiche,
        dreamHire: memDraft.dreamHire || localDraft.dreamHire,
        about: memDraft.about || localDraft.about,
        uploadedFileName: localDraft.uploadedFileName ?? null,
        uploaded: memDraft.pendingUpload.uploaded,
      });
      if (!canFallback) {
        setOnboarded(false);
        return;
      }
      setCv(
        buildCvFromData(
          {
            goal: memDraft.goal || localDraft.goal,
            selectedNiches: memDraft.selectedNiches.length
              ? memDraft.selectedNiches
              : localDraft.selectedNiches,
            ownNiche: memDraft.ownNiche || localDraft.ownNiche,
            about: memDraft.about || localDraft.about,
            uploadedFileName: localDraft.uploadedFileName ?? null,
            uploadedFileExt: localDraft.uploadedFileExt ?? null,
          },
          memDraft.pendingUpload.file
        )
      );
      setSettingsError(
        err instanceof Error ? err.message : 'Unable to sync with Realtime Database.'
      );
      setOnboarded(true);
    }
  }, []);

  const refreshDashboardForUid = useCallback(
    async (uid: string, customAgentUrl?: string) => {
      setDashboardLoading(true);
      try {
        const data = await fetchDashboard(uid, customAgentUrl ?? settingsRef.current.agentUrl);
        if (data?.ok) {
          setAgentStatus(data.status);
          setAgentStats(data.stats);
          if (data.plan) setPlan(data.plan);
          if (data.latestRelease) {
            setLatestRelease(data.latestRelease);
            if (data.latestRelease.versionCode > installedVersion.versionCode) {
              if (dismissedUpdateRef.current !== data.latestRelease.versionCode) {
                setShowUpdatePrompt(true);
              }
              void notifyAppUpdateAvailable(data.latestRelease);
            }
          }
          if (data.settings) {
            setSettings((prev) => ({
              ...DEFAULT_SETTINGS,
              ...prev,
              ...data.settings,
              gmail: data.settings?.gmail || prev.gmail || '',
            }));
          }
          if (data.dreamHire) setDreamHireData(data.dreamHire);
          if (data.portfolio) setPortfolio(data.portfolio);
          if (data.cvStatus) setCvStatus(data.cvStatus);
          if (Array.isArray(data.promptTemplates)) setPromptTemplates(data.promptTemplates);
          if (data.healthCheck) setHealthCheck(data.healthCheck);
          setOpportunities(Array.isArray(data.opportunities) ? data.opportunities : []);
          setEmails(Array.isArray(data.emails) ? data.emails : []);
          setWhatsappLeads(Array.isArray(data.whatsapp) ? data.whatsapp : []);
          setLocalDrafts(Array.isArray(data.localDrafts) ? data.localDrafts : []);
          setDms(Array.isArray(data.dms) ? data.dms : []);
          setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
          setLogs(Array.isArray(data.logs) ? data.logs : []);
          setContacts(Array.isArray(data.contacts) ? data.contacts : []);
          if (data.instructions) setInstructions(data.instructions);
          if (data.searchConfig) setSearchConfig(data.searchConfig);
          setDashboardError(null);
        }
        const acct = await fetchAccountApi(uid, customAgentUrl ?? settingsRef.current.agentUrl).catch(
          () => null
        );
        if (acct?.ok) {
          setSettings((prev) => ({
            ...prev,
            gmail: acct.gmail || prev.gmail,
            hasAppPassword: acct.hasAppPassword,
            needsAppPasswordReentry: Boolean(acct.needsAppPasswordReentry),
            appPasswordHint: acct.appPasswordHint || prev.appPasswordHint,
            appPasswordLength: acct.appPasswordLength ?? prev.appPasswordLength,
            appPasswordUpdatedAt: acct.appPasswordUpdatedAt ?? prev.appPasswordUpdatedAt,
          }));
        }
      } catch (err) {
        setDashboardError(
          err instanceof Error ? err.message : 'Unable to reach Outreach Worker API.'
        );
      } finally {
        setDashboardLoading(false);
      }
    },
    []
  );

  const refreshDashboard = useCallback(async () => {
    if (!user) return;
    await refreshDashboardForUid(user.uid, settingsRef.current.agentUrl);
  }, [user, refreshDashboardForUid]);

  // Firebase Auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await hydrateForUser(firebaseUser);
        void refreshDashboardForUid(firebaseUser.uid);
        void subscribeMachNotify(firebaseUser.uid).then(({ permission, subscribed }) => {
          setPushPermission(permission);
          setPushSubscribed(subscribed);
        });
      } else {
        stopMachNotify();
        setPushSubscribed(false);
        void getPushPermissionStatus().then(setPushPermission);
        setOnboarded(false);
        setCv(null);
        setSettings(DEFAULT_SETTINGS);
        setAgentStats(createEmptyStats());
        setOpportunities([]);
        setEmails([]);
        setWhatsappLeads([]);
        setLocalDrafts([]);
        setDms([]);
        setAlerts([]);
        setLogs([]);
        setContacts([]);
        setInstructions({ explicitInstructions: '', nonNegotiables: [], preferences: [] });
        setSearchConfig({ keywords: [], locations: ['Remote'], recencyDays: 7 });
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [hydrateForUser, refreshDashboardForUid]);

  // Live RTDB listener to refresh Worker-computed dashboard when data changes
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    let firstSnap = true;
    const unsub = onValue(
      ref(rtdb, `users/${uid}`),
      () => {
        if (firstSnap) {
          firstSnap = false;
          return;
        }
        if (rtdbDebounceRef.current) window.clearTimeout(rtdbDebounceRef.current);
        rtdbDebounceRef.current = window.setTimeout(() => {
          void refreshDashboardForUid(uid);
        }, 450);
      },
      () => {
        // Ignore listener errors gracefully; Worker API handles reads
      }
    );
    return () => {
      if (rtdbDebounceRef.current) window.clearTimeout(rtdbDebounceRef.current);
      unsub();
    };
  }, [user, refreshDashboardForUid]);

  // Periodic + native :mach_bg tick status sync so Idle/Working transitions stay accurate
  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    const pullLatestStatus = () => {
      void fetchStatusApi(uid, settingsRef.current.agentUrl)
        .then((res) => {
          if (res?.ok && res.status) {
            setAgentStatus(res.status);
          }
        })
        .catch(() => {});
    };

    const intervalId = window.setInterval(pullLatestStatus, 30000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') pullLatestStatus();
    };
    document.addEventListener('visibilitychange', onVisibility);
    registerBackgroundTickWatcher(pullLatestStatus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [user]);



  const allPicks = () => {
    const trimmed = ownNiche.trim();
    return [...selectedNiches, ...(trimmed ? [trimmed] : [])];
  };

  const signInGoogle = async (opts?: { loginOnly?: boolean }): Promise<User> => {
    setAuthGateError(null);
    loginOnlyIntentRef.current = Boolean(opts?.loginOnly);
    const cred = await signInWithPopup(auth, googleProvider);
    if (opts?.loginOnly) {
      const snap = await loadUserNode(cred.user.uid).catch(() => null);
      const hasExisting = Boolean(
        snap?.onboarding &&
          (Boolean(snap.onboarding.goal?.trim()) ||
            (Array.isArray(snap.onboarding.selectedNiches) && snap.onboarding.selectedNiches.length > 0) ||
            Boolean(snap.onboarding.ownNiche?.trim()))
      );
      if (!hasExisting) {
        try {
          await cred.user.delete();
        } catch {
          // ignore
        }
        await signOut(auth).catch(() => {});
        throw new Error(
          'No Abbadon account exists for this Google login yet. Complete onboarding first to create your account.'
        );
      }
      setReadyForAuth(true);
    } else {
      setReadyForAuth(true);
    }
    return cred.user;
  };

  const signInEmail = async (
    email: string,
    password: string,
    opts?: { loginOnly?: boolean }
  ): Promise<User> => {
    setAuthGateError(null);
    loginOnlyIntentRef.current = Boolean(opts?.loginOnly);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    if (opts?.loginOnly) {
      const snap = await loadUserNode(cred.user.uid).catch(() => null);
      const hasExisting = Boolean(
        snap?.onboarding &&
          (Boolean(snap.onboarding.goal?.trim()) ||
            (Array.isArray(snap.onboarding.selectedNiches) && snap.onboarding.selectedNiches.length > 0) ||
            Boolean(snap.onboarding.ownNiche?.trim()))
      );
      if (!hasExisting) {
        await signOut(auth).catch(() => {});
        throw new Error(
          'Complete onboarding first before setting up your account.'
        );
      }
    }
    setReadyForAuth(true);
    return cred.user;
  };

  const signUpEmail = async (email: string, password: string): Promise<User> => {
    setAuthGateError(null);
    loginOnlyIntentRef.current = false;
    const localDraft = readLocalDraft();
    const memDraft = draftRef.current;
    const completed = isOnboardingDraftComplete({
      goal: memDraft.goal || localDraft.goal,
      selectedNiches: memDraft.selectedNiches.length
        ? memDraft.selectedNiches
        : localDraft.selectedNiches,
      ownNiche: memDraft.ownNiche || localDraft.ownNiche,
      dreamHire: memDraft.dreamHire || localDraft.dreamHire,
      about: memDraft.about || localDraft.about,
      uploadedFileName: memDraft.pendingUpload.file?.name ?? localDraft.uploadedFileName ?? null,
      uploaded: memDraft.pendingUpload.uploaded,
    });
    if (!completed) {
      throw new Error('Finish onboarding before creating an account.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    setReadyForAuth(true);
    return cred.user;
  };

  const signOutUser = async (): Promise<void> => {
    loginOnlyIntentRef.current = false;
    setAuthGateError(null);
    await signOut(auth);
    setOnboarded(false);
    setReadyForAuth(false);
    setPaused(false);
    setSettings(DEFAULT_SETTINGS);
    setCheckedTasks(DEFAULT_TASKS.map(() => false));
    setSettingsError(null);
  };

  const persistPatch = useCallback(
    async (patch: Partial<StoredSettings>) => {
      if (!user) return;
      setSettingsSaving(true);
      setSettingsError(null);
      try {
        await saveUserSettingsPatch(user.uid, patch);
      } catch (err) {
        setSettingsError(
          err instanceof Error ? err.message : 'Failed to save to Realtime Database.'
        );
        throw err;
      } finally {
        setSettingsSaving(false);
      }
    },
    [user]
  );

  const refreshLocalDeviceStatus = useCallback(async () => {
    if (!isMachApkRuntime()) return;
    try {
      const [detected, overlayOk, batteryOk, locked] = await Promise.all([
        detectInstalledOutreachApps(),
        checkOverlayPermission(),
        checkBatteryUnrestricted(),
        checkDeviceLocked(),
      ]);
      setInstalledLocalApps(detected.channels);
      setAccessibilityEnabled(detected.accessibilityEnabled);
      setAccessibilityReady(detected.accessibilityRunning);
      setListenerEnabled(detected.listenerEnabled);
      setListenerReady(detected.listenerRunning);
      setOverlayReady(overlayOk);
      setBatteryUnrestricted(batteryOk);
      setDeviceLocked(locked);
      const installedIds = detected.channels.filter((c) => c.installed).map((c) => c.id);
      if (user) {
        const prevIds = Array.isArray(settingsRef.current.installedLocalChannels)
          ? settingsRef.current.installedLocalChannels
          : [];
        const sameIds =
          installedIds.length === prevIds.length &&
          installedIds.every((v, idx) => v === prevIds[idx]);
        const sameA11y = Boolean(settingsRef.current.accessibilityEnabled) === detected.accessibilityRunning;
        if (!sameIds || !sameA11y) {
          const nextPatch: Partial<StoredSettings> = {
            installedLocalChannels: installedIds,
            accessibilityEnabled: detected.accessibilityRunning,
          };
          setSettings((prev) => ({ ...prev, ...nextPatch }));
          await saveUserSettingsPatch(user.uid, nextPatch).catch(() => {});
        }
      }
    } catch {
      // Ignore native scan errors cleanly
    }
  }, [user]);

  const requestOverlayAccess = useCallback(async () => {
    await requestOverlayPermission();
    setTimeout(() => {
      void refreshLocalDeviceStatus();
    }, 1200);
  }, [refreshLocalDeviceStatus]);

  const requestBatteryExemption = useCallback(async () => {
    await requestBatteryUnrestricted();
    setTimeout(() => {
      void refreshLocalDeviceStatus();
    }, 1200);
  }, [refreshLocalDeviceStatus]);

  useEffect(() => {
    if (!isMachApkRuntime()) return;
    void refreshLocalDeviceStatus();
    const onResume = () => {
      if (document.visibilityState !== 'hidden') {
        void refreshLocalDeviceStatus();
      }
    };
    window.addEventListener('focus', onResume);
    document.addEventListener('visibilitychange', onResume);
    registerBackgroundTickWatcher(() => {
      const s = settingsRef.current;
      const anyOptIn =
        Boolean(s.autoSendWhatsapp) ||
        Boolean(s.autoSendWhatsappBusiness) ||
        Object.values(s.autoSendChannels || {}).some(Boolean);
      if (anyOptIn) {
        void pollLocalOutreachQueueNow();
      }
    });
    return () => {
      window.removeEventListener('focus', onResume);
      document.removeEventListener('visibilitychange', onResume);
    };
  }, [refreshLocalDeviceStatus]);

  // Listen to native incoming notification / WhatsApp / local app reply events and report matched replies to Worker
  const seenReplyKeysRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!user || !isMachApkRuntime()) return;
    const uid = user.uid;
    return subscribeIncomingReplies((sig) => {
      const dedupeKey = sig.notificationKey || `${sig.channel}:${sig.sender || sig.email || sig.phone || ''}:${Math.floor(sig.ts / 30000)}`;
      if (seenReplyKeysRef.current.has(dedupeKey)) return;
      seenReplyKeysRef.current.add(dedupeKey);
      if (seenReplyKeysRef.current.size > 200) {
        const first = seenReplyKeysRef.current.values().next().value;
        if (first) seenReplyKeysRef.current.delete(first);
      }
      const supportedReplyChannel =
        sig.channel === 'email' ||
        sig.channel === 'gmail' ||
        sig.channel === 'whatsapp' ||
        sig.channel === 'whatsapp_business' ||
        sig.channel === 'telegram' ||
        sig.channel === 'x' ||
        sig.channel === 'instagram' ||
        sig.channel === 'messenger' ||
        sig.channel === 'linkedin';
      if (!supportedReplyChannel) return;
      void trackReplyApi(
        uid,
        {
          channel: sig.channel,
          email: sig.email,
          phone: sig.phone,
          sender: sig.sender,
          subject: sig.subject,
          replyPreview: sig.text,
          notificationKey: sig.notificationKey,
          packageName: sig.packageName,
        },
        settingsRef.current.agentUrl
      ).then((res) => {
        if (res.matched) {
          void refreshDashboardForUid(uid, settingsRef.current.agentUrl);
        }
      });
    });
  }, [user, refreshDashboardForUid]);

  useEffect(() => {
    if (!isMachApkRuntime()) return;
    if (!user) {
      void syncNativeAutoSendConfig({
        enabled: false,
        pollUrl: '',
        ackUrl: '',
      });
      return;
    }
    const channels = settings.autoSendChannels || {};
    const anyOptIn =
      Boolean(settings.autoSendWhatsapp) ||
      Boolean(settings.autoSendWhatsappBusiness) ||
      Boolean(channels.whatsapp) ||
      Boolean(channels.whatsapp_business) ||
      Boolean(channels.telegram) ||
      Object.values(channels).some(Boolean);

    const hasW4b = installedLocalApps.some((a) => a.id === 'whatsapp_business' && a.installed);
    const hasWa = installedLocalApps.some((a) => a.id === 'whatsapp' && a.installed);
    let preferredPkg = 'com.whatsapp';
    if (settings.whatsappAppPreference === 'business' && hasW4b) {
      preferredPkg = 'com.whatsapp.w4b';
    } else if (settings.whatsappAppPreference === 'personal' && hasWa) {
      preferredPkg = 'com.whatsapp';
    } else if (hasW4b && !hasWa) {
      preferredPkg = 'com.whatsapp.w4b';
    }

    const enabledNow = !paused && anyOptIn;
    void syncNativeAutoSendConfig({
      enabled: enabledNow,
      pollUrl: getLocalAppsQueueUrl(user.uid, settings.agentUrl),
      ackUrl: getLocalAppsAckUrl(user.uid, settings.agentUrl),
      preferredWhatsappPackage: preferredPkg,
      pollIntervalSec: 10,
      returnToApp: settings.autoSendReturnAfter !== false,
    });
  }, [
    user,
    paused,
    settings.autoSendWhatsapp,
    settings.autoSendWhatsappBusiness,
    settings.autoSendChannels,
    settings.whatsappAppPreference,
    settings.autoSendReturnAfter,
    settings.agentUrl,
    installedLocalApps,
    accessibilityReady,
  ]);

  const updateLocalAutoSendChannel = useCallback(
    async (channelId: string, enabled: boolean) => {
      const nextChannels = {
        ...(settingsRef.current.autoSendChannels || {}),
        [channelId]: enabled,
      };
      const patch: Partial<StoredSettings> = {
        autoSendChannels: nextChannels,
        ...(channelId === 'whatsapp' ? { autoSendWhatsapp: enabled } : {}),
        ...(channelId === 'whatsapp_business' ? { autoSendWhatsappBusiness: enabled } : {}),
      };
      setSettings((prev) => ({
        ...prev,
        ...patch,
      }));
      if (!user) return;
      await persistPatch(patch);
    },
    [persistPatch, user]
  );

  const updateSetting = useCallback(
    async <K extends keyof StoredSettings>(
      key: K,
      value: StoredSettings[K],
      options?: { debounce?: boolean }
    ) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
      if (!user) return;

      if (options?.debounce) {
        const timers = debounceTimersRef.current;
        if (timers[key]) window.clearTimeout(timers[key]);
        timers[key] = window.setTimeout(() => {
          persistPatch({ [key]: value }).catch(() => {
            // Error captured in settingsError
          });
        }, 350);
        return;
      }

      await persistPatch({ [key]: value });
    },
    [persistPatch, user]
  );

  const saveAgentUrl = useCallback(
    async (url: string) => {
      const cleaned = url.trim();
      setSettings((prev) => ({ ...prev, agentUrl: cleaned }));
      await persistPatch({ agentUrl: cleaned });
    },
    [persistPatch]
  );

  const saveAccount = useCallback(
    async (gmail: string, appPassword: string) => {
      if (!user) return;
      const cleanedGmail = gmail.trim().toLowerCase();
      const trimmedPw = appPassword.trim().replace(/\s+/g, '');

      setSettingsSaving(true);
      setSettingsError(null);
      try {
        const workerRes = await saveAccountApi(
          user.uid,
          { gmail: cleanedGmail, appPassword: trimmedPw },
          settingsRef.current.agentUrl
        );

        const patch: Partial<StoredSettings> = {
          gmail: workerRes.gmail || cleanedGmail,
          ...(trimmedPw.length > 0 || workerRes.hasAppPassword
            ? {
                hasAppPassword: true,
                needsAppPasswordReentry: false,
                appPasswordHint: workerRes.appPasswordHint || trimmedPw.slice(-4),
                appPasswordLength: workerRes.appPasswordLength || trimmedPw.length,
                appPasswordUpdatedAt: workerRes.appPasswordUpdatedAt || Date.now(),
              }
            : {
                hasAppPassword: false,
                needsAppPasswordReentry: Boolean(workerRes.needsAppPasswordReentry),
              }),
        };
        setSettings((prev) => ({ ...prev, ...patch }));
        await saveUserSettingsPatch(user.uid, patch);
      } catch (err) {
        setSettingsError(
          err instanceof Error ? err.message : 'Failed to save Google account.'
        );
        throw err;
      } finally {
        setSettingsSaving(false);
      }
    },
    [user]
  );

  const togglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      buzz(next ? 'swooshDown' : 'toggleOn');
      if (user) {
        saveUserPaused(user.uid, next).catch(() => {
          // Ignore transient write errors
        });
      }
      return next;
    });
  };

  const toggleTask = (index: number) => {
    setCheckedTasks((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      buzz(next[index] ? 'toggleOn' : 'detent');
      if (user) {
        saveUserTasks(user.uid, next).catch(() => {
          // Ignore transient write errors
        });
      }
      return next;
    });
  };

  const openItemSheet = (
    source: HTMLElement,
    item: OutreachItem,
    action?: { label: string; href: string }
  ) => {
    buzz('swooshUp');
    const actionHtml =
      action && /^https?:|^mailto:/i.test(action.href)
        ? `<a class="cta tc tactile-bg-violet" style="text-decoration:none;margin-top:4px;" target="_blank" rel="noopener noreferrer" href="${escapeHtml(
            action.href
          )}"><span>${escapeHtml(action.label)}</span></a>`
        : '';
    const html = `<div class="sheet"><h2>${escapeHtml(item.title)}</h2><small>${escapeHtml(
      item.meta
    )}</small><p>${escapeHtml(item.detail)}</p>${actionHtml}</div>`;
    try {
      if (window.TactileGlass?.sheet?.open) {
        window.TactileGlass.sheet.open(source, html, {
          surface: 'frosted',
          grab: true,
        });
        window.setTimeout(() => {
          window.TactileGlass?.hydrateTactileColors?.(document);
        }, 30);
        return;
      }
    } catch {
      // Fall through to native dialog
    }
    setFallbackItem(item);
  };

  const saveInstructions = useCallback(
    async (payload: Partial<AgentInstructions>) => {
      if (!user) return;
      await saveInstructionsApi(user.uid, payload, settingsRef.current.agentUrl);
      setInstructions((prev) => ({
        ...prev,
        ...payload,
      }));
    },
    [user]
  );

  const saveSearchConfig = useCallback(
    async (payload: Partial<SearchConfig>) => {
      if (!user) return;
      await saveSearchConfigApi(user.uid, payload, settingsRef.current.agentUrl);
      setSearchConfig((prev) => ({
        ...prev,
        ...payload,
      }));
    },
    [user]
  );

  const updateWhatsAppLeadState = useCallback(
    async (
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
      }
    ) => {
      if (!user) return;
      setWhatsappLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, ...patch } : l))
      );
      try {
        await updateWhatsAppLeadStateApi(user.uid, leadId, patch, settingsRef.current.agentUrl);
      } catch {
        // Re-sync on next refresh
      }
    },
    [user]
  );

  const openUpdatePrompt = useCallback(() => setShowUpdatePrompt(true), []);
  const dismissUpdatePrompt = useCallback(() => {
    if (latestRelease?.versionCode) dismissedUpdateRef.current = latestRelease.versionCode;
    setShowUpdatePrompt(false);
  }, [latestRelease]);

  const checkForUpdates = useCallback(async () => {
    const rel = await fetchAppVersionApi(settingsRef.current.agentUrl);
    if (!rel) return false;
    setLatestRelease(rel);
    const newer = rel.versionCode > installedVersion.versionCode;
    if (newer) {
      dismissedUpdateRef.current = 0;
      setShowUpdatePrompt(true);
      void notifyAppUpdateAvailable(rel);
    }
    return newer;
  }, [installedVersion.versionCode]);

  const openPaywall = useCallback((opts?: { reason?: string; featureLabel?: string }) => {
    if (!planRef.current?.enforcementEnabled) return;
    setPaywallState({ open: true, reason: opts?.reason, featureLabel: opts?.featureLabel });
  }, []);
  const closePaywall = useCallback(() => setPaywallState({ open: false }), []);

  const updateAvailable = Boolean(latestRelease && latestRelease.versionCode > installedVersion.versionCode);
  const canFinishOnboarding = Boolean(
    readyForAuth &&
      isOnboardingDraftComplete({
        goal,
        selectedNiches,
        ownNiche,
        dreamHire,
        about,
        uploadedFileName: pendingUpload.file?.name ?? initialDraft.uploadedFileName ?? null,
        uploaded: pendingUpload.uploaded,
      })
  );
  const clearAuthGateError = useCallback(() => setAuthGateError(null), []);

  const toggleWhatsAppAttended = useCallback(
    async (leadId: string, attended: boolean) => {
      if (!user) return;
      setWhatsappLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, attended } : l))
      );
      await updateWhatsAppAttendedApi(user.uid, leadId, attended, settingsRef.current.agentUrl);
      void refreshDashboardForUid(user.uid);
    },
    [user, refreshDashboardForUid]
  );

  const resolveAlert = useCallback(
    async (alertId: string, resolved: boolean) => {
      if (!user) return;
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, resolved } : a))
      );
      await resolveAlertApi(user.uid, alertId, resolved, settingsRef.current.agentUrl);
      void refreshDashboardForUid(user.uid);
    },
    [user, refreshDashboardForUid]
  );

  const saveDreamHireTags = useCallback(
    async (payload: { text?: string; tags?: string[] }) => {
      if (!user) return;
      const saved = await saveDreamHireTagsApi(user.uid, payload, settingsRef.current.agentUrl);
      setDreamHireData(saved);
      if (payload.text !== undefined) setDreamHire(payload.text);
    },
    [user]
  );

  const flushQueuedEmails = useCallback(async () => {
    if (!user) {
      return { attempted: 0, sentCount: 0, failedCount: 0 };
    }
    const result = await flushQueuedEmailsApi(user.uid, settingsRef.current.agentUrl);
    await refreshDashboardForUid(user.uid);
    return result;
  }, [user, refreshDashboardForUid]);

  const savePortfolio = useCallback(
    async (payload: Partial<PortfolioData>) => {
      if (!user) throw new Error('Sign in to save portfolio settings.');
      const res = await savePortfolioApi(user.uid, payload, settingsRef.current.agentUrl);
      setPortfolio(res.portfolio);
      return res.portfolio;
    },
    [user]
  );

  const createPromptTemplate = useCallback(
    async (payload: Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'guideUrl'>) => {
      if (!user) return { ok: false, error: 'Sign in first.' };
      const res = await createPromptTemplateApi(user.uid, payload, settingsRef.current.agentUrl);
      if (res.paywall) {
        openPaywall({ reason: 'Pro unlocks up to 20 Job Hunt and GTME prompt templates.', featureLabel: 'Prompt Templates' });
        return res;
      }
      if (res.template) {
        setPromptTemplates((prev) => [res.template!, ...prev.filter((t) => t.id !== res.template!.id)]);
      }
      return res;
    },
    [user, openPaywall]
  );

  const updatePromptTemplate = useCallback(
    async (id: string, payload: Partial<Omit<PromptTemplate, 'id' | 'createdAt' | 'updatedAt' | 'guideUrl'>>) => {
      if (!user) throw new Error('Sign in first.');
      const res = await updatePromptTemplateApi(user.uid, id, payload, settingsRef.current.agentUrl);
      setPromptTemplates((prev) => prev.map((t) => (t.id === id ? res.template : t)));
      return res.template;
    },
    [user]
  );

  const deletePromptTemplate = useCallback(
    async (id: string) => {
      if (!user) return;
      await deletePromptTemplateApi(user.uid, id, settingsRef.current.agentUrl);
      setPromptTemplates((prev) => prev.filter((t) => t.id !== id));
    },
    [user]
  );

  const uploadCvFile = useCallback(
    async (file: File) => {
      if (!user) throw new Error('Sign in to upload your CV.');
      const res = await uploadCvToWorkerApi(
        user.uid,
        file,
        { about, portfolioUrl: portfolio?.portfolioUrl },
        settingsRef.current.agentUrl
      );
      setCvStatus(res.cv);
      setCv((prev) => ({
        goal: prev?.goal || goal,
        niche: prev?.niche || allPicks().join(' and '),
        about: prev?.about || about,
        uploaded: true,
        primaryUrl: res.cv.cvUrl || URL.createObjectURL(file),
        primaryName: res.cv.fileName || file.name,
        primaryExt: res.cv.fileExt || (file.name.split('.').pop() || 'PDF').toUpperCase(),
        primaryBaseName: (res.cv.fileName || file.name).replace(/\.[^.]+$/, '') || 'My CV',
        mdUrl: prev?.mdUrl || '',
        mdName: prev?.mdName || 'My CV.md',
        hideMd: (res.cv.fileExt || '').toUpperCase() === 'MD',
      }));
      return res.cv;
    },
    [user, about, portfolio?.portfolioUrl, goal, allPicks]
  );

  const enablePushNotifications = useCallback(async () => {
    const perm = await requestPushPermissions(user?.uid);
    setPushPermission(perm);
    if (perm === 'granted') {
      const sub = user?.uid ? await subscribeMachNotify(user.uid, { autoPrompt: false }) : null;
      setPushSubscribed(Boolean(sub?.subscribed || (await getMachNotifySubscribed())));
    }
    return perm;
  }, [user?.uid]);

  return (
    <OutreachContext.Provider
      value={{
        user,
        authLoading,
        onboarded,
        readyForAuth,
        canFinishOnboarding,
        authGateError,
        clearAuthGateError,
        setReadyForAuth,
        goal,
        setGoal,
        selectedNiches,
        setSelectedNiches,
        ownNiche,
        setOwnNiche,
        dreamHire,
        setDreamHire,
        acceptedLegal,
        setAcceptedLegal,
        about,
        setAbout,
        allPicks,
        pendingUpload,
        setPendingUpload,
        cv,
        cvStatus,
        portfolio,
        promptTemplates,
        healthCheck,
        savePortfolio,
        createPromptTemplate,
        updatePromptTemplate,
        deletePromptTemplate,
        uploadCvFile,
        signInGoogle,
        signInEmail,
        signUpEmail,
        signOutUser,
        paused,
        togglePause,
        checkedTasks,
        toggleTask,
        fallbackItem,
        setFallbackItem,
        openItemSheet,
        settings,
        settingsSaving,
        settingsError,
        updateSetting,
        updateLocalAutoSendChannel,
        installedLocalApps,
        accessibilityEnabled,
        accessibilityReady,
        listenerEnabled,
        listenerReady,
        overlayReady,
        batteryUnrestricted,
        deviceLocked,
        requestOverlayAccess,
        requestBatteryExemption,
        refreshLocalDeviceStatus,
        saveAgentUrl,
        saveAccount,
        agentStatus,
        agentStats,
        dreamHireData,
        opportunities,
        emails,
        whatsappLeads,
        localDrafts,
        dms,
        alerts,
        logs,
        contacts,
        instructions,
        searchConfig,
        dashboardLoading,
        dashboardError,
        refreshDashboard,
        saveInstructions,
        saveSearchConfig,
        saveDreamHireTags,
        toggleWhatsAppAttended,
        updateWhatsAppLeadState,
        plan,
        latestRelease,
        installedVersion,
        updateAvailable,
        showUpdatePrompt,
        openUpdatePrompt,
        dismissUpdatePrompt,
        checkForUpdates,
        paywallState,
        openPaywall,
        closePaywall,
        resolveAlert,
        flushQueuedEmails,
        pushPermission,
        pushSubscribed,
        enablePushNotifications,
        theme,
        resolvedTheme,
        setTheme,
        lastAppPath,
        setLastAppPath,
      }}
    >
      {children}
    </OutreachContext.Provider>
  );
}

export function useOutreach(): OutreachContextValue {
  const ctx = useContext(OutreachContext);
  if (!ctx) throw new Error('useOutreach must be used inside OutreachProvider');
  return ctx;
}
