import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useOutreach } from '../context/OutreachContext';
import {
  dispatchNativeLocalApp,
  dispatchNativeWhatsApp,
  isMachApkRuntime,
  openAppDetailsSettings,
} from '../lib/machNotify';
import { buzz } from '../utils/geometry';

type TestChannelId =
  | 'whatsapp'
  | 'whatsapp-business'
  | 'x-comment'
  | 'x-dm'
  | 'telegram'
  | 'facebook';

interface ChannelConfig {
  id: TestChannelId;
  name: string;
  kind: string;
  targetLabel: string;
  placeholder: string;
  inputType: 'tel' | 'url' | 'text';
  color: string;
  darkColor: string;
  paleLight: string;
  paleDark: string;
  softBorder: string;
  defaultEnabled: boolean;
}

interface LogEntry {
  id: string;
  title: string;
  detail: string;
  symbol: string;
  color?: string;
  pale?: string;
}

interface PermissionWarning {
  headline: string;
  detail: string;
  showAppInfo: boolean;
}

const CHANNELS: ChannelConfig[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    kind: 'DM',
    targetLabel: 'Phone number',
    placeholder: '+234 800 000 0000',
    inputType: 'tel',
    color: '#1faa55',
    darkColor: '#137a3c',
    paleLight: 'rgba(31, 170, 85, 0.14)',
    paleDark: 'rgba(31, 170, 85, 0.22)',
    softBorder: 'rgba(31, 170, 85, 0.48)',
    defaultEnabled: true,
  },
  {
    id: 'whatsapp-business',
    name: 'WhatsApp Business',
    kind: 'DM',
    targetLabel: 'Business number',
    placeholder: '+234 800 000 0000',
    inputType: 'tel',
    color: '#128c7e',
    darkColor: '#0b6b5f',
    paleLight: 'rgba(18, 140, 126, 0.14)',
    paleDark: 'rgba(18, 140, 126, 0.24)',
    softBorder: 'rgba(18, 140, 126, 0.48)',
    defaultEnabled: false,
  },
  {
    id: 'x-comment',
    name: 'X',
    kind: 'Comment',
    targetLabel: 'Post link or handle',
    placeholder: 'https://x.com/name/status/...',
    inputType: 'url',
    color: '#18181b',
    darkColor: '#e4e4e7',
    paleLight: 'rgba(24, 24, 27, 0.09)',
    paleDark: 'rgba(244, 244, 245, 0.14)',
    softBorder: 'rgba(113, 113, 122, 0.48)',
    defaultEnabled: false,
  },
  {
    id: 'x-dm',
    name: 'X',
    kind: 'DM',
    targetLabel: 'Username',
    placeholder: '@username',
    inputType: 'text',
    color: '#18181b',
    darkColor: '#e4e4e7',
    paleLight: 'rgba(24, 24, 27, 0.09)',
    paleDark: 'rgba(244, 244, 245, 0.14)',
    softBorder: 'rgba(113, 113, 122, 0.48)',
    defaultEnabled: false,
  },
  {
    id: 'telegram',
    name: 'Telegram',
    kind: 'DM',
    targetLabel: 'Telegram link',
    placeholder: 't.me/username',
    inputType: 'url',
    color: '#229ed9',
    darkColor: '#1476a8',
    paleLight: 'rgba(34, 158, 217, 0.14)',
    paleDark: 'rgba(34, 158, 217, 0.22)',
    softBorder: 'rgba(34, 158, 217, 0.48)',
    defaultEnabled: true,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    kind: 'Messenger DM',
    targetLabel: 'Profile or Page link',
    placeholder: 'facebook.com/username',
    inputType: 'url',
    color: '#1877f2',
    darkColor: '#0f5fc4',
    paleLight: 'rgba(24, 119, 242, 0.13)',
    paleDark: 'rgba(24, 119, 242, 0.22)',
    softBorder: 'rgba(24, 119, 242, 0.48)',
    defaultEnabled: false,
  },
];

