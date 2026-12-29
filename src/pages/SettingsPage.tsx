import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TactileRange } from '../components/TactileRange';
import { useOutreach } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';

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
  } = useOutreach();

  const [agentDraft, setAgentDraft] = useState(settings.agentUrl);
  const [gmailDraft, setGmailDraft] = useState(settings.gmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [agentBtnLabel, setAgentBtnLabel] = useState('Save agent');
  const [accountBtnLabel, setAccountBtnLabel] = useState('Save account');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setAgentDraft(settings.agentUrl);
  }, [settings.agentUrl]);

  useEffect(() => {
    setGmailDraft(settings.gmail);
  }, [settings.gmail]);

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
          <h2 className="tactile-color-violet">Your agent</h2>
          <p>It runs outside this app. Connect it here.</p>
          <label className="field">
            Agent address
            <input
              type="url"
              value={agentDraft}
              onChange={(e) => setAgentDraft(e.target.value)}
              placeholder="https://your-agent.example"
            />
          </label>
          <button
            type="button"
            className="cta tc tactile-bg-violet"
            onClick={handleSaveAgent}
          >
            <span>{agentBtnLabel}</span>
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
                ? 'App password saved. Enter a new one to replace it.'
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
      </div>
    </section>
  );
}
