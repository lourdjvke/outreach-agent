import { useState } from 'react';
import { TactileRange } from '../components/TactileRange';
import { useOutreach } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';

export function SettingsPage() {
  const {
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
  } = useOutreach();

  const [agentBtnLabel, setAgentBtnLabel] = useState('Connect agent');
  const [accountBtnLabel, setAccountBtnLabel] = useState('Save account');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const toggleSwitch = (
    setter: React.Dispatch<React.SetStateAction<boolean>>,
    next: boolean
  ) => {
    setter(next);
    buzz(next ? 'toggleOn' : 'detent');
  };

  return (
    <section className="oa-view is-two-col" aria-label="Settings">
      <div className="oa-col">
        <div className="oa-card">
          <h2 className="tactile-color-violet">Your agent</h2>
          <p>It runs outside this app. Connect it here.</p>
          <label className="field">
            Agent address
            <input
              type="url"
              value={agentUrl}
              onChange={(e) => setAgentUrl(e.target.value)}
              placeholder="https://your-agent.example"
            />
          </label>
          <button
            type="button"
            className="cta tc tactile-bg-violet"
            onClick={() => {
              setAgentBtnLabel('Demo only. No agent connected');
              buzz('detent');
            }}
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
              value={gmail}
              onChange={(e) => setGmail(e.target.value)}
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
              placeholder="16-character app password"
            />
          </label>
          <div className="note">
            <span className="ms">lock</span>
            <span>We will never share this and it is encrypted during saving.</span>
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
            onClick={() => {
              setAccountBtnLabel('Demo only. Nothing was saved');
              setPassword('');
              buzz('detent');
            }}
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
                checked={sendEmail}
                onChange={(e) => toggleSwitch(setSendEmail, e.target.checked)}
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
                checked={sendDms}
                onChange={(e) => toggleSwitch(setSendDms, e.target.checked)}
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
                checked={applyJobs}
                onChange={(e) => toggleSwitch(setApplyJobs, e.target.checked)}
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
                checked={askBefore}
                onChange={(e) => toggleSwitch(setAskBefore, e.target.checked)}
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
                checked={enforceLimits}
                onChange={(e) => toggleSwitch(setEnforceLimits, e.target.checked)}
              />
            </label>
            <label className={`tog ${!enforceLimits ? 'is-disabled' : ''}`}>
              <span>
                <b>Save drafts after limit</b>
                <small>Keep the rest for review</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                disabled={!enforceLimits}
                checked={saveDrafts}
                onChange={(e) => toggleSwitch(setSaveDrafts, e.target.checked)}
              />
            </label>
          </div>

          <h2 style={{ marginTop: 18 }}>Daily send limit</h2>
          <p>
            <b style={{ fontVariantNumeric: 'tabular-nums' }}>{dailyLimit}</b> emails a day
          </p>
          <TactileRange
            id="lc"
            min={10}
            max={100}
            step={5}
            value={dailyLimit}
            disabled={!enforceLimits}
            color="#7c3aed"
            ariaLabel="Daily send limit"
            onChange={setDailyLimit}
          />

          <h2 style={{ marginTop: 18 }}>Follow-up wait</h2>
          <p>
            <b style={{ fontVariantNumeric: 'tabular-nums' }}>{followupWait}</b> days before a follow-up
          </p>
          <TactileRange
            id="fw"
            min={1}
            max={14}
            step={1}
            value={followupWait}
            color="#ea580c"
            ariaLabel="Follow-up wait"
            onChange={setFollowupWait}
          />
        </div>
      </div>
    </section>
  );
}
