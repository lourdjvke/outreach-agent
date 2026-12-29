import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_TASKS, type CvPayload, type OutreachItem } from '../types/outreach';
import { buzz, createPdfUrl } from '../utils/geometry';

interface PendingUpload {
  uploaded: boolean;
  file?: File;
}

interface OutreachContextValue {
  onboarded: boolean;
  goal: string;
  setGoal: (v: string) => void;
  selectedNiches: string[];
  setSelectedNiches: React.Dispatch<React.SetStateAction<string[]>>;
  ownNiche: string;
  setOwnNiche: (v: string) => void;
  about: string;
  setAbout: (v: string) => void;
  allPicks: () => string[];
  pendingUpload: PendingUpload;
  setPendingUpload: (p: PendingUpload) => void;
  cv: CvPayload | null;
  completeGeneration: () => CvPayload;
  paused: boolean;
  togglePause: () => void;
  checkedTasks: boolean[];
  toggleTask: (index: number) => void;
  fallbackItem: OutreachItem | null;
  setFallbackItem: (item: OutreachItem | null) => void;
  openItemSheet: (source: HTMLElement, item: OutreachItem) => void;
  // Settings state persisted across page navigations
  agentUrl: string;
  setAgentUrl: (v: string) => void;
  gmail: string;
  setGmail: (v: string) => void;
  sendEmail: boolean;
  setSendEmail: React.Dispatch<React.SetStateAction<boolean>>;
  sendDms: boolean;
  setSendDms: React.Dispatch<React.SetStateAction<boolean>>;
  applyJobs: boolean;
  setApplyJobs: React.Dispatch<React.SetStateAction<boolean>>;
  askBefore: boolean;
  setAskBefore: React.Dispatch<React.SetStateAction<boolean>>;
  enforceLimits: boolean;
  setEnforceLimits: React.Dispatch<React.SetStateAction<boolean>>;
  saveDrafts: boolean;
  setSaveDrafts: React.Dispatch<React.SetStateAction<boolean>>;
  dailyLimit: number;
  setDailyLimit: (v: number) => void;
  followupWait: number;
  setFollowupWait: (v: number) => void;
  // Independent per-page scroll memory
  lastAppPath: string;
  setLastAppPath: (path: string) => void;
}

const OutreachContext = createContext<OutreachContextValue | null>(null);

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

    // Save previous route scroll offset on leave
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
  const [onboarded, setOnboarded] = useState(false);
  const [goal, setGoal] = useState('');
  const [selectedNiches, setSelectedNiches] = useState<string[]>([]);
  const [ownNiche, setOwnNiche] = useState('');
  const [about, setAbout] = useState('');
  const [pendingUpload, setPendingUpload] = useState<PendingUpload>({ uploaded: false });
  const [cv, setCv] = useState<CvPayload | null>(null);

  const [paused, setPaused] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState<boolean[]>(() =>
    DEFAULT_TASKS.map(() => false)
  );
  const [fallbackItem, setFallbackItem] = useState<OutreachItem | null>(null);

  const [agentUrl, setAgentUrl] = useState('');
  const [gmail, setGmail] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [sendDms, setSendDms] = useState(true);
  const [applyJobs, setApplyJobs] = useState(true);
  const [askBefore, setAskBefore] = useState(true);
  const [enforceLimits, setEnforceLimits] = useState(true);
  const [saveDrafts, setSaveDrafts] = useState(true);
  const [dailyLimit, setDailyLimit] = useState(40);
  const [followupWait, setFollowupWait] = useState(3);
  const [lastAppPath, setLastAppPath] = useState('/');

  useEffect(() => {
    document.body.classList.toggle('paused', paused);
    return () => document.body.classList.remove('paused');
  }, [paused]);

  const allPicks = () => {
    const trimmed = ownNiche.trim();
    return [...selectedNiches, ...(trimmed ? [trimmed] : [])];
  };

  const completeGeneration = (): CvPayload => {
    const finalGoal = goal.trim();
    const finalNiche = allPicks().join(' and ');
    const finalAbout = about.trim();
    const lines = [
      'My CV (sample draft)',
      `Niche: ${finalNiche}`,
      `Goal for 2027: ${finalGoal}`,
      `About: ${finalAbout}`,
    ];
    const mdUrl = URL.createObjectURL(
      new Blob([`# ${lines.join('\n\n')}`], { type: 'text/markdown' })
    );

    let payload: CvPayload;
    if (pendingUpload.uploaded && pendingUpload.file) {
      const f = pendingUpload.file;
      const ext = (f.name.split('.').pop() || 'PDF').toUpperCase();
      const base = f.name.replace(/\.[^.]+$/, '') || 'My CV';
      payload = {
        goal: finalGoal,
        niche: finalNiche,
        about: finalAbout,
        uploaded: true,
        primaryUrl: URL.createObjectURL(f),
        primaryName: f.name,
        primaryExt: ext,
        primaryBaseName: base,
        mdUrl,
        mdName: `${base}.md`,
        hideMd: ext === 'MD',
      };
    } else {
      payload = {
        goal: finalGoal,
        niche: finalNiche,
        about: finalAbout,
        uploaded: false,
        primaryUrl: createPdfUrl(lines),
        primaryName: 'My CV.pdf',
        primaryExt: 'PDF',
        primaryBaseName: 'My CV',
        mdUrl,
        mdName: 'My CV.md',
        hideMd: false,
      };
    }

    setCv(payload);
    setOnboarded(true);
    return payload;
  };

  const togglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      buzz(next ? 'swooshDown' : 'toggleOn');
      return next;
    });
  };

  const toggleTask = (index: number) => {
    setCheckedTasks((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      buzz(next[index] ? 'toggleOn' : 'detent');
      return next;
    });
  };

  const openItemSheet = (source: HTMLElement, item: OutreachItem) => {
    buzz('swooshUp');
    const html = `<div class="sheet"><h2>${escapeHtml(item.title)}</h2><small>${escapeHtml(
      item.meta
    )}</small><p>${escapeHtml(item.detail)}</p></div>`;
    try {
      if (window.TactileGlass?.sheet?.open) {
        window.TactileGlass.sheet.open(source, html, {
          surface: 'frosted',
          grab: true,
        });
        return;
      }
    } catch {
      // Fall through to native dialog
    }
    setFallbackItem(item);
  };

  return (
    <OutreachContext.Provider
      value={{
        onboarded,
        goal,
        setGoal,
        selectedNiches,
        setSelectedNiches,
        ownNiche,
        setOwnNiche,
        about,
        setAbout,
        allPicks,
        pendingUpload,
        setPendingUpload,
        cv,
        completeGeneration,
        paused,
        togglePause,
        checkedTasks,
        toggleTask,
        fallbackItem,
        setFallbackItem,
        openItemSheet,
        agentUrl,
        setAgentUrl,
        gmail,
        setGmail,
        sendEmail,
        setSendEmail,
        sendDms,
        setSendDms,
        applyJobs,
        setApplyJobs,
        askBefore,
        setAskBefore,
        enforceLimits,
        setEnforceLimits,
        saveDrafts,
        setSaveDrafts,
        dailyLimit,
        setDailyLimit,
        followupWait,
        setFollowupWait,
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
