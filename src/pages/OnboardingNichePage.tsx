import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { NICHES } from '../types/outreach';
import { buzz, polyClip, prefersReducedMotion } from '../utils/geometry';

export function OnboardingNichePage() {
  const navigate = useNavigate();
  const {
    selectedNiches,
    setSelectedNiches,
    ownNiche,
    setOwnNiche,
    allPicks,
  } = useOutreach();

  const [exiting, setExiting] = useState(false);
  const tagsRef = useRef<HTMLDivElement | null>(null);
  const ownFieldRef = useRef<HTMLDivElement | null>(null);

  const shake = (el: HTMLElement | null) => {
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
    buzz('detent');
  };

  const toggleNiche = (niche: string, el: HTMLButtonElement) => {
    const exists = selectedNiches.includes(niche);
    if (!exists && allPicks().length >= 2) {
      shake(el);
      return;
    }
    setSelectedNiches((prev) =>
      exists ? prev.filter((n) => n !== niche) : [...prev, niche]
    );
    buzz(exists ? 'detent' : 'toggleOn');
  };

  const handleOwnChange = (val: string) => {
    if (selectedNiches.length >= 2) {
      setOwnNiche('');
      shake(ownFieldRef.current);
      return;
    }
    setOwnNiche(val);
  };

  const handleNext = () => {
    if (!allPicks().length) {
      shake(tagsRef.current);
      return;
    }
    buzz('swooshUp');
    setExiting(true);
    const delay = prefersReducedMotion() ? 0 : 380;
    window.setTimeout(() => {
      navigate('/onboarding/dream-hire');
    }, delay);
  };

  const hasTypedNiche = ownNiche.trim().length > 0;

  return (
    <div className={`step ${exiting ? 'out' : ''}`}>
      <h1>What niche are you in?</h1>
      <div>
        <p style={{ color: 'var(--mute)' }}>Pick up to two.</p>
        <div id="tags" ref={tagsRef}>
          {NICHES.map((niche) => {
            const active = selectedNiches.includes(niche);
            return (
              <button
                key={niche}
                type="button"
                className={`tag ${active ? 'on' : ''}`}
                aria-pressed={active}
                onClick={(e) => toggleNiche(niche, e.currentTarget)}
              >
                <i
                  className={`mark ${active ? 'tactile-bg-violet' : ''}`}
                  style={active ? { clipPath: polyClip(4, 0.22) } : undefined}
                />
                {niche}
              </button>
            );
          })}
        </div>

        <div ref={ownFieldRef} className="line-field">
          <input
            className="line-input"
            value={ownNiche}
            onChange={(e) => handleOwnChange(e.target.value)}
            placeholder="Type your own niche"
            aria-label="Your own niche"
          />
          <div className="line-track" aria-hidden="true">
            <div
              className={`line-fill tc ${
                hasTypedNiche ? 'is-violet tactile-bg-violet' : ''
              }`}
              style={{ width: hasTypedNiche ? '100%' : '0%' }}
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
