import { useEffect, useRef, useState } from 'react';
import { NICHES, type CvPayload } from '../types/outreach';
import {
  MORPH_SHAPES,
  buzz,
  createPdfUrl,
  morphTipPath,
  polyClip,
  prefersReducedMotion,
} from '../utils/geometry';

interface OnboardingProps {
  onComplete: (payload: CvPayload) => void;
}

const QUESTION_FACES: Array<[string, number]> = [
  ['Rubik Wet Paint', 1.0],
  ['Bungee', 0.94],
  ['Monoton', 0.96],
  ['Pacifico', 1.0],
  ['Big Shoulders Display', 1.08],
  ['Fredoka', 1.0],
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [exiting, setExiting] = useState(false);
  const [closing, setClosing] = useState(false);
  const [settled, setSettled] = useState(false);

  const [goal, setGoal] = useState('');
  const [selectedNiches, setSelectedNiches] = useState<string[]>([]);
  const [ownNiche, setOwnNiche] = useState('');
  const [ownFocused, setOwnFocused] = useState(false);

  const [showSay, setShowSay] = useState(false);
  const [about, setAbout] = useState('');
  const [hearText, setHearText] = useState('');
  const [genTitle, setGenTitle] = useState(
    'Your CV is being generated in the background.'
  );

  const obRef = useRef<HTMLDivElement | null>(null);
  const progRef = useRef<SVGSVGElement | null>(null);
  const qRef = useRef<HTMLSpanElement | null>(null);
  const goalRef = useRef<HTMLTextAreaElement | null>(null);
  const tagsRef = useRef<HTMLDivElement | null>(null);
  const ownWrapRef = useRef<HTMLDivElement | null>(null);
  const aboutRef = useRef<HTMLTextAreaElement | null>(null);
  const sayRef = useRef<HTMLDivElement | null>(null);
  const genRef = useRef<HTMLDivElement | null>(null);

  const stepRef = useRef(step);
  const busyRef = useRef(false);
  const doneRef = useRef(false);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    document.body.classList.add('boarding');
    window.TactileGlass?.hydrateTactileColors?.(obRef.current || document);
    return () => {
      document.body.classList.remove('boarding');
    };
  }, []);

  // Smooth wavy progress line with morphing tip
  useEffect(() => {
    const svg = progRef.current;
    if (!svg) return;
    const calm = prefersReducedMotion();
    let rafId = 0;
    let at = 0.06;
    let ph = 0;
    let tipT = 0;

    const targets = [0.1, 0.38, 0.68, 1];
    const draw = () => {
      if (doneRef.current) return;
      const w = svg.clientWidth || 320;
      const target = targets[stepRef.current] ?? 1;
      at += (target - at) * 0.045;
      const end = Math.max(14, (w - 14) * at);

      let d = 'M3 14';
      for (let x = 3; x <= end - 12; x += 2) {
        const amp = calm ? 0 : 4 * Math.sin(x / 6 + ph);
        d += `L${x} ${(14 + amp).toFixed(2)}`;
      }

      const active = svg.querySelector<SVGPathElement>('[data-prog="active"]');
      const track = svg.querySelector<SVGPathElement>('[data-prog="track"]');
      const tip = svg.querySelector<SVGPathElement>('[data-prog="tip"]');

      if (active) active.setAttribute('d', d);
      if (track) {
        if (end + 20 < w) {
          track.setAttribute('d', `M${(end + 18).toFixed(2)} 14H${(w - 3).toFixed(2)}`);
          track.style.display = '';
        } else {
          track.style.display = 'none';
        }
      }
      if (tip) tip.setAttribute('d', morphTipPath(end, tipT));

      ph += 0.09;
      if (!calm) tipT += 0.014;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Font-switching animation on the inline tactile "?" question mark
  useEffect(() => {
    const qEl = qRef.current;
    if (!qEl) return;
    const calm = prefersReducedMotion();
    let cancelled = false;
    let timerId = 0;
    let idx = 0;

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
        }, 600);
      }
    };

    const start = () => {
      if (!cancelled) swap();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(start);
    } else {
      start();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  const shake = (el: HTMLElement | null) => {
    if (!el) return;
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
    buzz('detent');
  };

  const advanceTo = (nextStep: 0 | 1 | 2 | 3) => {
    if (busyRef.current) return;
    busyRef.current = true;
    buzz('swooshUp');
    setExiting(true);
    const delay = prefersReducedMotion() ? 0 : 700;
    window.setTimeout(() => {
      setExiting(false);
      setStep(nextStep);
      busyRef.current = false;
      if (obRef.current) obRef.current.scrollTop = 0;
    }, delay);
  };

  const allPicks = () => {
    const trimmed = ownNiche.trim();
    return [...selectedNiches, ...(trimmed ? [trimmed] : [])];
  };

  const toggleNiche = (niche: string, el: HTMLButtonElement) => {
    const exists = selectedNiches.includes(niche);
    if (!exists && allPicks().length >= 2) {
      shake(el);
      return;
    }
    const next = exists
      ? selectedNiches.filter((n) => n !== niche)
      : [...selectedNiches, niche];
    setSelectedNiches(next);
    buzz(exists ? 'detent' : 'toggleOn');
  };

  const handleOwnChange = (val: string) => {
    if (selectedNiches.length >= 2) {
      setOwnNiche('');
      shake(ownWrapRef.current);
      return;
    }
    setOwnNiche(val);
  };

  const revealSay = () => {
    setShowSay(true);
    window.setTimeout(() => {
      sayRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };

  const handleMic = () => {
    revealSay();
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const fallback = () =>
      setHearText('Voice isn’t available here. Type it instead.');
    if (!Rec) {
      fallback();
      return;
    }
    const rec = new Rec();
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript ?? '';
      setAbout((prev) => `${prev} ${transcript}`.trim());
    };
    rec.onerror = fallback;
    rec.onend = () => {
      setHearText((prev) => (prev === 'Listening…' ? '' : prev));
    };
    setHearText('Listening…');
    try {
      rec.start();
    } catch {
      fallback();
    }
  };

  const finishFlow = (uploaded: boolean, file?: File) => {
    if (uploaded) {
      setGenTitle('Your CV is being prepared in the background.');
    } else {
      setGenTitle('Your CV is being generated in the background.');
    }

    advanceTo(3);

    let rotStep = 0;
    const morphGen = () => {
      const el = genRef.current;
      if (!el) return;
      const [k, a] = MORPH_SHAPES[rotStep % MORPH_SHAPES.length];
      el.style.clipPath = polyClip(k, a);
      const fromDeg = rotStep * 60;
      const toDeg = ++rotStep * 60;
      if (!prefersReducedMotion()) {
        el.animate(
          [{ transform: `rotate(${fromDeg}deg)` }, { transform: `rotate(${toDeg}deg)` }],
          { duration: 700, fill: 'forwards' }
        );
      }
    };

    const firstTimer = window.setTimeout(morphGen, 750);
    const intervalId = window.setInterval(morphGen, 800);

    window.setTimeout(() => {
      window.clearTimeout(firstTimer);
      window.clearInterval(intervalId);

      const finalGoal = goal.trim();
      const finalNiche = allPicks().join(' and ');
      const finalAbout = about.trim();
      const lines = [
        'My CV (sample draft)',
        `Niche: ${finalNiche}`,
        `Goal for 2027: ${finalGoal}`,
        `About: ${finalAbout}`,
      ];
      const mdUrl = URL.createObjectURL(
        new Blob([`# ${lines.join('\n\n')}`], { type: 'text/markdown' })
      );

      let payload: CvPayload;
      if (uploaded && file) {
        const ext = (file.name.split('.').pop() || 'PDF').toUpperCase();
        const base = file.name.replace(/\.[^.]+$/, '') || 'My CV';
        payload = {
          goal: finalGoal,
          niche: finalNiche,
          about: finalAbout,
          uploaded: true,
          primaryUrl: URL.createObjectURL(file),
          primaryName: file.name,
          primaryExt: ext,
          primaryBaseName: base,
          mdUrl,
          mdName: `${base}.md`,
          hideMd: ext === 'MD',
        };
      } else {
        payload = {
          goal: finalGoal,
          niche: finalNiche,
          about: finalAbout,
          uploaded: false,
          primaryUrl: createPdfUrl(lines),
          primaryName: 'My CV.pdf',
          primaryExt: 'PDF',
          primaryBaseName: 'My CV',
          mdUrl,
          mdName: 'My CV.md',
          hideMd: false,
        };
      }

      setClosing(true);
      window.setTimeout(() => {
        doneRef.current = true;
        document.body.classList.remove('boarding');
        onComplete(payload);
      }, 500);
    }, 4600);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    finishFlow(true, file);
  };

  return (
    <div
      id="ob"
      ref={obRef}
      role="dialog"
      aria-label="Set up"
      className={closing ? 'is-closing' : undefined}
    >
      <svg id="prog" ref={progRef} aria-hidden="true">
        <path data-prog="active" stroke="#4b39e8" />
        <path data-prog="track" stroke="#cfccea" />
        <path data-prog="tip" fill="#4b39e8" />
      </svg>

      {step === 0 && (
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
            <textarea
              ref={goalRef}
              className="oa-in"
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="A remote design role, three steady clients…"
              aria-label="What success means for you"
            />
            <button
              type="button"
              className="go tc tactile-bg-violet"
              onClick={() => (goal.trim() ? advanceTo(1) : shake(goalRef.current))}
            >
              <span>Go ahead</span>
              <span className="ms">arrow_forward</span>
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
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
            <div
              ref={ownWrapRef}
              className={`wrap ${ownFocused || ownNiche.trim() ? 'tactile-border-violet' : ''}`}
            >
              <input
                className="oa-in"
                value={ownNiche}
                onFocus={() => setOwnFocused(true)}
                onBlur={() => {
                  if (!ownNiche.trim()) setOwnFocused(false);
                }}
                onChange={(e) => handleOwnChange(e.target.value)}
                placeholder="Type your own niche"
                aria-label="Your own niche"
              />
            </div>
          </div>
          <button
            type="button"
            className="go tc tactile-bg-violet"
            onClick={() => (allPicks().length ? advanceTo(2) : shake(tagsRef.current))}
          >
            <span>Continue</span>
            <span className="ms">arrow_forward</span>
          </button>
        </div>
      )}

      {step === 2 && (
        <div className={`step ${exiting ? 'out' : ''}`}>
          <h1>Do you have a CV?</h1>
          <div>
            <label className="oa-line tactile-border-violet">
              <span className="ms tactile-color-violet">upload_file</span>
              Upload CV
              <input
                type="file"
                accept=".pdf,.doc,.docx,.md"
                hidden
                onChange={handleFileChange}
              />
            </label>
            <div className="oa-pair">
              <button
                type="button"
                className="oa-line tactile-border-violet"
                onClick={() => {
                  revealSay();
                  window.setTimeout(() => aboutRef.current?.focus(), 60);
                }}
              >
                Create CV
              </button>
              <button
                type="button"
                className="oa-line mic tactile-border-violet"
                aria-label="Say what you want"
                onClick={handleMic}
              >
                <span className="ms tactile-color-violet">mic</span>
              </button>
            </div>
          </div>

          {showSay && (
            <div id="say" ref={sayRef}>
              <textarea
                ref={aboutRef}
                className="oa-in"
                rows={4}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                aria-label="About you"
                placeholder="Your work, skills and what you want next"
              />
              {hearText && <p>{hearText}</p>}
              <button
                type="button"
                className="go tc tactile-bg-violet"
                onClick={() => (about.trim() ? finishFlow(false) : shake(aboutRef.current))}
              >
                <span>Continue</span>
                <span className="ms">arrow_forward</span>
              </button>
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="step">
          <div
            id="gen"
            ref={genRef}
            className="tactile-bg-violet"
            style={{ clipPath: polyClip(4, 0.16) }}
          />
          <h1>{genTitle}</h1>
          <p className="big">
            Let’s get you closer to your <b className="tactile-color-violet">2027</b> goals.
          </p>
        </div>
      )}
    </div>
  );
}
