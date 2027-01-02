import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { Link, useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { formatAuthError } from '../lib/firebase';
import { MORPH_SHAPES, buzz, polyClip, prefersReducedMotion } from '../utils/geometry';

export function LoginPage() {
  const navigate = useNavigate();
  const { user, authLoading, onboarded, authGateError, clearAuthGateError, signInGoogle, signInEmail } = useOutreach();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const genRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, []);

  useEffect(() => {
    if (!authLoading && user && onboarded) {
      navigate('/', { replace: true });
    }
  }, [authLoading, user, onboarded, navigate]);

  useEffect(() => {
    let rotStep = 0;
    const calm = prefersReducedMotion();

    const morphGen = () => {
      const el = genRef.current;
      if (!el) return;
      const [k, a] = MORPH_SHAPES[rotStep % MORPH_SHAPES.length];
      el.style.clipPath = polyClip(k, a);
      const fromDeg = rotStep * 60;
      const toDeg = ++rotStep * 60;
      if (!calm) {
        el.animate(
          [
            { transform: `rotate(${fromDeg}deg)` },
            { transform: `rotate(${toDeg}deg)` },
          ],
          { duration: 750, fill: 'forwards' }
        );
      }
    };

    const firstTimer = window.setTimeout(morphGen, 400);
    const intervalId = window.setInterval(morphGen, 1100);

    return () => {
      window.clearTimeout(firstTimer);
      window.clearInterval(intervalId);
    };
  }, []);

  const shakeForm = () => {
    const el = formRef.current;
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
    buzz('detent');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Enter both your email and password.');
      shakeForm();
      return;
    }

    setSubmitting(true);
    try {
      clearAuthGateError();
      await signInEmail(cleanEmail, password, { loginOnly: true });
      buzz('successCascade');
    } catch (err) {
      setError(formatAuthError(err));
      shakeForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setGoogleBusy(true);
    try {
      clearAuthGateError();
      await signInGoogle({ loginOnly: true });
      buzz('successCascade');
    } catch (err) {
      setError(formatAuthError(err));
      buzz('detent');
    } finally {
      setGoogleBusy(false);
    }
  };

  const busy = submitting || googleBusy;
  const emailActive = email.trim().length > 0;
  const pwActive = password.length > 0;

  return (
    <div className="ob-page-shell">
      <div className="login-top-bar">
        <Link
          to="/onboarding/goal"
          className="login-back-icon"
          aria-label="Back"
          onClick={() => buzz('detent')}
        >
          <Icon name="arrow_back" size={18} />
        </Link>
      </div>

      <div className="step auth-step">
        <div className="gen-stage gen-stage-compact">
          <div
            id="gen"
            ref={genRef}
            className="tactile-bg-violet"
            style={{ clipPath: polyClip(4, 0.16) }}
          />
          <img
            src="./assets/tactile/loading-doodle-white.gif"
            alt="Walking figure"
            className="gen-doodle gen-doodle-compact"
          />
        </div>

        <div className="auth-heading">
          <h1>Welcome back</h1>
          <p className="auth-sub">Existing accounts only. New here? Start onboarding first.</p>
        </div>

        <form ref={formRef} className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="line-field">
            <input
              type="email"
              autoComplete="email"
              className="line-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              aria-label="Email address"
              disabled={busy}
            />
            <div className="line-track" aria-hidden="true">
              <div
                className={`line-fill tc ${emailActive ? 'is-violet tactile-bg-violet' : ''}`}
                style={{ width: emailActive ? '100%' : '0%' }}
              />
            </div>
          </div>

          <div className="line-field">
            <div className="auth-pw-row">
              <input
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                className="line-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                disabled={busy}
              />
              <button
                type="button"
                className="auth-eye-btn"
                aria-label={showPw ? 'Hide password' : 'Show password'}
                onClick={() => {
                  setShowPw((prev) => !prev);
                  buzz('detent');
                }}
              >
                <Icon name={showPw ? 'visibility_off' : 'visibility'} size={18} />
              </button>
            </div>
            <div className="line-track" aria-hidden="true">
              <div
                className={`line-fill tc ${pwActive ? 'is-violet tactile-bg-violet' : ''}`}
                style={{ width: pwActive ? '100%' : '0%' }}
              />
            </div>
          </div>

          {(error || authGateError) && (
            <p className="auth-error" role="alert">
              {error || authGateError}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="cta tc tactile-bg-violet auth-submit"
          >
            <span>{submitting ? 'Logging in…' : 'Log in'}</span>
          </button>
        </form>

        <div className="auth-divider" aria-hidden="true">
          <span>or</span>
        </div>

        <button
          type="button"
          disabled={busy}
          className="oa-line auth-google-btn tactile-border-violet"
          onClick={handleGoogle}
        >
          <img
            src="./assets/tactile/google-logo.png"
            alt=""
            className="auth-google-logo"
          />
          <span>{googleBusy ? 'Connecting Google…' : 'Continue with Google'}</span>
        </button>
        <Link
          to="/onboarding/goal"
          className="ob-login-link"
          style={{ marginTop: 14, fontSize: 13.5 }}
          onClick={() => buzz('detent')}
        >
          Need an account? Start onboarding
        </Link>
      </div>
    </div>
  );
}
