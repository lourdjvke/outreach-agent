export type ViewId = 0 | 1 | 2 | 3 | 4 | 5;

export type JobFilter = 'All' | 'Contacts' | 'Social';

export interface OutreachItem {
  id: string;
  icon: string;
  title: string;
  meta: string;
  bg: string;
  detail: string;
  isWa?: boolean;
}

export interface WhatsAppLead {
  id: string;
  name: string;
  category: string;
  message: string;
}

export interface CvPayload {
  goal: string;
  niche: string;
  about: string;
  uploaded: boolean;
  primaryUrl: string;
  primaryName: string;
  primaryExt: string;
  primaryBaseName: string;
  mdUrl: string;
  mdName: string;
  hideMd: boolean;
}

export const VIEW_TITLES: Record<ViewId, string> = {
  0: 'Today',
  1: 'Jobs',
  2: 'Email',
  3: 'Portfolio',
  4: 'WhatsApp',
  5: 'Settings',
};

export const NAV_ITEMS: Array<{ id: ViewId; label: string; icon: string }> = [
  { id: 0, label: 'Today', icon: 'home' },
  { id: 1, label: 'Jobs', icon: 'work' },
  { id: 2, label: 'Email', icon: 'mail' },
  { id: 3, label: 'Portfolio', icon: 'portfolio' },
  { id: 4, label: 'WhatsApp', icon: 'chat' },
];

export const NICHES = [
  'Design',
  'Web development',
  'Mobile apps',
  'Writing',
  'Marketing',
  'Video editing',
  'Data',
  'Sales',
  'Virtual assistant',
  'AI and automation',
];

export const DEFAULT_TASKS = [
  'Reply to 3 WhatsApp chats',
  'Reply to Ada with your portfolio',
  'Pick an interview time for Northwind',
  'Approve the Bloom Bakery draft',
];

export const JOBS_DATA: OutreachItem[] = [
  {
    id: 'jobs0',
    icon: 'work',
    title: 'Product designer',
    meta: 'Northwind · Interview',
    bg: '#ffb4a1',
    detail: 'Interview requested. Waiting for your time.',
  },
  {
    id: 'jobs1',
    icon: 'work',
    title: 'Frontend developer',
    meta: 'Lumen Labs · Applied',
    bg: '#c9c3fb',
    detail: 'Applied with your web CV.',
  },
  {
    id: 'jobs2',
    icon: 'work',
    title: 'UI engineer',
    meta: 'Paystream · Applied',
    bg: '#c9c3fb',
    detail: 'Applied. No reply yet.',
  },
];

export const DMS_DATA: OutreachItem[] = [
  {
    id: 'dms0',
    icon: 'forum',
    title: 'Tola A.',
    meta: 'LinkedIn · Replied',
    bg: '#a9ecd4',
    detail: '“Sounds good, send details.”',
  },
  {
    id: 'dms1',
    icon: 'forum',
    title: 'Marcus K.',
    meta: 'X · Seen',
    bg: '#c9c3fb',
    detail: 'Intro sent. A follow-up is queued.',
  },
  {
    id: 'dms2',
    icon: 'forum',
    title: 'Zed Studio',
    meta: 'Instagram · Sent',
    bg: '#eceafd',
    detail: 'Intro sent about a site refresh.',
  },
];

export const WA_LEADS: WhatsAppLead[] = [
  {
    id: 'wa0',
    name: 'Bloom Bakery',
    category: 'Food',
    message:
      'Hello Bloom Bakery, I build simple websites that take orders. May I show you an example?',
  },
  {
    id: 'wa1',
    name: 'FixIt Phones',
    category: 'Repairs',
    message:
      'Hello FixIt Phones, would a booking page help your customers?',
  },
];

export const AGENT_STEPS: Array<[string, string]> = [
  ['Writing follow-ups to design leads', 'Next send in 4 minutes'],
  ['Reading new replies', 'Sorting what needs you'],
  ['Matching new job posts', 'Checking them against your CV'],
];

export const WEEK_STATS = [31, 44, 38, 52, 47, 22, 14];
export const WEEK_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const WEEK_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

declare global {
  interface Window {
    TactileGlass?: {
      sheet?: {
        open: (
          source: HTMLElement | null,
          html: string,
          options?: {
            surface?: string;
            grab?: boolean;
            maxWidth?: number;
            fromTop?: boolean;
            onReady?: (bodyEl: HTMLElement, sheetEl?: HTMLElement) => void;
          }
        ) => void;
        close?: () => void;
        expand?: () => void;
        fit?: () => void;
      };
      enhanceRange?: (el: HTMLInputElement) => (() => void) | void;
      hydrateTactileColors?: (root?: ParentNode) => void;
    };
    TactileHaptics?: {
      play?: (recipe: string) => void;
    };
    MachNotify?: {
      subscribe?: (opts?: Record<string, unknown>) => Promise<unknown> | void;
      requestPermission?: () => Promise<string>;
      onMessage?: (cb: (msg: unknown) => void) => void;
    };
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

export interface SpeechRecognitionInstance {
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