function ChannelGlyph({ id }: { id: TestChannelId }) {
  if (id === 'whatsapp') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M9 8.2c.2 2.8 4 6.6 6.8 6.8l1.1-1.7-2.5-1.2-1 .8a6.6 6.6 0 0 1-2.3-2.3l.8-1L10.7 7.1L9 8.2z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (id === 'whatsapp-business') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 10l1.2-5h13.6L20 10a3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-3.2 3.2A3.2 3.2 0 0 1 7.2 10 3.2 3.2 0 0 1 4 10z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 13.5V20h13v-6.5M9.5 20v-4h5v4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'x-comment') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9A2.5 2.5 0 0 1 17.5 17H12l-4.5 3.5V17h-1A2.5 2.5 0 0 1 4 14.5v-9z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M9.2 7.2l5.6 6.6M14.8 7.2l-5.6 6.6"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === 'x-dm') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5.5" width="18" height="13" rx="3" stroke="currentColor" strokeWidth="2" />
        <path
          d="M9.4 9.2l5.2 5.6M14.6 9.2l-5.2 5.6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === 'telegram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M21 4L3.8 10.6l6.4 2.4 2.4 6.4 3.2-4.7 4.6 3.4L21 4z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M10.2 13L21 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M13.2 17v-4.2h1.7l.3-2h-2V9.4c0-.6.2-1 1.1-1h.9V6.6c-.4-.1-1-.1-1.5-.1-1.6 0-2.6.9-2.6 2.7v1.6H9.4v2h1.7V17h2.1z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TestConnectorsPage() {
  const navigate = useNavigate();
  const {
    resolvedTheme,
    accessibilityReady,
    overlayReady,
    batteryUnrestricted,
    refreshLocalDeviceStatus,
  } = useOutreach();

  const isDark = resolvedTheme === 'dark';
  const inApk = isMachApkRuntime();

  const [enabledMap, setEnabledMap] = useState<Record<TestChannelId, boolean>>({
    whatsapp: true,
    'whatsapp-business': false,
    'x-comment': false,
    'x-dm': false,
    telegram: true,
    facebook: false,
  });

  const [targets, setTargets] = useState<Record<TestChannelId, string>>({
    whatsapp: '',
    'whatsapp-business': '',
    'x-comment': '',
    'x-dm': '',
    telegram: '',
    facebook: '',
  });

  const [telegramMode, setTelegramMode] = useState<'link' | 'number'>('link');
  const [message, setMessage] = useState('Hi, this is a hands-free sending test.');
  const [composerFocused, setComposerFocused] = useState(false);
  const [composerHeight, setComposerHeight] = useState(68);
  const [dryRun, setDryRun] = useState(true);
  const [handsFree, setHandsFree] = useState(true);
  const [delaySec, setDelaySec] = useState(2);
  const [attempts, setAttempts] = useState(1);
  const [consent, setConsent] = useState(false);

  const [running, setRunning] = useState(false);
  const [pausedForNext, setPausedForNext] = useState(false);
  const [runningChannel, setRunningChannel] = useState<TestChannelId | null>(null);
  const [progressRatio, setProgressRatio] = useState(0);
  const [runLabel, setRunLabel] = useState('Run test');
  const [runStatusOverride, setRunStatusOverride] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [permWarning, setPermWarning] = useState<PermissionWarning | null>(null);

  const stopRequestedRef = useRef(false);
  const pauseResolverRef = useRef<(() => void) | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const inputRefs = useRef<Partial<Record<TestChannelId, HTMLInputElement | null>>>({});
  const consentRef = useRef<HTMLButtonElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void refreshLocalDeviceStatus();
  }, [refreshLocalDeviceStatus]);

  const selectedChannels = useMemo(
    () => CHANNELS.filter((c) => enabledMap[c.id]),
    [enabledMap]
  );

  const missingReason = useMemo(() => {
    if (selectedChannels.length === 0) return 'Select a channel';
    const firstMissing = selectedChannels.find((c) => !targets[c.id].trim());
    if (firstMissing) return `${firstMissing.name} ${firstMissing.kind} target`;
    if (!message.trim()) return 'Add a message';
    if (!consent) return 'Confirm consent';
    return '';
  }, [selectedChannels, targets, message, consent]);

  const isReady = !missingReason;

  const fitComposer = useCallback(() => {
    const el = messageRef.current;
    if (!el) return;
    if (!composerFocused && !message.trim()) {
      setComposerHeight(68);
      return;
    }
    const needed = Math.max(composerFocused ? 128 : 68, Math.min(176, el.scrollHeight));
    setComposerHeight(needed);
  }, [composerFocused, message]);

  useEffect(() => {
    fitComposer();
  }, [fitComposer]);

  const appendLog = useCallback(
    (channel: ChannelConfig | null, title: string, detail: string, symbol = '✓') => {
      setLogs((prev) => [
        ...prev,
        {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          title,
          detail,
          symbol,
          color: channel ? (isDark && channel.id.startsWith('x-') ? '#f4f4f5' : channel.color) : undefined,
          pale: channel ? (isDark ? channel.paleDark : channel.paleLight) : undefined,
        },
      ]);
      window.setTimeout(() => {
        logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    },
    [isDark]
  );

  const sleepCancellable = (ms: number) =>
    new Promise<void>((resolve) => {
      const started = performance.now();
      const tick = () => {
        if (stopRequestedRef.current || performance.now() - started >= ms) {
          resolve();
        } else {
          window.setTimeout(tick, 45);
        }
      };
      tick();
    });

  const waitManualAdvance = (channel: ChannelConfig) => {
    setPausedForNext(true);
    setRunLabel('Send next');
    setRunStatusOverride(`${channel.name} ${channel.kind}`);
    return new Promise<void>((resolve) => {
      pauseResolverRef.current = () => {
        setPausedForNext(false);
        pauseResolverRef.current = null;
        resolve();
      };
    });
  };

  const handleRunTest = async () => {
    if (pausedForNext && pauseResolverRef.current) {
      buzz('toggleOn');
      pauseResolverRef.current();
      return;
    }
    if (running) return;

    if (missingReason) {
      buzz('detent');
      setRunStatusOverride(missingReason);
      const firstEmpty = selectedChannels.find((c) => !targets[c.id].trim());
      if (firstEmpty) {
        inputRefs.current[firstEmpty.id]?.focus();
      } else if (!message.trim()) {
        messageRef.current?.focus();
      } else if (!consent) {
        consentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (!dryRun && !inApk) {
      setPermWarning({
        headline: 'Android app required for live test',
        detail: 'Switch on Dry run in browser preview, or install the Abbadon APK to run live app sending.',
        showAppInfo: false,
      });
      buzz('detent');
      return;
    }

    if (!dryRun && inApk && !accessibilityReady) {
      setPermWarning({
        headline: 'Accessibility permission needed',
        detail: 'Turn on Abbadon Accessibility Service first so live tests can send hands-free and return cleanly.',
        showAppInfo: true,
      });
      buzz('detent');
      return;
    }

    buzz('swooshUp');
    setPermWarning(null);
    stopRequestedRef.current = false;
    setRunning(true);
    setProgressRatio(0.03);
    setRunLabel('Running');
    setRunStatusOverride(dryRun ? 'Dry run' : 'Live test');

    const totalSteps = selectedChannels.length * attempts * 4;
    let doneSteps = 0;
    const stepProgress = () => {
      doneSteps += 1;
      setProgressRatio(Math.max(0.03, Math.min(1, doneSteps / totalSteps)));
    };

    appendLog(
      null,
      'Started',
      `${selectedChannels.length} channel${selectedChannels.length === 1 ? '' : 's'} · ${attempts}×`,
      '→'
    );

    const msgText = message.trim();

    for (let a = 0; a < attempts && !stopRequestedRef.current; a += 1) {
      for (let i = 0; i < selectedChannels.length && !stopRequestedRef.current; i += 1) {
        const ch = selectedChannels[i];
        const target = targets[ch.id].trim();
        setRunningChannel(ch.id);
        setRunLabel(`${ch.name} ${ch.kind}`);
        setRunStatusOverride(target);

        if (!handsFree) {
          await waitManualAdvance(ch);
          if (stopRequestedRef.current) break;
          setRunLabel(`${ch.name} ${ch.kind}`);
        }

        appendLog(ch, `${ch.name} ${ch.kind}`, target, '1');
        stepProgress();
        await sleepCancellable(340 + delaySec * 70);
        if (stopRequestedRef.current) break;

        appendLog(
          ch,
          'Target',
          ch.id === 'telegram'
            ? telegramMode === 'number'
              ? 'Phone number'
              : 'Telegram link'
            : ch.targetLabel,
          '2'
        );
        stepProgress();
        await sleepCancellable(320 + delaySec * 70);
        if (stopRequestedRef.current) break;

        appendLog(ch, 'Message', msgText.slice(0, 90), '3');
        stepProgress();

        if (dryRun) {
          await sleepCancellable(400 + delaySec * 90);
          if (stopRequestedRef.current) break;
          appendLog(ch, 'Dry run done', 'Not sent', '✓');
        } else {
          let ok = false;
          let detail = 'Sent and returned';
          let errCode = '';
          let needsA11y = false;
          let missingOverlay = false;
          let missingBattery = false;

          if (ch.id === 'whatsapp' || ch.id === 'whatsapp-business') {
            const res = await dispatchNativeWhatsApp({
              to: target,
              text: msgText,
              channel: ch.id === 'whatsapp-business' ? 'whatsapp_business' : 'whatsapp',
              packageName: ch.id === 'whatsapp-business' ? 'com.whatsapp.w4b' : 'com.whatsapp',
              preferReply: false,
              assistAutoSend: true,
              allowManualOpenWithoutA11y: false,
              skipIfExistingChat: false,
              returnToApp: true,
            });
            ok = Boolean(res.ok && res.assistClickedSend);
            errCode = res.error || res.status || '';
            needsA11y = Boolean(res.needsAccessibility || errCode === 'accessibility_not_enabled');
            if (res.notOnWhatsapp) {
              detail = 'Number not registered on WhatsApp';
            } else if (!ok) {
              detail = errCode || 'Could not auto-send in WhatsApp';
            }
          } else {
            const channelAlias =
              ch.id === 'x-comment' || ch.id === 'x-dm'
                ? 'x'
                : ch.id === 'facebook'
                ? 'messenger'
                : 'telegram';
            const pkgName =
              ch.id === 'x-comment' || ch.id === 'x-dm'
                ? 'com.twitter.android'
                : ch.id === 'facebook'
                ? 'com.facebook.orca'
                : 'org.telegram.messenger';
            const actionType =
              ch.id === 'x-comment'
                ? 'x_comment'
                : ch.id === 'x-dm'
                ? 'x_dm'
                : ch.id === 'facebook'
                ? 'facebook_dm'
                : 'telegram_dm';
            const res = await dispatchNativeLocalApp({
              channel: channelAlias,
              packageName: pkgName,
              actionType,
              targetMode: ch.id === 'telegram' ? telegramMode : undefined,
              to: target,
              text: msgText,
              preferReply: false,
              assistAutoSend: true,
              allowManualOpenWithoutA11y: false,
              skipIfExistingChat: false,
              returnToApp: true,
            });
            ok = Boolean(res.ok && res.assistClickedSend);
            errCode = res.error || res.status || '';
            needsA11y = Boolean(res.needsAccessibility || errCode === 'accessibility_not_enabled');
            missingOverlay = res.hasOverlay === false;
            missingBattery = res.ignoringBattery === false;
            if (!ok) {
              detail =
                errCode === 'target_app_not_installed'
                  ? `${ch.name} is not installed on this phone`
                  : errCode || `Send step failed (${ch.name})`;
            }
          }

          appendLog(ch, ok ? 'Sent live' : 'Send issue', detail, ok ? '✓' : '!');

          if (!ok && (needsA11y || missingOverlay || missingBattery || !overlayReady || !batteryUnrestricted)) {
            setPermWarning({
              headline: needsA11y
                ? 'Accessibility permission required'
                : 'Background permissions incomplete',
              detail: needsA11y
                ? 'Turn on Abbadon Accessibility Service. On Android 13+, tap App Info -> 3-dots -> Allow restricted settings first.'
                : 'Enable Display over other apps and Unrestricted battery in Permissions so sending returns smoothly.',
              showAppInfo: true,
            });
          }
        }

        stepProgress();
        setRunningChannel(null);

        if (i < selectedChannels.length - 1 || a < attempts - 1) {
          await sleepCancellable(delaySec * 1000);
        }
      }
    }

    setRunningChannel(null);
    setRunning(false);
    setPausedForNext(false);

    if (stopRequestedRef.current) {
      setRunStatusOverride('Stopped. Adjust anything and run again.');
      appendLog(null, 'Test stopped', 'Remaining channel passes cancelled.', '■');
    } else {
      setRunStatusOverride('Complete. Every selected channel finished.');
      appendLog(null, 'Test complete', 'All selected channels finished.', '✓');
    }
    setProgressRatio(isReady ? 1 : 0);
    setRunLabel('Run again');
  };

  const handleStop = () => {
    buzz('swooshDown');
    stopRequestedRef.current = true;
    if (pauseResolverRef.current) pauseResolverRef.current();
  };

  return (
    <main className="hc-screen" aria-label="Hands-free sending test">
      <div className="hc-scroll">
        <header className="hc-topbar">
          <button
            className="hc-back"
            type="button"
            aria-label="Back to Settings"
            onClick={() => {
              buzz('detent');
              navigate(-1);
            }}
          >
            <Icon name="arrow_back" size={20} strokeWidth={2.4} />
          </button>
          <h1>Hands-free test</h1>
          <span aria-hidden="true" />
        </header>

        <div className="hc-section-head">
          <h3>Channels</h3>
        </div>
        <section className="hc-channels" aria-label="Channels">
          {CHANNELS.map((ch) => {
            const on = enabledMap[ch.id];
            const activeTarget = targets[ch.id];
            const isTelegramNumber = ch.id === 'telegram' && telegramMode === 'number';
            const inputLabel =
              ch.id === 'telegram'
                ? isTelegramNumber
                  ? 'Phone number'
                  : 'Telegram link'
                : ch.targetLabel;
            const inputPlaceholder =
              ch.id === 'telegram'
                ? isTelegramNumber
                  ? '+234 800 000 0000'
                  : 't.me/username'
                : ch.placeholder;
            const inputType =
              ch.id === 'telegram'
                ? isTelegramNumber
                  ? 'tel'
                  : 'url'
                : ch.inputType;
            const effectiveColor =
              isDark && ch.id.startsWith('x-') ? '#f4f4f5' : ch.color;
            const toggleColor =
              isDark && ch.id.startsWith('x-') ? '#52525b' : ch.color;

            return (
              <article
                key={ch.id}
                className={`hc-channel ${on ? 'is-on' : ''} ${runningChannel === ch.id ? 'is-running' : ''}`}
                style={
                  {
                    '--hc-channel': effectiveColor,
                    '--hc-channel-pale': isDark ? ch.paleDark : ch.paleLight,
                    '--hc-channel-soft': ch.softBorder,
                    '--hc-toggle-color': toggleColor,
                  } as React.CSSProperties
                }
              >
                <div className="hc-channel-head">
                  <span className="hc-channel-icon" aria-hidden="true">
                    <ChannelGlyph id={ch.id} />
                  </span>
                  <div className="hc-channel-copy">
                    <div className="hc-channel-title">
                      <strong>{ch.name}</strong>
                      <span className="hc-kind">{ch.kind}</span>
                    </div>
                  </div>
                  <span className="hc-channel-status" aria-hidden="true" />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={`Test ${ch.name} ${ch.kind}`}
                    className="hc-toggle"
                    disabled={running}
                    onClick={() => {
                      buzz('toggleOn');
                      setEnabledMap((prev) => {
                        const nextOn = !prev[ch.id];
                        if (nextOn) {
                          window.setTimeout(() => {
                            inputRefs.current[ch.id]?.focus({ preventScroll: true });
                          }, 220);
                        }
                        return { ...prev, [ch.id]: nextOn };
                      });
                      setRunStatusOverride(null);
                    }}
                  >
                    <span className="hc-knob" />
                  </button>
                </div>

                <div className="hc-channel-body">
                  <div className="hc-channel-body-inner">
                    <div className="hc-target-wrap">
                      {ch.id === 'telegram' && (
                        <div
                          className="hc-segmented"
                          data-mode={telegramMode}
                          role="group"
                          aria-label="Telegram target type"
                        >
                          <span className="hc-seg-thumb" aria-hidden="true" />
                          <button
                            type="button"
                            className={telegramMode === 'link' ? 'is-active' : ''}
                            disabled={running}
                            onClick={() => {
                              buzz('detent');
                              setTelegramMode('link');
                              inputRefs.current.telegram?.focus({ preventScroll: true });
                            }}
                          >
                            Link
                          </button>
                          <button
                            type="button"
                            className={telegramMode === 'number' ? 'is-active' : ''}
                            disabled={running}
                            onClick={() => {
                              buzz('detent');
                              setTelegramMode('number');
                              inputRefs.current.telegram?.focus({ preventScroll: true });
                            }}
                          >
                            Number
                          </button>
                        </div>
                      )}
                      <label htmlFor={`hc-target-${ch.id}`}>{inputLabel}</label>
                      <input
                        ref={(el) => {
                          inputRefs.current[ch.id] = el;
                        }}
                        id={`hc-target-${ch.id}`}
                        className="hc-target-input"
                        type={inputType}
                        inputMode={inputType === 'tel' ? 'tel' : inputType === 'url' ? 'url' : 'text'}
                        autoComplete="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        disabled={running}
                        placeholder={inputPlaceholder}
                        value={activeTarget}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTargets((prev) => ({ ...prev, [ch.id]: val }));
                          setRunStatusOverride(null);
                        }}
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <div className="hc-section-head">
          <h3>Message</h3>
        </div>
        <div
          className={`hc-composer ${composerFocused ? 'is-expanded' : ''}`}
          style={{ height: `${composerHeight}px` }}
        >
          <textarea
            ref={messageRef}
            id="hc-message"
            className="hc-message"
            rows={1}
            placeholder="Message"
            disabled={running}
            value={message}
            onFocus={() => setComposerFocused(true)}
            onBlur={() => setComposerFocused(false)}
            onChange={(e) => {
              setMessage(e.target.value);
              setRunStatusOverride(null);
            }}
          />
          <button
            className="hc-clover"
            type="button"
            aria-label="Focus message"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              buzz('detent');
              messageRef.current?.focus();
            }}
          >
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <g fill="#c8f751">
                <ellipse cx="24" cy="13" rx="11" ry="13" />
                <ellipse cx="35" cy="24" rx="13" ry="11" />
                <ellipse cx="24" cy="35" rx="11" ry="13" />
                <ellipse cx="13" cy="24" rx="13" ry="11" />
                <circle cx="24" cy="24" r="11" />
              </g>
              <path
                d="M17 24h13M24.5 17.5L31 24l-6.5 6.5"
                fill="none"
                stroke="#23231f"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="hc-section-head">
          <h3>Controls</h3>
        </div>
        <section className="hc-controls" aria-label="Test controls">
          <div className="hc-control-card">
            <h4>Dry run</h4>
            <button
              className="hc-toggle"
              type="button"
              role="switch"
              aria-checked={dryRun}
              aria-label="Dry run"
              disabled={running}
              style={{ '--hc-toggle-color': '#84cc16' } as React.CSSProperties}
              onClick={() => {
                buzz('toggleOn');
                setDryRun((v) => !v);
                setPermWarning(null);
              }}
            >
              <span className="hc-knob" />
            </button>
          </div>
          <div className="hc-control-card">
            <h4>Hands-free</h4>
            <button
              className="hc-toggle"
              type="button"
              role="switch"
              aria-checked={handsFree}
              aria-label="Hands-free"
              disabled={running}
              style={{ '--hc-toggle-color': '#5b21b6' } as React.CSSProperties}
              onClick={() => {
                buzz('toggleOn');
                setHandsFree((v) => !v);
              }}
            >
              <span className="hc-knob" />
            </button>
          </div>
          <div className="hc-control-card">
            <h4>Delay</h4>
            <div className="hc-stepper">
              <button
                type="button"
                aria-label="Decrease delay"
                disabled={running}
                onClick={() => {
                  buzz('detent');
                  setDelaySec((d) => Math.max(0, d - 1));
                }}
              >
                −
              </button>
              <strong>{delaySec}s</strong>
              <button
                type="button"
                aria-label="Increase delay"
                disabled={running}
                onClick={() => {
                  buzz('detent');
                  setDelaySec((d) => Math.min(10, d + 1));
                }}
              >
                +
              </button>
            </div>
          </div>
          <div className="hc-control-card">
            <h4>Attempts</h4>
            <div className="hc-stepper">
              <button
                type="button"
                aria-label="Decrease attempts"
                disabled={running}
                onClick={() => {
                  buzz('detent');
                  setAttempts((n) => Math.max(1, n - 1));
                }}
              >
                −
              </button>
              <strong>{attempts}×</strong>
              <button
                type="button"
                aria-label="Increase attempts"
                disabled={running}
                onClick={() => {
                  buzz('detent');
                  setAttempts((n) => Math.min(3, n + 1));
                }}
              >
                +
              </button>
            </div>
          </div>
        </section>

        <button
          ref={consentRef}
          className="hc-consent"
          type="button"
          role="checkbox"
          aria-checked={consent}
          disabled={running}
          onClick={() => {
            buzz('toggleOn');
            setConsent((c) => !c);
            setRunStatusOverride(null);
          }}
        >
          <span className="hc-consent-box" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <strong>Consent confirmed</strong>
        </button>

        <div className="hc-section-head">
          <h3>Log</h3>
        </div>
        <section className="hc-log-card" aria-label="Execution log">
          {logs.length === 0 ? (
            <div className="hc-log-empty">No runs yet</div>
          ) : (
            <div>
              {logs.map((entry) => (
                <div
                  key={entry.id}
                  className="hc-log-entry"
                  style={
                    entry.color
                      ? ({
                          '--hc-log-color': entry.color,
                          '--hc-log-pale': entry.pale,
                        } as React.CSSProperties)
                      : undefined
                  }
                >
                  <span className="hc-log-dot" aria-hidden="true">
                    {entry.symbol}
                  </span>
                  <div className="hc-log-copy">
                    <strong>{entry.title}</strong>
                    <span>{entry.detail}</span>
                  </div>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          )}
        </section>

        {permWarning && (
          <section className="hc-perm-banner" role="alert">
            <div className="hc-perm-banner-copy">
              <strong>{permWarning.headline}</strong>
              <p>{permWarning.detail}</p>
            </div>
            <div className="hc-perm-banner-actions">
              <button
                type="button"
                className="hc-perm-btn-primary"
                onClick={() => {
                  buzz('detent');
                  navigate('/permissions');
                }}
              >
                Open Permissions
              </button>
              {permWarning.showAppInfo && inApk && (
                <button
                  type="button"
                  className="hc-perm-btn-secondary"
                  onClick={() => {
                    buzz('detent');
                    void openAppDetailsSettings();
                  }}
                >
                  Open App Info
                </button>
              )}
            </div>
          </section>
        )}
      </div>

      <div className="hc-bottom-bar">
        <p className="hc-run-status">{runStatusOverride || missingReason || 'Ready'}</p>
        <div className="hc-run-row">
          <button
            id="hc-run-btn"
            className={`hc-run-btn ${isReady ? 'is-ready' : ''} ${running ? 'is-running' : ''}`}
            type="button"
            onClick={() => void handleRunTest()}
          >
            <span
              className="hc-run-fill"
              aria-hidden="true"
              style={{
                transform: `scaleX(${running ? progressRatio : isReady ? 1 : 0})`,
              }}
            />
            <span className="hc-run-icon" aria-hidden="true">
              <Icon name="arrow_forward" size={20} strokeWidth={2.5} />
            </span>
            <span className="hc-run-label">{runLabel}</span>
          </button>
          {running && (
            <button
              className="hc-stop-btn"
              type="button"
              aria-label="Stop test"
              onClick={handleStop}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="6" width="12" height="12" rx="3" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
