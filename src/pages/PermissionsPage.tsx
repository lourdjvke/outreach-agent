import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { isMachApkRuntime, openBackgroundPopupSettings, openDeviceAccessibilitySettings, openDeviceListenerSettings, openFullScreenIntentSettings } from '../lib/machNotify';
import { buzz, prefersReducedMotion } from '../utils/geometry';

type ConnectorId = 'gmail' | 'whatsapp' | 'whatsapp_business' | 'telegram';

interface PermissionsPageProps {
  mode?: 'standalone' | 'onboarding';
}

interface SpringState {
  value: number;
  target: number;
  velocity: number;
  stiffness: number;
  damping: number;
}

function makeSpring(value: number, stiffness: number, damping: number): SpringState {
  return { value, target: value, velocity: 0, stiffness, damping };
}

function stepSpring(s: SpringState, dt: number) {
  const steps = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const force = -s.stiffness * (s.value - s.target) - s.damping * s.velocity;
    s.velocity += force * h;
    s.value += s.velocity * h;
  }
  if (Math.abs(s.value - s.target) < 0.001 && Math.abs(s.velocity) < 0.001) {
    s.value = s.target;
    s.velocity = 0;
  }
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function hexRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function mixRgb(a: [number, number, number], b: [number, number, number], t: number) {
  const k = clamp(t, 0, 1);
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
}

function buildWavyPath(w: number, h: number, phase: number): string {
  const pad = 12;
  const x0 = pad;
  const y0 = pad;
  const x1 = w - pad;
  const y1 = h - pad;
  const r = (y1 - y0) / 2;
  const cy = h / 2;
  const pts: string[] = [];
  let dist = 0;
  let last: [number, number] | null = null;
  const add = (x: number, y: number, nx: number, ny: number) => {
    if (last) dist += Math.hypot(x - last[0], y - last[1]);
    last = [x, y];
    const o = 2.4 + 1.8 * Math.sin(phase + dist * 0.105);
    pts.push(`${(x + nx * o).toFixed(1)} ${(y + ny * o).toFixed(1)}`);
  };
  for (let x = x0 + r; x <= x1 - r; x += 7) add(x, y0, 0, -1);
  for (let a = -80; a <= 80; a += 10) {
    const rad = (a * Math.PI) / 180;
    add(x1 - r + r * Math.cos(rad), cy + r * Math.sin(rad), Math.cos(rad), Math.sin(rad));
  }
  for (let x = x1 - r; x >= x0 + r; x -= 7) add(x, y1, 0, 1);
  for (let a = 100; a <= 260; a += 10) {
    const rad = (a * Math.PI) / 180;
    add(x0 + r + r * Math.cos(rad), cy + r * Math.sin(rad), Math.cos(rad), Math.sin(rad));
  }
  return `M${pts.join(' L')} Z`;
}

const BRAND_HEX: Record<ConnectorId, string> = {
  gmail: '#ea4335',
  whatsapp: '#1faa55',
  whatsapp_business: '#128c7e',
  telegram: '#229ed9',
};

const DROPLETS: Record<ConnectorId, string[]> = {
  gmail: ['#ea4335', '#fbbc04', '#34a853', '#4285f4'],
  whatsapp: ['#25d366', '#1faa55', '#a7f3c9'],
  whatsapp_business: ['#128c7e', '#25d366', '#99e5d6'],
  telegram: ['#229ed9', '#38bdf8', '#bae6fd'],
};

