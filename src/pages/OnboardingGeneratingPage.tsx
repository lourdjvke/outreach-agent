import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { formatAuthError } from '../lib/firebase';
import { MORPH_SHAPES, buzz, polyClip, prefersReducedMotion } from '../utils/geometry';

type AuthMode = 'signup' | 'signin';

export function OnboardingGeneratingPage() {
  const navigate = useNavigate();
  const { user, authLoading, onboarded, canFinishOnboarding, acceptedLegal, setAcceptedLegal, signInGoogle, signInEmail, signUpEmail } = useOutreach();

  const [mode, setMode] = useState<AuthMode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const genRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const legalRef = useRef<HTMLDivElement | null>(null);

  // If already signed in and hydrated, go straight to Today
  useEffect(() => {
    if (user && onboarded) {
      navigate('/', { replace: true });
    }
  }, [user, onboarded, navigate]);

  if (!authLoading && !(user && onboarded) && !canFinishOnboarding) {
    return <Navigate to="/onboarding/goal" replace />;
  }

  // Morphing violet backdrop shape behind the centered inverted walking doodle GIF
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

    const firstTimer = window.setTimeout(morphGen, 500);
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

  const shakeLegal = () => {
    const el = legalRef.current;
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
    buzz('detent');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!acceptedLegal) {
      setError('Accept the Terms of Usage & Privacy Policy to continue.');
      shakeLegal();
      return;
    }
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Enter both your email and password.');
      shakeForm();
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signUpEmail(cleanEmail, password);
      } else {
        await signInEmail(cleanEmail, password);
      }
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
    if (!acceptedLegal) {
      setError('Accept the Terms of Usage & Privacy Policy to continue.');
      shakeLegal();
      return;
    }
    setGoogleBusy(true);
    try {
      await signInGoogle();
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
        <h1>…one last thing</h1>
        <p className="auth-sub">Save your plan and keep your settings in sync.</p>
      </div>

      <div className="oa-group auth-mode-group" role="tablist" aria-label="Account mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          className={mode === 'signup' ? 'on' : ''}
          onClick={() => {
            setMode('signup');
            setError(null);
            buzz('toggleOn');
          }}
        >
          Create account
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signin'}
          className={mode === 'signin' ? 'on' : ''}
          onClick={() => {
            setMode('signin');
            setError(null);
            buzz('toggleOn');
          }}
        >
          Sign in
        </button>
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
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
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

        <div ref={legalRef} className="legal-consent-row">
          <button
            type="button"
            role="checkbox"
            aria-checked={acceptedLegal}
            aria-label="Agree to Terms of Usage and Privacy Policy"
            className={`mark-hit ${acceptedLegal ? 'on' : ''}`}
            onClick={() => {
              const next = !acceptedLegal;
              setAcceptedLegal(next);
              if (next) setError(null);
              buzz(next ? 'toggleOn' : 'detent');
            }}
          >
            <i
              className={`mark ${acceptedLegal ? 'tactile-bg-green' : ''}`}
              style={acceptedLegal ? { clipPath: polyClip(4, 0.22) } : undefined}
            />
          </button>
          <span className="legal-consent-text">
            I agree to the{' '}
            <Link to="/terms">Terms of Usage</Link> and{' '}
            <Link to="/privacy">Privacy Policy</Link> (including email reply tracking).
          </span>
        </div>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="cta tc tactile-bg-violet auth-submit"
        >
          <span>
            {submitting
              ? mode === 'signup'
                ? 'Creating account…'
                : 'Signing in…'
              : mode === 'signup'
              ? 'Continue with email'
              : 'Sign in with email'}
          </span>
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
    </div>
  );
}
