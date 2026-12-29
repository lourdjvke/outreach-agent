import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { buzz, prefersReducedMotion } from '../utils/geometry';

const QUESTION_FACES: Array<[string, number]> = [
  ['Rubik Wet Paint', 1.0],
  ['Bungee', 0.94],
  ['Monoton', 0.96],
  ['Pacifico', 1.0],
  ['Big Shoulders Display', 1.08],
  ['Fredoka', 1.0],
];

const TARGET_WORDS = 20;

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function OnboardingGoalPage() {
  const navigate = useNavigate();
  const { goal, setGoal } = useOutreach();

  const [settled, setSettled] = useState(() => goal.trim().length > 0);
  const [exiting, setExiting] = useState(false);

  const qRef = useRef<HTMLSpanElement | null>(null);
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const prevCompleteRef = useRef(countWords(goal) >= TARGET_WORDS);

  const words = countWords(goal);
  const progress = Math.min(words / TARGET_WORDS, 1);
  const isComplete = words >= TARGET_WORDS;

  useEffect(() => {
    if (isComplete && !prevCompleteRef.current) {
      buzz('toggleOn');
    }
    prevCompleteRef.current = isComplete;
  }, [isComplete]);

  // Font-switching animation on the inline tactile "?" question mark
  useEffect(() => {
    const qEl = qRef.current;
    if (!qEl) return;
    const calm = prefersReducedMotion();
    let cancelled = false;
    let timerId = 0;
    let idx = 0;

    if (goal.trim().length > 0) {
      qEl.style.fontFamily = '"Fredoka", sans-serif';
      setSettled(true);
      return;
    }

    const swap = () => {
      if (cancelled || !qRef.current) return;
      const [face, scaleFactor] = QUESTION_FACES[calm ? 5 : idx];
      const el = qRef.current;
      el.style.fontFamily = `"${face}", sans-serif`;

      if (!calm) {
        el.animate(
          [
            { transform: `scale(${0.72 * scaleFactor}) rotate(${idx % 2 ? 9 : -9}deg)` },
            { transform: 'scale(1) rotate(0deg)' },
          ],
          {
            duration: 380,
            easing: 'cubic-bezier(.3,1.8,.5,1)',
            fill: 'forwards',
          }
        );
      } else {
        el.style.transform = 'scale(1) rotate(0deg)';
      }

      buzz('detent');

      if (!calm && ++idx < QUESTION_FACES.length) {
        timerId = window.setTimeout(swap, 500);
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) setSettled(true);
        }, 550);
      }
    };

    const start = () => {
      if (!cancelled) swap();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(start);
    } else {
      start();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  const shake = () => {
    const el = fieldRef.current;
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
    buzz('detent');
  };

  const handleNext = () => {
    if (words < TARGET_WORDS) {
      shake();
      return;
    }
    buzz('swooshUp');
    setExiting(true);
    const delay = prefersReducedMotion() ? 0 : 380;
    window.setTimeout(() => {
      navigate('/onboarding/niche');
    }, delay);
  };

  return (
    <div className={`step ${settled ? 'settled' : ''} ${exiting ? 'out' : ''}`}>
      <h1>
        What does success mean for you in{' '}
        <span className="year-ask-lockup">
          <span className="year-word tactile-color-violet">
            2027
            <svg
              className="year-underline-svg"
              viewBox="0 0 180 34"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="handUnderlineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#4b39e8" />
                  <stop offset="52%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <path
                className="year-underline-path"
                d="M 5 21 C 42 11, 114 9, 175 18"
                stroke="url(#handUnderlineGrad)"
                strokeWidth="6.2"
              />
              <path
                className="year-underline-path-echo"
                d="M 24 27 C 66 20, 122 18, 158 24"
                stroke="url(#handUnderlineGrad)"
                strokeWidth="3.1"
              />
            </svg>
          </span>
          <span ref={qRef} className="year-q tactile-color-violet">
            ?
          </span>
        </span>
      </h1>

      <div className="late">
        <div ref={fieldRef} className="line-field">
          <textarea
            className="line-input"
            rows={3}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="A remote design role, three steady clients…"
            aria-label="What success means for you"
          />
          <div className="line-track" aria-hidden="true">
            <div
              className={`line-fill tc ${
                isComplete
                  ? 'is-violet is-complete tactile-bg-violet'
                  : words > 0
                  ? 'is-orange tactile-bg-coral'
                  : ''
              }`}
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          className="go tc tactile-bg-violet"
          onClick={handleNext}
        >
          <span>Go ahead</span>
          <span className="ms">arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