function ConnectorIcon({ id }: { id: ConnectorId }) {
  if (id === 'gmail') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#f8f9fa" d="M14 22l10 7 10-7v18H14z" />
        <path fill="#4285f4" d="M6 16l8 6v18H8a2 2 0 0 1-2-2z" />
        <path fill="#34a853" d="M42 16l-8 6v18h6a2 2 0 0 0 2-2z" />
        <path fill="#4285f4" d="M6 16V12a2 2 0 0 1 2-2h6v12z" />
        <path fill="#fbbc04" d="M42 16v-4a2 2 0 0 0-2-2h-6v12z" />
        <path fill="#ea4335" d="M14 10l10 7.6L34 10v12L24 29.5 14 22z" />
      </svg>
    );
  }
  if (id === 'whatsapp') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#25d366" d="M12 2.2a9.8 9.8 0 0 0-8.4 14.9L2.2 22l5-1.3A9.8 9.8 0 1 0 12 2.2z" />
        <path
          fill="#ffffff"
          transform="translate(7.1 6.75) scale(.475)"
          d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
        />
      </svg>
    );
  }
  if (id === 'whatsapp_business') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#128c7e" d="M12 2.2a9.8 9.8 0 0 0-8.4 14.9L2.2 22l5-1.3A9.8 9.8 0 1 0 12 2.2z" />
        <text x="12" y="16.4" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
          B
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.2" fill="#229ed9" />
      <path
        fill="#ffffff"
        transform="translate(3.72 4.02) scale(.66)"
        d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"
      />
    </svg>
  );
}

function spawnDroplets(container: HTMLElement | null, colors: string[], count: number, distance: number) {
  if (!container || prefersReducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const d = document.createElement('span');
    d.className = 'perm-droplet';
    const size = 4 + Math.random() * 3.5;
    d.style.width = `${size}px`;
    d.style.height = `${size}px`;
    d.style.background = colors[i % colors.length];
    container.appendChild(d);
    const angle = ((-165 + (330 / Math.max(1, count - 1)) * i + (Math.random() * 26 - 13)) * Math.PI) / 180;
    const dist = distance * (0.78 + Math.random() * 0.45);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const anim = d.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.35) rotate(0deg)', opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.18 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 11}px)) scale(.12) rotate(70deg)`, opacity: 0, offset: 1 },
      ],
      { duration: 560 + Math.random() * 180, easing: 'cubic-bezier(.16,1.25,.3,1)', fill: 'forwards' }
    );
    anim.onfinish = () => d.remove();
  }
}

