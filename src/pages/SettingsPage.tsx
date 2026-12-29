import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TactileRange } from '../components/TactileRange';
import { useOutreach } from '../context/OutreachContext';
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
    saveAgentUrl,
    saveAccount,
    instructions,
    searchConfig,
    saveInstructions,
    saveSearchConfig,
    logs,
  } = useOutreach();

  const [agentDraft, setAgentDraft] = useState(settings.agentUrl);
  const [gmailDraft, setGmailDraft] = useState(settings.gmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [explicitDraft, setExplicitDraft] = useState(instructions.explicitInstructions || '');
  const [nonNegDraft, setNonNegDraft] = useState(
    (instructions.nonNegotiables || []).join('\n')
  );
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
      navigate('/onboarding/generating', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const avatarInitial =
    user?.displayName?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    'U';

  return (
    <section className="oa-view is-two-col" aria-label="Settings">
      <div className="oa-col">
        <div className="oa-card">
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

        <div className="oa-card">
          <h2 className="tactile-color-violet">Your agent guide</h2>
          <p>Point your autonomous AI agent at this link so it loads your profile, rules, history, and tools.</p>
          <div className="guide-copy-box">
            <code>{guideUrl || 'Sign in to generate your guide link'}</code>
            <button
              type="button"
              className="copy-icon-btn"
              aria-label={guideCopied ? 'Guide URL copied' : 'Copy guide URL'}
              onClick={handleCopyGuide}
            >
              <span className="ms">{guideCopied ? 'check' : 'content_copy'}</span>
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
          <h2 className="tactile-color-coral">Instructions & rules</h2>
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
            Gmail address
            <input
              type="email"
              autoComplete="off"
              value={gmailDraft}
              onChange={(e) => setGmailDraft(e.target.value)}
              placeholder="you@gmail.com"
            />
          </label>
          <label className="field">
            Google app password
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                settings.hasAppPassword
                  ? `Saved ending in ${settings.appPasswordHint || '••••'}`
                  : '16-character app password'
              }
            />
          </label>
          <div className="note">
            <span className="ms">lock</span>
            <span>
              {settings.hasAppPassword
                ? 'Hint saved only. Live SMTP sends require an email bridge configured on the Worker.'
                : 'We never store your raw password in plaintext.'}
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
        <div className="oa-card">
          <h2>Permissions</h2>
          <div className="oa-list">
            <label className="tog">
              <span>
                <b>Send email</b>
                <small>From your Gmail</small>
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
                <b>Send DMs</b>
                <small>Outbound messages</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.sendDms}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('sendDms', next);
                }}
              />
            </label>
            <label className="tog">
              <span>
                <b>Apply to jobs</b>
                <small>Using your CV</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={settings.applyJobs}
                onChange={(e) => {
                  const next = e.target.checked;
                  buzz(next ? 'toggleOn' : 'detent');
                  void updateSetting('applyJobs', next);
                }}
              />
            </label>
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

        <div className="oa-card">
          <h2>Limits</h2>
          <div className="oa-list">
            <label className="tog">
              <span>
                <b>Enforce limits</b>
                <small>Stop at the daily limit</small>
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
            disabled={!settings.enforceLimits}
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

        <div className="oa-card">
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
      </div>
    </section>
  );
}
