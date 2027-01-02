import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { Link, useNavigate } from 'react-router-dom';
import { TactileRange } from '../components/TactileRange';
import { useOutreach } from '../context/OutreachContext';
import {
  isMachApkRuntime,
  openDeviceAccessibilitySettings,
  openDeviceListenerSettings,
  openSystemNotificationSettings,
} from '../lib/machNotify';
import { getGuideUrl, sendTestNotificationApi } from '../lib/workerApi';
import { buzz } from '../utils/geometry';

function formatLogTime(ts: number): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function SettingsPage() {
  const navigate = useNavigate();
  const {
    user,
    signOutUser,
    settings,
    settingsSaving,
    settingsError,
    updateSetting,
    updateLocalAutoSendChannel,
    installedLocalApps,
    accessibilityReady,
    listenerReady,
    overlayReady,
    batteryUnrestricted,
    deviceLocked,
    requestOverlayAccess,
    requestBatteryExemption,
    refreshLocalDeviceStatus,
    saveAgentUrl,
    saveAccount,
    dreamHireData,
    saveDreamHireTags,
    instructions,
    searchConfig,
    saveInstructions,
    saveSearchConfig,
    logs,
    pushPermission,
    pushSubscribed,
    enablePushNotifications,
    plan,
    portfolio,
    latestRelease,
    installedVersion,
    updateAvailable,
    openUpdatePrompt,
    checkForUpdates,
    openPaywall,
    theme,
    setTheme,
  } = useOutreach();
  const [settingsCrumb, setSettingsCrumb] = useState<'all' | 'device' | 'agent' | 'account' | 'plan'>('all');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');
  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateMsg('');
    buzz('detent');
    try {
      const hasNewer = await checkForUpdates();
      setUpdateMsg(hasNewer ? 'New version available!' : 'You are on the latest version.');
    } finally {
      setCheckingUpdate(false);
    }
  };

  const inMachApk = isMachApkRuntime();
  const [scanningApps, setScanningApps] = useState(false);
  const installedOutreachList = installedLocalApps.filter((a) => a.installed);
  const hasWaPersonal = installedOutreachList.some((a) => a.id === 'whatsapp');
  const hasWaBusiness = installedOutreachList.some((a) => a.id === 'whatsapp_business');
  const isChannelAutoOn = (chId: string): boolean => {
    if (chId === 'whatsapp') {
      return Boolean(settings.autoSendWhatsapp || settings.autoSendChannels?.whatsapp);
    }
    if (chId === 'whatsapp_business') {
      return Boolean(settings.autoSendWhatsappBusiness || settings.autoSendChannels?.whatsapp_business);
    }
    return Boolean(settings.autoSendChannels?.[chId]);
  };
  const handleRescanApps = async () => {
    setScanningApps(true);
    buzz('detent');
    try {
      await refreshLocalDeviceStatus();
    } finally {
      setScanningApps(false);
    }
  };
  const pushLiveInApk =
    inMachApk &&
    settings.sendNotifications &&
    pushPermission === 'granted' &&
    pushSubscribed;

  const [agentDraft, setAgentDraft] = useState(settings.agentUrl);
  const [gmailDraft, setGmailDraft] = useState(settings.gmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [dreamHireDraft, setDreamHireDraft] = useState(dreamHireData.text || '');
  const [newTagDraft, setNewTagDraft] = useState('');
  const [dreamHireBtnLabel, setDreamHireBtnLabel] = useState('Save dream hire');

  const [explicitDraft, setExplicitDraft] = useState(instructions.explicitInstructions || '');
  const [nonNegDraft, setNonNegDraft] = useState((instructions.nonNegotiables || []).join('\n'));
  const [prefsDraft, setPrefsDraft] = useState((instructions.preferences || []).join('\n'));
  const [keywordsDraft, setKeywordsDraft] = useState((searchConfig.keywords || []).join(', '));
  const [locationsDraft, setLocationsDraft] = useState(
    (searchConfig.locations || ['Remote']).join(', ')
  );
  const [recencyDraft, setRecencyDraft] = useState(String(searchConfig.recencyDays || 7));

  const [agentBtnLabel, setAgentBtnLabel] = useState('Save agent');
  const [accountBtnLabel, setAccountBtnLabel] = useState('Save account');
  const [rulesBtnLabel, setRulesBtnLabel] = useState('Save instructions');
  const [guideCopied, setGuideCopied] = useState(false);
  const [notifyBtnLabel, setNotifyBtnLabel] = useState('Send test alert');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setAgentDraft(settings.agentUrl);
  }, [settings.agentUrl]);

  useEffect(() => {
    setGmailDraft(settings.gmail);
  }, [settings.gmail]);

  useEffect(() => {
    setDreamHireDraft(dreamHireData.text || '');
  }, [dreamHireData.text]);

  useEffect(() => {
    setExplicitDraft(instructions.explicitInstructions || '');
    setNonNegDraft((instructions.nonNegotiables || []).join('\n'));
    setPrefsDraft((instructions.preferences || []).join('\n'));
  }, [instructions]);

  useEffect(() => {
    setKeywordsDraft((searchConfig.keywords || []).join(', '));
    setLocationsDraft((searchConfig.locations || ['Remote']).join(', '));
    setRecencyDraft(String(searchConfig.recencyDays || 7));
  }, [searchConfig]);

  const guideUrl = user ? getGuideUrl(user.uid, settings.agentUrl) : '';

  const handleCopyGuide = () => {
    if (!guideUrl) return;
    navigator.clipboard?.writeText(guideUrl).then(
      () => {
        setGuideCopied(true);
        buzz('toggleOn');
        window.setTimeout(() => setGuideCopied(false), 2200);
      },
      () => buzz('detent')
    );
  };

  const handleSaveAgent = async () => {
    try {
      setAgentBtnLabel('Saving…');
      await saveAgentUrl(agentDraft);
      setAgentBtnLabel('Agent saved');
      buzz('toggleOn');
      window.setTimeout(() => setAgentBtnLabel('Save agent'), 2200);
    } catch {
      setAgentBtnLabel('Couldn’t save');
      buzz('detent');
      window.setTimeout(() => setAgentBtnLabel('Save agent'), 2500);
    }
  };

  const handleSaveAccount = async () => {
    try {
      setAccountBtnLabel('Saving…');
      await saveAccount(gmailDraft, password);
      setPassword('');
      setAccountBtnLabel('Account saved');
      buzz('toggleOn');
      window.setTimeout(() => setAccountBtnLabel('Save account'), 2200);
    } catch {
      setAccountBtnLabel('Couldn’t save');
      buzz('detent');
      window.setTimeout(() => setAccountBtnLabel('Save account'), 2500);
    }
  };

  const handleSaveDreamHire = async () => {
    try {
      setDreamHireBtnLabel('Saving…');
      await saveDreamHireTags({ text: dreamHireDraft.trim() });
      setDreamHireBtnLabel('Saved');
      buzz('toggleOn');
      window.setTimeout(() => setDreamHireBtnLabel('Save dream hire'), 2000);
    } catch {
      setDreamHireBtnLabel('Couldn’t save');
      buzz('detent');
      window.setTimeout(() => setDreamHireBtnLabel('Save dream hire'), 2400);
    }
  };

  const handleAddTag = async () => {
    const clean = newTagDraft.trim();
    if (!clean) return;
    const nextTags = Array.from(new Set([...(dreamHireData.tags || []), clean]));
    setNewTagDraft('');
    buzz('toggleOn');
    await saveDreamHireTags({ tags: nextTags }).catch(() => {});
  };

  const handleRemoveTag = async (tag: string) => {
    const nextTags = (dreamHireData.tags || []).filter((t) => t !== tag);
    buzz('detent');
    await saveDreamHireTags({ tags: nextTags }).catch(() => {});
  };

  const handleSaveRules = async () => {
    try {
      setRulesBtnLabel('Saving…');
      const nonNegotiables = nonNegDraft
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const preferences = prefsDraft
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const keywords = keywordsDraft
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const locations = locationsDraft
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const recencyDays = Math.min(Math.max(Number(recencyDraft) || 7, 1), 90);

      await Promise.all([
        saveInstructions({
          explicitInstructions: explicitDraft.trim(),
          nonNegotiables,
          preferences,
        }),
        saveSearchConfig({
          keywords,
          locations: locations.length ? locations : ['Remote'],
          recencyDays,
        }),
      ]);
      setRulesBtnLabel('Saved');
      buzz('toggleOn');
      window.setTimeout(() => setRulesBtnLabel('Save instructions'), 2200);
    } catch {
      setRulesBtnLabel('Couldn’t save');
      buzz('detent');
      window.setTimeout(() => setRulesBtnLabel('Save instructions'), 2500);
    }
  };

  const handleTestNotify = async () => {
    if (!user) return;
    try {
      setNotifyBtnLabel('Sending…');
      await enablePushNotifications();
      const res = await sendTestNotificationApi(user.uid, settings.agentUrl);
      setNotifyBtnLabel(res.ok ? 'Alert sent' : 'Check push setup');
      buzz(res.ok ? 'toggleOn' : 'detent');
    } catch {
      setNotifyBtnLabel('Couldn’t send');
      buzz('detent');
    } finally {
      window.setTimeout(() => setNotifyBtnLabel('Send test alert'), 2500);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOutUser();
      buzz('swooshDown');
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const avatarInitial =
    user?.displayName?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    'U';

  return (
    <section className="oa-view is-two-col settings-view" aria-label="Settings">
      {inMachApk && (
        <div className="settings-apk-topbar">
          <button
            type="button"
            className={`settings-apk-bell ${pushLiveInApk ? 'is-live' : ''}`}
            aria-label={
              pushLiveInApk
                ? 'Push notifications subscribed and active'
                : 'Enable Android push notifications'
            }
            onClick={() => {
              buzz('detent');
              if (pushPermission === 'denied') {
                void openSystemNotificationSettings();
              } else if (!pushLiveInApk) {
                void enablePushNotifications().then((p) => {
                  buzz(p === 'granted' ? 'toggleOn' : 'detent');
                });
              } else {
                void handleTestNotify();
              }
            }}
          >
            <span className="settings-apk-bell-icon" aria-hidden="true">
              <Icon name={pushLiveInApk ? 'notifications_active' : 'notifications_off'} size={18} />
            </span>
            <span className="settings-apk-bell-label">
              {pushLiveInApk ? 'Push subscribed' : 'Enable push'}
            </span>
          </button>
        </div>
      )}

      <nav className="oa-breadcrumbs" aria-label="Settings sections">
        {([
          { id: 'all', label: 'All' },
          { id: 'account', label: 'Account' },
          { id: 'device', label: 'Device' },
          { id: 'agent', label: 'Agent' },
          { id: 'plan', label: plan?.enforcementEnabled ? (updateAvailable ? 'Plan & Update ●' : 'Plan & App') : (updateAvailable ? 'App ●' : 'App') },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            className={`oa-crumb ${settingsCrumb === item.id ? 'is-on' : ''}`}
            aria-current={settingsCrumb === item.id ? 'page' : undefined}
            onClick={() => {
              buzz('detent');
              setSettingsCrumb(item.id);
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {settingsCrumb !== 'all' && (
        <div className="oa-crumb-trail">
          <button type="button" className="oa-crumb-back" onClick={() => { buzz('detent'); setSettingsCrumb('all'); }}>
            <Icon name="arrow_back" size={18} />
            <span>Settings</span>
          </button>
          <span className="oa-crumb-sep" aria-hidden="true">/</span>
          <b>
            {settingsCrumb === 'account' ? 'Account & Google'
              : settingsCrumb === 'device' ? 'Device & Auto-Send'
              : settingsCrumb === 'agent' ? 'AI Agent & Limits'
              : plan?.enforcementEnabled ? 'Plan & Updates' : 'App & Appearance'}
          </b>
        </div>
      )}
      {(settingsCrumb === 'all' || settingsCrumb === 'plan') && (
        <div className="oa-col oa-col-full-on-filter">
          <div className="oa-card">
            <div className="oa-card-head-row">
              <h2>Connectors</h2>
            </div>
            <p>Manage Gmail, WhatsApp, WhatsApp Business, and Telegram auto-send connectors.</p>
            <button
              type="button"
              className="m3-btn-tonal"
              style={{ marginTop: 10, width: '100%' }}
              onClick={() => {
                buzz('detent');
                navigate('/permissions');
              }}
            >
              <Icon name="tune" size={18} />
              <span>Connectors</span>
            </button>
            <button
              type="button"
              className="m3-btn-tonal"
              style={{ marginTop: 8, width: '100%' }}
              onClick={() => {
                buzz('detent');
                navigate('/portfolio');
              }}
            >
              <Icon name="portfolio" size={17} />
              <span>Mach AAP &amp; Portfolio</span>
            </button>
            <div className="ab-theme-row" role="radiogroup" aria-label="Appearance">
              {(['system', 'light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={theme === t}
                  className={`ab-theme-chip ${theme === t ? 'is-on' : ''}`}
                  onClick={() => {
                    buzz('detent');
                    setTheme(t);
                  }}
                >
                  {t === 'system' ? 'System' : t === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
          </div>
          <div className="oa-card flat-card">
            <div className="oa-card-head-row">
              <h2>Mach AAP</h2>
              <span className="pf-meta-inline">
                {portfolio?.machAapConfigured ? 'Connected' : 'Not set'}
              </span>
            </div>
            <p>
              {portfolio?.machAapConfigured
                ? `Hosting connected to ${portfolio.machAapProjectSlug}. If no portfolio URL is set, your AI can convert a Framer template via framer-2-html or build from Dribbble/Behance and host it automatically.`
                : 'Connect your Mach AAP so your AI can build and host a portfolio automatically from Framer templates or custom references.'}
            </p>
            <button
              type="button"
              className="m3-btn-tonal"
              style={{ marginTop: 10, width: '100%' }}
              onClick={() => {
                buzz('detent');
                navigate('/portfolio');
              }}
            >
              <Icon name="link" size={16} />
              <span>{portfolio?.machAapConfigured ? 'Manage Mach AAP' : 'Connect Mach AAP'}</span>
            </button>
          </div>
                    {plan?.enforcementEnabled && (
          <div className="oa-card">
            <div className="oa-card-head-row">
              <h2>Plan &amp; usage</h2>
              <span className="m3-tonal-badge">
                {plan?.tier === 'premium' ? 'Premium' : plan?.tier === 'pro' ? 'Pro' : 'Free'}
              </span>
            </div>
            <p>
              {plan?.enforcementEnabled
                ? 'Your account follows your active tier daily outreach allowance.'
                : 'Free tier limits are wired on the server and currently inactive so you can use Abbadon freely.'}
            </p>
            <div className="plan-meter-grid">
              <div className="plan-meter">
                <small>Emails today</small>
                <b>{plan?.usage?.dailyEmails ?? 0} / {plan?.limits?.dailyEmails ?? 10}</b>
              </div>
              <div className="plan-meter">
                <small>WhatsApp today</small>
                <b>{plan?.usage?.dailyWhatsapp ?? 0} / {plan?.limits?.dailyWhatsapp ?? 5}</b>
              </div>
              <div className="plan-meter">
                <small>DMs today</small>
                <b>{plan?.usage?.dailyDms ?? 0} / {plan?.limits?.dailyDms ?? 5}</b>
              </div>
            </div>
            <button
              type="button"
              className="m3-btn-tonal"
              style={{ marginTop: 12, width: '100%' }}
              onClick={() => {
                buzz('detent');
                openPaywall({ featureLabel: 'Abbadon Pro' });
              }}
            >
              <Icon name="workspace_premium" size={18} />
              <span>View Pro & Premium plans (₦)</span>
            </button>
          </div>
          )}
          <div className="oa-card">
            <div className="oa-card-head-row">
              <h2>App &amp; updates</h2>
              <span className="m3-tonal-badge">
                v{installedVersion.versionName} (#{installedVersion.versionCode})
              </span>
            </div>
            <p>
              {updateAvailable && latestRelease
                ? `Version ${latestRelease.versionName} is ready to install from your Abbadon install page.`
                : 'Check for newer APK builds and native bridge improvements.'}
            </p>
            {updateMsg && <small style={{ display: 'block', marginBottom: 10, opacity: 0.78 }}>{updateMsg}</small>}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {updateAvailable && (
                <button
                  type="button"
                  className="m3-btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    buzz('toggleOn');
                    openUpdatePrompt();
                  }}
                >
                  <Icon name="download" size={18} />
                  <span>Update to v{latestRelease?.versionName}</span>
                </button>
              )}
              <button
                type="button"
                className="m3-btn-tonal"
                style={{ flex: 1 }}
                disabled={checkingUpdate}
                onClick={() => void handleCheckUpdate()}
              >
                <Icon name="refresh" size={18} />
                <span>{checkingUpdate ? 'Checking…' : 'Check for updates'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="oa-col" style={{ display: settingsCrumb === 'plan' ? 'none' : undefined }}>
        <div className="oa-card" style={{ display: settingsCrumb === 'all' || settingsCrumb === 'account' ? undefined : 'none' }}>
          <div className="settings-profile-row">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="settings-avatar-img"
              />
            ) : (
              <span className="settings-avatar-fallback tc tactile-bg-violet">
                {avatarInitial}
              </span>
            )}
            <div className="settings-profile-meta">
              <b>{user?.displayName || 'Your account'}</b>
              <small>{user?.email || 'Signed in'}</small>
            </div>
            <button
              type="button"
              className="settings-signout-btn"
              disabled={signingOut}
              onClick={handleSignOut}
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
          {settingsError && (
            <p className="auth-error" style={{ marginTop: 10 }} role="alert">
              {settingsError}
            </p>
          )}
          {!settingsError && settingsSaving && (
            <p className="settings-sync-note">Syncing changes…</p>
          )}
        </div>

        {/* Dream Hire & AI-Generated Tag Carousel */}
        <div className="oa-card">
          <h2 className="tactile-color-violet">Dream hire tags</h2>
          <p>
            Your agent checks these tags automatically. If none exist yet, it generates an extensive list on its next guide run.
          </p>

          {dreamHireData.tags.length > 0 ? (
            <div className="tag-carousel" role="list" aria-label="Dream hire tags">
              {dreamHireData.tags.map((tag) => (
                <span key={tag} role="listitem" className="dh-tag-chip">
                  <span>{tag}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={() => void handleRemoveTag(tag)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="oa-empty-card" style={{ marginTop: 8 }}>
              No tags generated yet — save your description below or let your agent fill them automatically.
            </p>
          )}

          <div className="dh-add-row">
            <input
              type="text"
              value={newTagDraft}
              onChange={(e) => setNewTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleAddTag();
                }
              }}
              placeholder="Add tag (e.g. Shopify expert)"
            />
            <button type="button" className="settings-signout-btn" onClick={() => void handleAddTag()}>
              Add
            </button>
          </div>

          <label className="field">
            Dream hire description
            <textarea
              className="oa-textarea"
              rows={2}
              value={dreamHireDraft}
              onChange={(e) => setDreamHireDraft(e.target.value)}
              placeholder="Describe the ideal client, brand, or role"
            />
          </label>
          <button
            type="button"
            className="cta tc tactile-bg-violet"
            onClick={handleSaveDreamHire}
          >
            <span>{dreamHireBtnLabel}</span>
          </button>
        </div>

        <div className="oa-card">
          <h2 className="tactile-color-violet">Your agent guide</h2>
          <p>Point your autonomous AI agent at this link so it loads your skill guide, dream-hire tags, rules, history, and tools.</p>
          <div className="guide-copy-box">
            <code>{guideUrl || 'Sign in to generate your guide link'}</code>
            <button
              type="button"
              className="copy-icon-btn"
              aria-label={guideCopied ? 'Guide URL copied' : 'Copy guide URL'}
              onClick={handleCopyGuide}
            >
              <Icon name={guideCopied ? 'check' : 'content_copy'} size={18} />
            </button>
          </div>

          <label className="field">
            Custom Worker address (optional)
            <input
              type="url"
              value={agentDraft}
              onChange={(e) => setAgentDraft(e.target.value)}
              placeholder="https://outreach-agent-api.levity-build.workers.dev"
            />
          </label>
          <div className="settings-btn-row">
            <button
              type="button"
              className="cta tc tactile-bg-violet"
              onClick={handleSaveAgent}
            >
              <span>{agentBtnLabel}</span>
            </button>
            <button
              type="button"
              className="settings-secondary-btn"
              onClick={handleTestNotify}
            >
              {notifyBtnLabel}
            </button>
          </div>
        </div>

        <div className="oa-card">
          <h2 className="tactile-color-coral">Instructions &amp; rules</h2>
          <label className="field">
            Non-negotiables (one per line)
            <textarea
              className="oa-textarea"
              rows={3}
              value={nonNegDraft}
              onChange={(e) => setNonNegDraft(e.target.value)}
              placeholder="Only remote roles&#10;No unpaid internships"
            />
          </label>
          <label className="field">
            General preferences (one per line)
            <textarea
              className="oa-textarea"
              rows={2}
              value={prefsDraft}
              onChange={(e) => setPrefsDraft(e.target.value)}
              placeholder="Early-stage startups&#10;Async teams"
            />
          </label>
          <label className="field">
            Extra instructions
            <textarea
              className="oa-textarea"
              rows={2}
              value={explicitDraft}
              onChange={(e) => setExplicitDraft(e.target.value)}
              placeholder="How your agent should evaluate roles and introduce you"
            />
          </label>
          <label className="field">
            Search keywords (comma-separated)
            <input
              type="text"
              value={keywordsDraft}
              onChange={(e) => setKeywordsDraft(e.target.value)}
              placeholder="Shopify, React, AI automation"
            />
          </label>
          <div className="settings-split-fields">
            <label className="field" style={{ flex: 1 }}>
              Locations
              <input
                type="text"
                value={locationsDraft}
                onChange={(e) => setLocationsDraft(e.target.value)}
                placeholder="Remote, US"
              />
            </label>
            <label className="field" style={{ width: 96 }}>
              Days fresh
              <input
                type="number"
                min={1}
                max={90}
                value={recencyDraft}
                onChange={(e) => setRecencyDraft(e.target.value)}
              />
            </label>
          </div>
          <button
            type="button"
            className="cta tc tactile-bg-coral"
            onClick={handleSaveRules}
          >
            <span>{rulesBtnLabel}</span>
          </button>
        </div>

        <div className="oa-card">
          <h2 className="tactile-color-blue">Google account</h2>
          <label className="field">
            <span className="field-label-row">
              <span>Gmail address</span>
              {Boolean(settings.gmail) && (
                <span className="field-saved-cue">Saved</span>
              )}
            </span>
            <input
              type="email"
              autoComplete="email"
              className={gmailDraft.trim() ? 'is-configured' : ''}
              value={gmailDraft}
              onChange={(e) => setGmailDraft(e.target.value)}
              placeholder={settings.gmail || user?.email || 'you@gmail.com'}
            />
          </label>
          <label className="field">
            <span className="field-label-row">
              <span>Google app password</span>
              {settings.hasAppPassword ? (
                <span className="field-saved-cue is-green">
                  Saved · •••• {settings.appPasswordHint || '••••'}
                </span>
              ) : settings.needsAppPasswordReentry ? (
                <span className="field-saved-cue is-warn">
                  Re-enter once · •••• {settings.appPasswordHint || '••••'}
                </span>
              ) : null}
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className={(settings.hasAppPassword || settings.needsAppPasswordReentry) && !password ? 'is-saved-secret' : ''}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                settings.hasAppPassword
                  ? `Saved · •••• •••• •••• ${settings.appPasswordHint || '••••'}`
                  : settings.needsAppPasswordReentry
                  ? `Re-enter once · •••• •••• •••• ${settings.appPasswordHint || '••••'}`
                  : '16-character app password'
              }
            />
          </label>
          <div className="note">
            <Icon name={settings.hasAppPassword ? 'verified_user' : settings.needsAppPasswordReentry ? 'key' : 'lock'} size={18} />
            <span>
              {settings.hasAppPassword ? (
                <>
                  <strong>App password active</strong> for Gmail SMTP sending — enter a new one only to replace it.
                </>
              ) : settings.needsAppPasswordReentry ? (
                <>
                  <strong>One-time re-save needed</strong> — enter your 16-character Google app password once and tap Save account to activate direct Gmail sending.
                </>
              ) : (
                'Encrypted on save for direct Gmail SMTP sending.'
              )}
            </span>
          </div>
          <label className="field" style={{ fontWeight: 400 }}>
            <button
              type="button"
              onClick={() => {
                setShowPassword((prev) => !prev);
                buzz('detent');
              }}
            >
              {showPassword ? 'Hide password' : 'Show password'}
            </button>
          </label>
          <button
            type="button"
            className="cta tc tactile-bg-violet"
            onClick={handleSaveAccount}
          >
            <span>{accountBtnLabel}</span>
          </button>
        </div>
      </div>

      <div className="oa-col">
        {inMachApk && (
          <div className="oa-card" style={{ display: settingsCrumb === 'all' || settingsCrumb === 'device' ? undefined : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <h2 className="tactile-color-green" style={{ margin: 0 }}>Device Auto-Send</h2>
              <button
                type="button"
                className="settings-signout-btn"
                disabled={scanningApps}
                onClick={() => void handleRescanApps()}
              >
                {scanningApps ? 'Scanning…' : 'Rescan apps'}
              </button>
            </div>
            <p>
              Toggle installed apps between Auto-send and Draft only. When enabled, AI commands wake your phone (even if lying down with screen off), open your chosen app directly, auto-tap Send via Accessibility, and return right back to Abbadon.
            </p>

            {!accessibilityReady ? (
              <button
                type="button"
                className="notif-enable-btn"
                style={{ marginBottom: 10 }}
                onClick={() => {
                  buzz('detent');
                  void openDeviceAccessibilitySettings();
                }}
              >
                <Icon name="accessibility_new" size={18} />
                <span>Enable Android Accessibility (Auto-Tap Send)</span>
              </button>
            ) : (
              <div
                className="oa-alert-banner"
                style={{ marginBottom: 10, background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.28)' }}
              >
                <Icon name="verified_user" size={18} className="tactile-color-green" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>Accessibility active</b>
                  <small>Auto-taps Send on your chosen WhatsApp app and returns to Abbadon</small>
                </div>
              </div>
            )}

            {!listenerReady ? (
              <button
                type="button"
                className="notif-enable-btn"
                style={{ marginBottom: 14 }}
                onClick={() => {
                  buzz('detent');
                  void openDeviceListenerSettings();
                }}
              >
                <Icon name="notifications_active" size={18} />
                <span>Allow Notification Access (Zero-Open Silent Replies)</span>
              </button>
            ) : (
              <div
                className="oa-alert-banner"
                style={{ marginBottom: 14, background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.28)' }}
              >
                <Icon name="mark_chat_read" size={18} className="tactile-color-green" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>Notification Reply active</b>
                  <small>Active notification threads reply invisibly without opening WhatsApp</small>
                </div>
              </div>
            )}
            {!overlayReady ? (
              <button
                type="button"
                className="notif-enable-btn"
                style={{ marginBottom: 14 }}
                onClick={() => {
                  buzz('detent');
                  void requestOverlayAccess();
                }}
              >
                <Icon name="layers" size={18} />
                <span>Allow Display Over Other Apps (Send While Closed)</span>
              </button>
            ) : (
              <div
                className="oa-alert-banner"
                style={{ marginBottom: 14, background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.28)' }}
              >
                <Icon name="verified_user" size={18} className="tactile-color-green" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>Display Over Other Apps active</b>
                  <small>Dispatches outreach automatically even when Abbadon is minimized</small>
                </div>
              </div>
            )}
            {!batteryUnrestricted ? (
              <button
                type="button"
                className="notif-enable-btn"
                style={{ marginBottom: 14 }}
                onClick={() => {
                  buzz('detent');
                  void requestBatteryExemption();
                }}
              >
                <Icon name="battery_saver" size={18} />
                <span>Set Battery to Unrestricted (Reliable Background Dispatch)</span>
              </button>
            ) : (
              <div
                className="oa-alert-banner"
                style={{ marginBottom: 14, background: 'rgba(16, 185, 129, 0.12)', borderColor: 'rgba(16, 185, 129, 0.28)' }}
              >
                <Icon name="battery_charging_full" size={18} className="tactile-color-green" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b>Unrestricted Battery active</b>
                  <small>Android will not freeze background outreach workers</small>
                </div>
              </div>
            )}
            <div
              className="oa-card"
              style={{
                marginTop: 6,
                marginBottom: 16,
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 12,
                padding: '14px 16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <Icon name="screen_lock_portrait" size={22} className="tactile-color-blue" />
                <div style={{ flex: 1 }}>
                  <b style={{ fontSize: '0.94rem', display: 'block' }}>Screen-Off & Lockscreen Outreach</b>
                  <small style={{ opacity: 0.75 }}>How queued auto-sends dispatch without interrupting you</small>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.82rem', lineHeight: 1.45, opacity: 0.9 }}>
                <div style={{ padding: '8px 10px', borderRadius: 8, background: 'rgba(0,0,0,0.2)' }}>
                  <b style={{ display: 'block', color: 'var(--oa-primary-text, #fff)', marginBottom: 2 }}>
                    ① Screen-Off Immediate Send (Swipe / Smart Lock)
                  </b>
                  <span>
                    When your device uses Swipe/None lock or Extend Unlock (Smart Lock), Abbadon wakes the screen, auto-taps Send via local WhatsApp/apps, and returns to sleep cleanly.
                  </span>
                </div>
                <div style={{ padding: '8px 10px', borderRadius: 8, background: 'rgba(0,0,0,0.2)' }}>
                  <b style={{ display: 'block', color: 'var(--oa-primary-text, #fff)', marginBottom: 2 }}>
                    ② Instant Auto-Send on Unlock (PIN / Fingerprint)
                  </b>
                  <span>
                    When secured by a PIN, pattern, or fingerprint, Android blocks window touches for security. Abbadon latches onto the background service, holds queued outreach in memory, and triggers sending the moment you unlock your phone—no need to open Abbadon!
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, opacity: 0.8, fontSize: '0.78rem' }}>
                  <Icon name={deviceLocked ? 'lock' : 'lock_open'} size={16} />
                  <span>
                    {deviceLocked
                      ? 'Keyguard currently locked: Queued items will dispatch the instant you unlock'
                      : 'Keyguard unlocked: Outreach will dispatch immediately'}
                  </span>
                </div>
              </div>
            </div>

            {(hasWaPersonal || hasWaBusiness) && (
              <div style={{ marginBottom: 14 }}>
                <small style={{ display: 'block', marginBottom: 6, opacity: 0.78, fontWeight: 600 }}>
                  Default WhatsApp app (skips chooser)
                </small>
                <div className="oa-group stats-window-switch" role="radiogroup" aria-label="Preferred WhatsApp app">
                  <button
                    type="button"
                    role="radio"
                    disabled={!hasWaPersonal}
                    aria-checked={(settings.whatsappAppPreference || 'personal') === 'personal'}
                    className={(settings.whatsappAppPreference || 'personal') === 'personal' ? 'on' : ''}
                    onClick={() => {
                      buzz('toggleOn');
                      void updateSetting('whatsappAppPreference', 'personal');
                    }}
                  >
                    WhatsApp{!hasWaPersonal ? ' (Not installed)' : ''}
                  </button>
                  <button
                    type="button"
                    role="radio"
                    disabled={!hasWaBusiness}
                    aria-checked={settings.whatsappAppPreference === 'business'}
                    className={settings.whatsappAppPreference === 'business' ? 'on' : ''}
                    onClick={() => {
                      buzz('toggleOn');
                      void updateSetting('whatsappAppPreference', 'business');
                    }}
                  >
                    WA Business{!hasWaBusiness ? ' (Not installed)' : ''}
                  </button>
                </div>
              </div>
            )}

            {installedOutreachList.length === 0 ? (
              <p className="oa-empty-card">
                No supported outreach apps detected yet on this device. Install WhatsApp, WhatsApp Business, LinkedIn, Instagram, or X and tap Rescan apps.
              </p>
            ) : (
              <div className="oa-list">
                {installedOutreachList.map((app) => {
                  const enabled = isChannelAutoOn(app.id);
                  return (
                    <label className="tog" key={app.id}>
                      <span>
                        <b>{app.name}</b>
                        <small>
                          {enabled
                            ? 'Auto-send ON · sends Cloud drafts automatically'
                            : 'Draft only · saves draft for manual review'}
                        </small>
                      </span>
                      <input
                        type="checkbox"
                        role="switch"
                        checked={enabled}
                        onChange={(e) => {
                          const next = e.target.checked;
                          buzz(next ? 'toggleOn' : 'detent');
                          void updateLocalAutoSendChannel(app.id, next);
                        }}
                      />
                    </label>
                  );
                })}
                <label className="tog">
                  <span>
                    <b>Return to Abbadon after send</b>
                    <small>Bring Abbadon back automatically after assisted cold send finishes</small>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={settings.autoSendReturnAfter !== false}
                    onChange={(e) => {
                      const next = e.target.checked;
                      buzz(next ? 'toggleOn' : 'detent');
                      void updateSetting('autoSendReturnAfter', next);
                    }}
                  />
                </label>
              </div>
            )}

          </div>
        )}
        <div className="oa-card" style={{ display: settingsCrumb === 'all' || settingsCrumb === 'device' ? undefined : 'none' }}>
          <h2>Permissions</h2>
          <div className="oa-list">
            <label className="tog">
              <span>
                <b>Send email</b>
                <small>Uses your saved Gmail via secure API</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.sendEmail}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('sendEmail', next);
                }}
              />
            </label>
            <label className="tog">
              <span>
                <b>Log WhatsApp contacts</b>
                <small>Save small-business leads with dedupe</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.logWhatsapp}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('logWhatsapp', next);
                }}
              />
            </label>
            <label className="tog">
              <span>
                <b>Log manual outreach</b>
                <small>X, Facebook, Instagram &amp; LinkedIn posts</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.logManualOutreach}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('logManualOutreach', next);
                }}
              />
            </label>
            <label className="tog">
              <span>
                <b>Send notifications</b>
                <small>
                  {pushPermission === 'granted'
                    ? 'Push alerts active for replies & duplicates'
                    : pushPermission === 'denied'
                    ? 'Notifications blocked in browser or device settings'
                    : 'Tap to allow push alerts for replies & duplicates'}
                </small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.sendNotifications}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  if (next) void enablePushNotifications();
                  void updateSetting('sendNotifications', next);
                }}
              />
            </label>
            {settings.sendNotifications && pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
              <button
                type="button"
                className="notif-enable-btn"
                onClick={() => {
                  buzz('detent');
                  if (pushPermission === 'denied' && isMachApkRuntime()) {
                    void openSystemNotificationSettings();
                  } else {
                    void enablePushNotifications().then((p) => {
                      buzz(p === 'granted' ? 'toggleOn' : 'detent');
                    });
                  }
                }}
              >
                <Icon name="notifications_active" size={18} />
                <span>
                  {pushPermission === 'denied'
                    ? isMachApkRuntime()
                      ? 'Open Android notification settings'
                      : 'Allow notifications in browser site settings'
                    : 'Enable push notifications'}
                </span>
              </button>
            )}
            <label className="tog">
              <span>
                <b>Ask before sending</b>
                <small>You approve each message</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.askBefore}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('askBefore', next);
                }}
              />
            </label>
          </div>
        </div>

        <div className="oa-card" style={{ display: settingsCrumb === 'all' || settingsCrumb === 'agent' ? undefined : 'none' }}>
          <h2>Limits</h2>
          <div className="oa-list">
            <label className="tog">
              <span>
                <b>Enforce limits</b>
                <small>Hard stop when on; soft warning when off</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.enforceLimits}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('enforceLimits', next);
                }}
              />
            </label>
            <label className={`tog ${!settings.enforceLimits ? 'is-disabled' : ''}`}>
              <span>
                <b>Save drafts after limit</b>
                <small>Keep the rest for review</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                disabled={!settings.enforceLimits}
                checked={settings.saveDrafts}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('saveDrafts', next);
                }}
              />
            </label>
          </div>

          <h2 style={{ marginTop: 18 }}>Daily send limit</h2>
          <p>
            <b style={{ fontVariantNumeric: 'tabular-nums' }}>{settings.dailyLimit}</b> emails a day
          </p>
          <TactileRange
            id="lc"
            min={10}
            max={100}
            step={5}
            value={settings.dailyLimit}
            color="#7c3aed"
            ariaLabel="Daily send limit"
            onChange={(val) => void updateSetting('dailyLimit', val, { debounce: true })}
          />

          <h2 style={{ marginTop: 18 }}>Follow-up wait</h2>
          <p>
            <b style={{ fontVariantNumeric: 'tabular-nums' }}>{settings.followupWait}</b> days before a follow-up
          </p>
          <TactileRange
            id="fw"
            min={1}
            max={14}
            step={1}
            value={settings.followupWait}
            color="#ea580c"
            ariaLabel="Follow-up wait"
            onChange={(val) => void updateSetting('followupWait', val, { debounce: true })}
          />
        </div>

        <div className="oa-card" style={{ display: settingsCrumb === 'all' || settingsCrumb === 'agent' ? undefined : 'none' }}>
          <h2>Recent agent activity</h2>
          {logs.length === 0 ? (
            <p className="oa-empty-card">No endpoint activity logged yet.</p>
          ) : (
            <div className="oa-log-list">
              {logs.slice(0, 8).map((entry) => (
                <div key={entry.id} className="oa-log-item">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b>{entry.operation}</b>
                    <small>{entry.endpoint}</small>
                  </div>
                  <span className="oa-log-time">{formatLogTime(entry.timestamp)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="settings-legal-links">
          <Link to="/terms">Terms of Usage</Link>
          <span>·</span>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </div>
    </section>
  );
}
