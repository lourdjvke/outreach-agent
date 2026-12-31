import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { get, getDatabase, ref, set, update } from 'firebase/database';

export const firebaseConfig = {
  apiKey: 'AIzaSyBzpX3aLbz07M2MO2JPnUSp3wCUEL0flZA',
  authDomain: 'abbadon-1dd1d.firebaseapp.com',
  databaseURL:
    'https://abbadon-1dd1d-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'abbadon-1dd1d',
  storageBucket: 'abbadon-1dd1d.firebasestorage.app',
  messagingSenderId: '983978209712',
  appId: '1:983978209712:web:6b8b4e12360585df2fa675',
  measurementId: 'G-NFXWJLGDBV',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const rtdb = getDatabase(firebaseApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Analytics only when supported in the current browser environment
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) getAnalytics(firebaseApp);
    })
    .catch(() => {
      // Analytics optional in restricted environments
    });
}

export interface StoredOnboarding {
  goal: string;
  selectedNiches: string[];
  ownNiche: string;
  dreamHire?: string;
  about: string;
  uploadedFileName?: string | null;
  uploadedFileExt?: string | null;
  acceptedLegalAt?: number;
  completedAt?: number;
}

export interface StoredSettings {
  agentUrl: string;
  gmail: string;
  hasAppPassword: boolean;
  needsAppPasswordReentry?: boolean;
  appPasswordHint: string;
  appPasswordLength?: number;
  appPasswordUpdatedAt?: number;
  sendEmail: boolean;
  sendDms: boolean;
  applyJobs: boolean;
  sendNotifications: boolean;
  logManualOutreach: boolean;
  logWhatsapp: boolean;
  askBefore: boolean;
  enforceLimits: boolean;
  saveDrafts: boolean;
  dailyLimit: number;
  followupWait: number;
  autoSendWhatsapp?: boolean;
  autoSendWhatsappBusiness?: boolean;
  whatsappAppPreference?: 'personal' | 'business';
  autoSendChannels?: Record<string, boolean>;
  installedLocalChannels?: string[];
  accessibilityEnabled?: boolean;
  autoSendReturnToApp?: boolean;
  waCloudPhoneId?: string;
  waCloudToken?: string;
  updatedAt?: number;
}

export interface StoredDreamHire {
  text: string;
  tags: string[];
  tagsGeneratedAt?: number;
  updatedAt?: number;
}

export interface StoredUserSnapshot {
  onboarding?: StoredOnboarding;
  dreamHire?: StoredDreamHire;
  settings?: Partial<StoredSettings>;
  tasks?: boolean[];
  paused?: boolean;
}

export const DEFAULT_SETTINGS: StoredSettings = {
  agentUrl: '',
  gmail: '',
  hasAppPassword: false,
  appPasswordHint: '',
  sendEmail: true,
  sendDms: true,
  applyJobs: true,
  sendNotifications: true,
  logManualOutreach: true,
  logWhatsapp: true,
  askBefore: true,
  enforceLimits: true,
  saveDrafts: true,
  dailyLimit: 40,
  followupWait: 3,
  autoSendWhatsapp: false,
  autoSendWhatsappBusiness: false,
  whatsappAppPreference: 'personal',
  autoSendChannels: {},
  installedLocalChannels: [],
  accessibilityEnabled: false,
  autoSendReturnToApp: true,
  waCloudPhoneId: '',
  waCloudToken: '',
};

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export async function loadUserNode(uid: string): Promise<StoredUserSnapshot | null> {
  const snap = await get(ref(rtdb, `users/${uid}`));
  return snap.exists() ? (snap.val() as StoredUserSnapshot) : null;
}

export async function saveUserProfileMeta(
  uid: string,
  profile: { email: string | null; displayName: string | null; photoURL: string | null }
): Promise<void> {
  await update(ref(rtdb, `users/${uid}/profile`), {
    email: profile.email ?? '',
    displayName: profile.displayName ?? '',
    photoURL: profile.photoURL ?? '',
    lastSeenAt: Date.now(),
  });
}

export async function saveUserOnboarding(
  uid: string,
  onboarding: StoredOnboarding
): Promise<void> {
  await set(
    ref(rtdb, `users/${uid}/onboarding`),
    stripUndefined({
      ...onboarding,
      completedAt: onboarding.completedAt ?? Date.now(),
    })
  );
}

export async function saveUserSettingsPatch(
  uid: string,
  patch: Partial<StoredSettings>
): Promise<void> {
  await update(
    ref(rtdb, `users/${uid}/settings`),
    stripUndefined({
      ...patch,
      updatedAt: Date.now(),
    })
  );
}

export async function saveUserTasks(uid: string, tasks: boolean[]): Promise<void> {
  await set(ref(rtdb, `users/${uid}/tasks`), tasks);
}

export async function saveUserPaused(uid: string, paused: boolean): Promise<void> {
  await set(ref(rtdb, `users/${uid}/paused`), paused);
}

export async function saveUserDreamHire(
  uid: string,
  patch: Partial<StoredDreamHire>
): Promise<void> {
  await update(
    ref(rtdb, `users/${uid}/dreamHire`),
    stripUndefined({
      ...patch,
      updatedAt: Date.now(),
    })
  );
}

export function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email or password didn’t match.';
    case 'auth/email-already-in-use':
      return 'That email already has an account. Sign in instead.';
    case 'auth/weak-password':
      return 'Use at least 6 characters for your password.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before finishing.';
    case 'auth/popup-blocked':
      return 'Popup was blocked. Allow popups and try again.';
    case 'auth/operation-not-allowed':
      return 'Enable this sign-in method in Firebase Console → Authentication.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.';
    default:
      return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
  }
}