export function PermissionsPage({ mode = 'standalone' }: PermissionsPageProps) {
  const navigate = useNavigate();
  const isOnboarding = mode === 'onboarding';
  const isApk = isMachApkRuntime();
  const {
    user,
    resolvedTheme,
    settings,
    installedLocalApps,
    accessibilityReady,
    listenerReady,
    overlayReady,
    batteryUnrestricted,
    requestOverlayAccess,
    requestBatteryExemption,
    refreshLocalDeviceStatus,
    updateLocalAutoSendChannel,
    saveAccount,
    setReadyForAuth,
  } = useOutreach();

  const gmailAlreadyConnected = Boolean(settings.hasAppPassword && settings.gmail);
  const [gmailOn, setGmailOn] = useState(gmailAlreadyConnected);
  const [gmailAddr, setGmailAddr] = useState(settings.gmail || user?.email || '');
  const [appPwRaw, setAppPwRaw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [savingGmail, setSavingGmail] = useState(false);
  const [gmailSavedMsg, setGmailSavedMsg] = useState('');

  const [waOn, setWaOn] = useState(
    Boolean(settings.autoSendWhatsapp || settings.autoSendChannels?.whatsapp)
  );
  const [w4bOn, setW4bOn] = useState(
    Boolean(settings.autoSendWhatsappBusiness || settings.autoSendChannels?.whatsapp_business)
  );
  const [tgOn, setTgOn] = useState(Boolean(settings.autoSendChannels?.telegram));
  const [showSystemPerms, setShowSystemPerms] = useState(!accessibilityReady && isApk);

  useEffect(() => {
    if (settings.hasAppPassword) setGmailOn(true);
    if (settings.gmail && !gmailAddr) setGmailAddr(settings.gmail);
  }, [settings.hasAppPassword, settings.gmail, gmailAddr]);

  useEffect(() => {
    setWaOn(Boolean(settings.autoSendWhatsapp || settings.autoSendChannels?.whatsapp));
    setW4bOn(Boolean(settings.autoSendWhatsappBusiness || settings.autoSendChannels?.whatsapp_business));
    setTgOn(Boolean(settings.autoSendChannels?.telegram));
  }, [settings.autoSendWhatsapp, settings.autoSendWhatsappBusiness, settings.autoSendChannels]);

  const gmailValid = gmailAlreadyConnected || appPwRaw.length === 16;
  const pendingGmail = gmailOn && !gmailValid;
  const readyStates: Record<ConnectorId, boolean> = useMemo(
    () => ({
      gmail: gmailOn && gmailValid,
      whatsapp: waOn,
      whatsapp_business: w4bOn,
      telegram: tgOn,
    }),
    [gmailOn, gmailValid, waOn, w4bOn, tgOn]
  );

  const onStates: Record<ConnectorId, boolean> = useMemo(
    () => ({
      gmail: gmailOn,
      whatsapp: waOn,
      whatsapp_business: w4bOn,
      telegram: tgOn,
    }),
    [gmailOn, waOn, w4bOn, tgOn]
  );

  const readyCount = Object.values(readyStates).filter(Boolean).length;
  const canContinue = !pendingGmail && readyCount > 0;

  const isInstalled = (id: ConnectorId) => {
    if (!isApk || id === 'gmail') return true;
    return installedLocalApps.some((a) => a.id === id && a.installed);
  };

  // DOM refs for silky spring physics matching the reference prototype
  const optionEls = useRef<Partial<Record<ConnectorId, HTMLElement | null>>>({});
  const toggleEls = useRef<Partial<Record<ConnectorId, HTMLButtonElement | null>>>({});
  const thumbEls = useRef<Partial<Record<ConnectorId, HTMLSpanElement | null>>>({});
  const checkEls = useRef<Partial<Record<ConnectorId, HTMLSpanElement | null>>>({});
  const minusEls = useRef<Partial<Record<ConnectorId, HTMLSpanElement | null>>>({});
  const washEls = useRef<Partial<Record<ConnectorId, HTMLDivElement | null>>>({});
  const iconWrapEls = useRef<Partial<Record<ConnectorId, HTMLDivElement | null>>>({});
  const dropletEls = useRef<Partial<Record<ConnectorId, HTMLDivElement | null>>>({});
  const gmailPanelRef = useRef<HTMLDivElement | null>(null);
  const gmailInnerRef = useRef<HTMLDivElement | null>(null);
  const pwInputRef = useRef<HTMLInputElement | null>(null);
  const ctaFillRef = useRef<HTMLSpanElement | null>(null);
  const wavyRef = useRef<SVGSVGElement | null>(null);
  const wavyPathRef = useRef<SVGPathElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);

  const springsRef = useRef<{
    panel: SpringState;
    fill: SpringState;
    wavy: SpringState;
    wavyPhase: number;
    items: Record<
      ConnectorId,
      { pos: SpringState; eff: SpringState; wash: SpringState; pop: SpringState }
    >;
  }>({
    panel: makeSpring(gmailOn && !gmailAlreadyConnected ? 220 : 0, 300, 30),
    fill: makeSpring(canContinue ? 1 : 0, 255, 29),
    wavy: makeSpring(pendingGmail ? 1 : 0, 260, 32),
    wavyPhase: 0,
    items: {
      gmail: { pos: makeSpring(gmailOn ? 1 : 0, 560, 34), eff: makeSpring(gmailOn ? 1 : 0, 300, 35), wash: makeSpring(readyStates.gmail ? 145 : pendingGmail ? 54 : 0, 235, 29), pop: makeSpring(0, 190, 14) },
      whatsapp: { pos: makeSpring(waOn ? 1 : 0, 560, 34), eff: makeSpring(waOn ? 1 : 0, 300, 35), wash: makeSpring(waOn ? 145 : 0, 235, 29), pop: makeSpring(0, 190, 14) },
      whatsapp_business: { pos: makeSpring(w4bOn ? 1 : 0, 560, 34), eff: makeSpring(w4bOn ? 1 : 0, 300, 35), wash: makeSpring(w4bOn ? 145 : 0, 235, 29), pop: makeSpring(0, 190, 14) },
      telegram: { pos: makeSpring(tgOn ? 1 : 0, 560, 34), eff: makeSpring(tgOn ? 1 : 0, 300, 35), wash: makeSpring(tgOn ? 145 : 0, 235, 29), pop: makeSpring(0, 190, 14) },
    },
  });

  useEffect(() => {
    const s = springsRef.current;
    (['gmail', 'whatsapp', 'whatsapp_business', 'telegram'] as ConnectorId[]).forEach((id) => {
      s.items[id].pos.target = onStates[id] ? 1 : 0;
      s.items[id].eff.target = onStates[id] ? 1 : 0;
      if (readyStates[id]) s.items[id].wash.target = 145;
      else if (id === 'gmail' && pendingGmail) s.items[id].wash.target = 54;
      else s.items[id].wash.target = 0;
    });
    const innerH = gmailInnerRef.current?.scrollHeight || 228;
    s.panel.target = gmailOn ? innerH : 0;
    s.fill.target = canContinue ? 1 : 0;
    s.wavy.target = pendingGmail ? 1 : 0;
  }, [onStates, readyStates, pendingGmail, gmailOn, canContinue]);

  useEffect(() => {
    const isDark = resolvedTheme === 'dark';
    const trackOff = hexRgb(isDark ? '#2c2c36' : '#dddbe8');
    const thumbOff = hexRgb(isDark ? '#101014' : '#ffffff');
    const thumbOn: [number, number, number] = [255, 255, 255];
    const reduced = prefersReducedMotion();
    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.033);
      last = now;
      const s = springsRef.current;

      (['gmail', 'whatsapp', 'whatsapp_business', 'telegram'] as ConnectorId[]).forEach((id) => {
        const st = s.items[id];
        stepSpring(st.pos, dt);
        stepSpring(st.eff, dt);
        stepSpring(st.wash, dt);
        stepSpring(st.pop, dt);

        const pos = st.pos.value;
        const vel = Math.abs(st.pos.velocity);
        const stretchX = 1 + Math.min(0.38, vel * 0.055);
        const stretchY = 1 - Math.min(0.18, vel * 0.028);
        const e = clamp(st.eff.value, 0, 1);

        const thumb = thumbEls.current[id];
        const toggle = toggleEls.current[id];
        const check = checkEls.current[id];
        const minus = minusEls.current[id];
        const wash = washEls.current[id];
        const wrap = iconWrapEls.current[id];

        if (thumb) {
          thumb.style.width = `${32 + 4 * e}px`;
          thumb.style.background = mixRgb(thumbOff, thumbOn, e);
          thumb.style.transform = `translateX(${26 * pos - 4 * e}px) scale(${stretchX},${stretchY})`;
        }
        if (toggle) {
          toggle.style.background = mixRgb(trackOff, hexRgb(BRAND_HEX[id]), st.eff.value);
        }
        if (check) {
          check.style.opacity = String(e);
          check.style.transform = `scale(${0.55 + 0.45 * e}) rotate(${-22 * (1 - e)}deg)`;
        }
        if (minus) {
          minus.style.opacity = String(1 - e);
          minus.style.transform = `scaleX(${1 - 0.5 * e})`;
        }
        if (wash) {
          const wVal = clamp(st.wash.value, 0, 150);
          wash.style.setProperty('--wash', String(wVal));
          wash.style.filter = `saturate(${0.35 + 0.65 * clamp(wVal / 145, 0, 1)})`;
        }
        if (wrap) {
          const pop = st.pop.value;
          wrap.style.transform = `rotateY(${-16 * pop}deg) rotateX(${8 * pop}deg) scale(${1 + 0.15 * pop})`;
        }
      });

      stepSpring(s.panel, dt);
      const panelEl = gmailPanelRef.current;
      const innerEl = gmailInnerRef.current;
      if (panelEl && innerEl) {
        const h = Math.max(0, s.panel.value);
        panelEl.style.height = `${h}px`;
        panelEl.style.opacity = String(clamp(h / 46, 0, 1));
        const prog = gmailOn ? clamp(h / Math.max(1, innerEl.scrollHeight), 0, 1) : 0;
        innerEl.style.transform = `translateY(${12 * (1 - prog)}px) scale(1,${0.96 + 0.04 * prog})`;
      }

      stepSpring(s.fill, dt);
      stepSpring(s.wavy, dt);
      if (ctaFillRef.current) {
        ctaFillRef.current.style.transform = `scaleX(${clamp(s.fill.value, 0, 1)})`;
      }
      const wavyEl = wavyRef.current;
      const wavyPath = wavyPathRef.current;
      const ctaEl = ctaRef.current;
      const wo = clamp(s.wavy.value, 0, 1);
      if (wavyEl && wavyPath && ctaEl) {
        wavyEl.style.opacity = String(wo);
        if (wo > 0.01) {
          if (!reduced) s.wavyPhase += dt * 5.4;
          const w = ctaEl.offsetWidth + 24;
          const h = ctaEl.offsetHeight + 24;
          wavyEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
          wavyPath.setAttribute('d', buildWavyPath(w, h, s.wavyPhase));
        }
      }

      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [resolvedTheme, gmailOn]);

  const handleToggle = async (id: ConnectorId) => {
    buzz('toggleOn');
    const s = springsRef.current;
    if (id === 'gmail') {
      const next = !gmailOn;
      setGmailOn(next);
      if (next && !gmailValid) {
        s.items.gmail.pop.velocity = 5;
        window.setTimeout(() => pwInputRef.current?.focus({ preventScroll: true }), 420);
      } else if (next) {
        s.items.gmail.pop.velocity = 12;
        spawnDroplets(dropletEls.current.gmail || null, DROPLETS.gmail, 7, 42);
      } else {
        s.items.gmail.pop.velocity = -6;
      }
      return;
    }

    const next = !onStates[id];
    if (id === 'whatsapp') setWaOn(next);
    if (id === 'whatsapp_business') setW4bOn(next);
    if (id === 'telegram') setTgOn(next);

    if (next) {
      s.items[id].pop.velocity = 12;
      spawnDroplets(dropletEls.current[id] || null, DROPLETS[id], 7, 42);
    } else {
      s.items[id].pop.velocity = -6;
    }
    try {
      await updateLocalAutoSendChannel(id, next);
    } catch {
      // Keep UI optimistic; user can retry
    }
  };

  const handleRowClick = (id: ConnectorId) => {
    // In standalone mode, tapping a properly set-up connector opens its dedicated screen!
    if (!isOnboarding && readyStates[id]) {
      buzz('detent');
      if (id === 'gmail') navigate('/email');
      else if (id === 'whatsapp' || id === 'whatsapp_business') navigate('/whatsapp');
      else navigate('/dms');
      return;
    }
    void handleToggle(id);
  };

  const handlePwInput = (rawInput: string) => {
    const cleaned = rawInput.replace(/[^a-z]/gi, '').toLowerCase().slice(0, 16);
    setAppPwRaw(cleaned);
    setGmailSavedMsg('');
    if (cleaned.length === 16 && appPwRaw.length < 16) {
      springsRef.current.items.gmail.pop.velocity = 12;
      spawnDroplets(dropletEls.current.gmail || null, DROPLETS.gmail, 7, 42);
    }
  };

  const groupedPw = appPwRaw.replace(/(.{4})/g, '$1 ').trim();

  const handleSaveGmailIfNeeded = async () => {
    if (gmailOn && appPwRaw.length === 16 && user) {
      setSavingGmail(true);
      try {
        await saveAccount(gmailAddr.trim() || user.email || '', appPwRaw);
        setGmailSavedMsg('Connected with app password');
      } finally {
        setSavingGmail(false);
      }
    }
  };

  const handlePrimaryCta = async () => {
    if (pendingGmail) {
      buzz('detent');
      optionEls.current.gmail?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => pwInputRef.current?.focus({ preventScroll: true }), 260);
      return;
    }
    if (!canContinue) {
      buzz('detent');
      return;
    }
    buzz('swooshUp');
    if (gmailOn && appPwRaw.length === 16 && user) {
      await handleSaveGmailIfNeeded();
    }
    if (isOnboarding) {
      setReadyForAuth(true);
      navigate('/onboarding/generating');
    } else {
      navigate('/settings');
    }
  };

  const rows: { id: ConnectorId; name: string; desc: string }[] = [
    {
      id: 'gmail',
      name: 'Gmail',
      desc: !gmailOn
        ? 'Read and send email for you'
        : pendingGmail
        ? 'Add your app password to finish'
        : gmailSavedMsg || 'Connected with app password',
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      desc: isInstalled('whatsapp')
        ? waOn
          ? 'Auto-send active · tap row to open leads'
          : 'Message your personal contacts'
        : 'Not installed on this device',
    },
    {
      id: 'whatsapp_business',
      name: 'WhatsApp Business',
      desc: isInstalled('whatsapp_business')
        ? w4bOn
          ? 'Auto-send active · tap row to open leads'
          : 'Message customers & recruiters'
        : 'Not installed on this device',
    },
    {
      id: 'telegram',
      name: 'Telegram',
      desc: isInstalled('telegram')
        ? tgOn
          ? 'Auto-send active · tap row to open DMs'
          : 'Send and receive Telegram messages'
        : 'Not installed on this device',
    },
  ];

  const ctaLabel = savingGmail
    ? 'Saving Gmail…'
    : pendingGmail
    ? 'Add Gmail password'
    : canContinue
    ? isOnboarding
      ? 'Continue'
      : 'Done'
    : 'Activate one';

  return (
    <div className="perm-screen" data-mode={mode}>
      <svg className="perm-scallop" viewBox="0 0 160 130" aria-hidden="true">
        <path
          fill="#d5f56a"
          d="M20 65 Q5 50 20 38 Q8 20 30 18 Q35 2 52 12 Q65 -2 78 12 Q95 0 104 16 Q124 8 128 28 Q148 28 144 48 Q162 58 148 72 Q160 90 140 96 Q142 116 120 112 Q112 130 94 118 Q78 132 66 116 Q46 126 40 108 Q20 110 22 90 Q4 82 20 65 Z"
        />
      </svg>

      <header className="perm-header">
        {!isOnboarding && (
          <button
            type="button"
            className="perm-back"
            onClick={() => {
              buzz('detent');
              navigate(-1);
            }}
            aria-label="Back"
          >
            <span className="ms" aria-hidden="true">arrow_back</span>
            <span>Back</span>
          </button>
        )}
        <p className="perm-eyebrow">PERMISSIONS</p>
        <h1>
          Enable at least
          <br />
          <em>one</em> to continue
        </h1>
        <p className="perm-sub">
          Choose where Abbadon can reach people for you. Tap any active connector to open its screen.
        </p>
      </header>

      <section className="perm-list" aria-label="Auto-send connectors">
        {rows.map((r) => {
          const isOn = onStates[r.id];
          const isReady = readyStates[r.id];
          const isPending = r.id === 'gmail' && pendingGmail;
          return (
            <article
              key={r.id}
              ref={(el) => {
                optionEls.current[r.id] = el;
              }}
              className={`perm-option ${isReady ? 'is-ready' : ''} ${isPending ? 'is-pending' : ''}`}
            >
              <div className="perm-row" onClick={() => handleRowClick(r.id)}>
                <div
                  className="perm-icon-wrap"
                  ref={(el) => {
                    iconWrapEls.current[r.id] = el;
                  }}
                >
                  <div className="perm-icon-stack">
                    <div className="perm-icon-layer perm-icon-grey" aria-hidden="true">
                      <ConnectorIcon id={r.id} />
                    </div>
                    <div
                      className="perm-icon-layer perm-icon-color"
                      ref={(el) => {
                        washEls.current[r.id] = el;
                      }}
                    >
                      <ConnectorIcon id={r.id} />
                    </div>
                  </div>
                  <div
                    className="perm-droplets"
                    ref={(el) => {
                      dropletEls.current[r.id] = el;
                    }}
                    aria-hidden="true"
                  />
                </div>

                <div className="perm-meta">
                  <h2>{r.name}</h2>
                  <p>{r.desc}</p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  aria-label={`Enable ${r.name}`}
                  className="perm-toggle"
                  ref={(el) => {
                    toggleEls.current[r.id] = el;
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleToggle(r.id);
                  }}
                >
                  <span
                    className="perm-thumb"
                    ref={(el) => {
                      thumbEls.current[r.id] = el;
                    }}
                  >
                    <span
                      className="perm-minus"
                      ref={(el) => {
                        minusEls.current[r.id] = el;
                      }}
                    />
                    <span
                      className="perm-check"
                      ref={(el) => {
                        checkEls.current[r.id] = el;
                      }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#141222"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
                      </svg>
                    </span>
                  </span>
                </button>
              </div>

              {r.id === 'gmail' && (
                <div className="perm-gmail-panel" ref={gmailPanelRef} aria-hidden={!gmailOn}>
                  <div className="perm-gmail-inner" ref={gmailInnerRef}>
                    {!gmailAlreadyConnected ? (
                      <>
                        {!user?.email && (
                          <div className="perm-label-row" style={{ marginBottom: 8 }}>
                            <label htmlFor="permGmailAddr">Gmail address</label>
                          </div>
                        )}
                        {!user?.email && (
                          <div className="perm-input-shell" style={{ marginBottom: 12 }}>
                            <input
                              id="permGmailAddr"
                              type="email"
                              value={gmailAddr}
                              onChange={(e) => setGmailAddr(e.target.value)}
                              placeholder="you@gmail.com"
                              style={{ letterSpacing: 'normal', fontSize: 15 }}
                            />
                          </div>
                        )}
                        <div className="perm-label-row">
                          <label htmlFor="permAppPassword">Google app password</label>
                          <span>16 letters</span>
                        </div>
                        <div className={`perm-input-shell ${appPwRaw.length === 16 ? 'is-valid' : ''}`}>
                          <span className="ms perm-key" aria-hidden="true">key</span>
                          <input
                            ref={pwInputRef}
                            id="permAppPassword"
                            type={showPw ? 'text' : 'password'}
                            value={groupedPw}
                            onChange={(e) => handlePwInput(e.target.value)}
                            placeholder="xxxx xxxx xxxx xxxx"
                            maxLength={19}
                            autoComplete="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            disabled={!gmailOn}
                          />
                          {appPwRaw.length === 16 && (
                            <span className="perm-valid-check" aria-hidden="true">
                              <span className="ms" style={{ fontSize: 16 }}>check</span>
                            </span>
                          )}
                          <button
                            type="button"
                            className="perm-eye"
                            aria-label={showPw ? 'Hide app password' : 'Show app password'}
                            onClick={() => setShowPw((v) => !v)}
                            disabled={!gmailOn}
                          >
                            <span className="ms" style={{ fontSize: 18 }}>
                              {showPw ? 'visibility_off' : 'visibility'}
                            </span>
                          </button>
                        </div>
                        <div className={`perm-progress ${appPwRaw.length === 16 ? 'is-valid' : ''}`}>
                          <span style={{ width: `${(appPwRaw.length / 16) * 100}%` }} />
                        </div>
                        <div className="perm-gmail-foot">
                          <a
                            className="perm-get-password"
                            href="https://myaccount.google.com/apppasswords"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span>Get Google app password</span>
                            <span className="ms" style={{ fontSize: 15 }}>north_east</span>
                          </a>
                          <span className="perm-pw-count">{appPwRaw.length} / 16</span>
                        </div>
                        <p className="perm-hint">
                          Not your Gmail password. Google shows app passwords when 2-Step Verification is enabled.
                        </p>
                      </>
                    ) : (
                      <div className="perm-connected-note">
                        <span className="ms" aria-hidden="true">verified</span>
                        <span>
                          Connected as <b>{settings.gmail}</b>. Gmail sends automatically via SMTP.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {isApk && (
        <section className="perm-system-box" aria-label="Android device permissions">
          <button
            type="button"
            className="perm-system-toggle"
            onClick={() => {
              buzz('detent');
              setShowSystemPerms((v) => !v);
              void refreshLocalDeviceStatus();
            }}
          >
            <div>
              <strong>Device permissions</strong>
              <small>
                {accessibilityReady
                  ? 'Accessibility active · ready for WhatsApp & Telegram'
                  : 'Required for silent background sending'}
              </small>
            </div>
            <span className="ms" aria-hidden="true">
              {showSystemPerms ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {showSystemPerms && (
            <div className="perm-system-body">
              <div className="perm-tip">
                <span className="ms" aria-hidden="true">tips_and_updates</span>
                <span>
                  On Android 14–16, Accessibility alone does not bypass background launch locks: enable Background pop-up windows (OEM) + Full-screen alerts. If your phone still blocks auto-open, tapping the dispatch notification opens WhatsApp/Telegram directly.
                </span>
              </div>

              <div className="perm-sys-row">
                <div>
                  <b>Accessibility service</b>
                  <small>{accessibilityReady ? 'Enabled' : 'Needed to tap Send and return to Abbadon'}</small>
                </div>
                <button
                  type="button"
                  className={`perm-sys-btn ${accessibilityReady ? 'is-ok' : ''}`}
                  onClick={() => {
                    buzz('toggleOn');
                    void openDeviceAccessibilitySettings();
                  }}
                >
                  {accessibilityReady ? 'Active' : 'Enable'}
                </button>
              </div>

              <div className="perm-sys-row">
                <div>
                  <b>Display over other apps</b>
                  <small>{overlayReady ? 'Enabled' : 'Helps smooth return after sending'}</small>
                </div>
                <button
                  type="button"
                  className={`perm-sys-btn ${overlayReady ? 'is-ok' : ''}`}
                  onClick={() => {
                    buzz('toggleOn');
                    void requestOverlayAccess();
                  }}
                >
                  {overlayReady ? 'Active' : 'Allow'}
                </button>
              </div>

              <div className="perm-sys-row">
                <div>
                  <b>Unrestricted battery</b>
                  <small>{batteryUnrestricted ? 'Enabled' : 'Keeps queues alive in background & after reboot'}</small>
                </div>
                <button
                  type="button"
                  className={`perm-sys-btn ${batteryUnrestricted ? 'is-ok' : ''}`}
                  onClick={() => {
                    buzz('toggleOn');
                    void requestBatteryExemption();
                  }}
                >
                  {batteryUnrestricted ? 'Active' : 'Allow'}
                </button>
              </div>

              <div className="perm-sys-row">
                <div>
                  <b>Background pop-up windows</b>
                  <small>Required on Xiaomi/HyperOS, Tecno &amp; Infinix to open WhatsApp automatically</small>
                </div>
                <button
                  type="button"
                  className="perm-sys-btn"
                  onClick={() => {
                    buzz('toggleOn');
                    void openBackgroundPopupSettings();
                  }}
                >
                  Open
                </button>
              </div>

              <div className="perm-sys-row">
                <div>
                  <b>Full-screen alerts (Android 14+)</b>
                  <small>Lets queued dispatches break through when Abbadon is closed</small>
                </div>
                <button
                  type="button"
                  className="perm-sys-btn"
                  onClick={() => {
                    buzz('toggleOn');
                    void openFullScreenIntentSettings();
                  }}
                >
                  Allow
                </button>
              </div>

              <div className="perm-sys-row">
                <div>
                  <b>Notification access</b>
                  <small>{listenerReady ? 'Enabled' : 'Optional · deduplicates & tracks replies'}</small>
                </div>
                <button
                  type="button"
                  className={`perm-sys-btn ${listenerReady ? 'is-ok' : ''}`}
                  onClick={() => {
                    buzz('toggleOn');
                    void openDeviceListenerSettings();
                  }}
                >
                  {listenerReady ? 'Active' : 'Enable'}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="perm-cta-wrap">
        <svg className="perm-wavy" ref={wavyRef} aria-hidden="true">
          <path ref={wavyPathRef} d="" stroke="#ea4335" />
        </svg>
        <button
          ref={ctaRef}
          type="button"
          className={`perm-cta ${canContinue ? 'is-ready' : ''} ${pendingGmail ? 'is-pending' : ''}`}
          onClick={() => void handlePrimaryCta()}
          disabled={savingGmail}
        >
          <span className="perm-cta-fill" ref={ctaFillRef} aria-hidden="true" />
          <span className="perm-cta-text">{ctaLabel}</span>
          {canContinue && readyCount > 1 && (
            <span className="perm-cta-count">{readyCount} active</span>
          )}
        </button>
        {isOnboarding && (
          <button
            type="button"
            className="perm-skip"
            onClick={() => {
              buzz('detent');
              setReadyForAuth(true);
              navigate('/onboarding/generating');
            }}
          >
            Set up later
          </button>
        )}
      </div>
    </div>
  );
}
