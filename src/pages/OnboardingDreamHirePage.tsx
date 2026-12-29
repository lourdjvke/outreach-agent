import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { buzz, prefersReducedMotion } from '../utils/geometry';

export function OnboardingDreamHirePage() {
  const navigate = useNavigate();
  const { dreamHire, setDreamHire } = useOutreach();

  const [exiting, setExiting] = useState(false);
  const fieldRef = useRef<HTMLDivElement | null>(null);

  const handleNext = () => {
    const trimmed = dreamHire.trim();
    if (!trimmed) {
      const el = fieldRef.current;
      if (el) {
        el.classList.remove('nope');
        void el.offsetWidth;
        el.classList.add('nope');
      }
      buzz('detent');
      return;
    }
    buzz('swooshUp');
    setExiting(true);
    const delay = prefersReducedMotion() ? 0 : 380;
    window.setTimeout(() => {
      navigate('/onboarding/cv');
    }, delay);
  };

  const hasValue = dreamHire.trim().length > 0;

  return (
    <div className={`step ${exiting ? 'out' : ''}`}>
      <h1>What’s your dream hire?</h1>
      <div>
        <p style={{ color: 'var(--mute)', marginBottom: 14 }}>
          Describe the client, brand, or role you want your agent chasing. It turns this into searchable tags automatically.
        </p>

        <div ref={fieldRef} className="line-field">
          <textarea
            className="line-input"
            rows={3}
            value={dreamHire}
            onChange={(e) => setDreamHire(e.target.value)}
            placeholder="e.g. Fast-growing Shopify stores needing custom apps, CRO, or AI automation"
            aria-label="What is your dream hire?"
          />
          <div className="line-track" aria-hidden="true">
            <div
              className={`line-fill tc ${hasValue ? 'is-violet tactile-bg-violet' : ''}`}
              style={{ width: hasValue ? '100%' : '0%' }}
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="go tc tactile-bg-violet"
        onClick={handleNext}
      >
        <span>Continue</span>
        <span className="ms">arrow_forward</span>
      </button>
    </div>
  );
}
