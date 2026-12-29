import { useEffect, useRef, useState } from 'react';
import {
  AGENT_STEPS,
  DEFAULT_TASKS,
  type CvPayload,
  type ViewId,
} from '../types/outreach';
import { MORPH_SHAPES, buzz, polyClip } from '../utils/geometry';

interface TodayViewProps {
  cv: CvPayload | null;
  paused: boolean;
  onNavigate: (view: ViewId) => void;
}

export function TodayView({ cv, paused, onNavigate }: TodayViewProps) {
  const [checkedTasks, setCheckedTasks] = useState<boolean[]>(() =>
    DEFAULT_TASKS.map(() => false)
  );
  const [statusIdx, setStatusIdx] = useState(0);
  const [blobStep, setBlobStep] = useState(0);
  const [sealStep, setSealStep] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [onSecondDoc, setOnSecondDoc] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);

  // Morph status blob & cycle agent status while active
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setBlobStep((prev) => prev + 1);
      setStatusIdx((prev) => (prev + 1) % AGENT_STEPS.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [paused]);

  // Also morph once when pause state changes
  useEffect(() => {
    setBlobStep((prev) => prev + 1);
  }, [paused]);

  // Ready badge morph + scribble pop
  useEffect(() => {
    const id = window.setInterval(() => {
      setSealStep((prev) => prev + 1);
      setBurstKey((prev) => prev + 1);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  const blobShape = MORPH_SHAPES[blobStep % MORPH_SHAPES.length];
  const sealShape = MORPH_SHAPES[sealStep % MORPH_SHAPES.length];

  const handleTrackScroll = () => {
    const tr = trackRef.current;
    if (!tr) return;
    const back = tr.scrollLeft > (tr.scrollWidth - tr.clientWidth) / 2;
    setOnSecondDoc(back);
  };

  const handleArrowClick = () => {
    const tr = trackRef.current;
    if (!tr) return;
    tr.scrollTo({
      left: onSecondDoc ? 0 : tr.scrollWidth,
      behavior: 'smooth',
    });
    buzz('detent');
  };

  const toggleTask = (index: number) => {
    setCheckedTasks((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      buzz(next[index] ? 'toggleOn' : 'detent');
      return next;
    });
  };

  const statusText = paused
    ? 'Paused. Nothing is being sent'
    : AGENT_STEPS[statusIdx][0];
  const subText = paused
    ? 'Resume when you’re ready'
    : AGENT_STEPS[statusIdx][1];

  const hideMd = cv?.hideMd ?? false;

  return (
    <section className="oa-view is-two-col" aria-label="Today">
      <div className="oa-col">
        <div>
          <div className="ready">
            <div className="badge">
              <svg
                key={burstKey}
                id="burst"
                viewBox="0 0 80 80"
                className="pop"
                aria-hidden="true"
              >
                {Array.from({ length: 7 }, (_, i) => (
                  <path
                    key={i}
                    d="M40 12q5 -3 0 -6t1 -5"
                    transform={`rotate(${i * 51 + sealStep * 20} 40 40)`}
                  />
                ))}
              </svg>
              <i
                id="seal"
                className="tactile-bg-green"
                style={{
                  clipPath: polyClip(sealShape[0], sealShape[1]),
                  rotate: `${(sealStep + 1) * 40}deg`,
                }}
              />
              <span className="ms">check</span>
            </div>
            <h2>Your CV is ready</h2>
          </div>
          {cv?.goal && <p className="oa-aim">Your 2027: {cv.goal}</p>}

          <div className="car">
            <div id="track" ref={trackRef} onScroll={handleTrackScroll}>
              <a
                className={`doc tc tactile-bg-violet ${onSecondDoc && !hideMd ? 'dim' : ''}`}
                href={cv?.primaryUrl || '#'}
                download={cv?.primaryName || 'My CV.pdf'}
              >
                <span className="ms">picture_as_pdf</span>
                <b className="name">{cv?.primaryBaseName || 'My CV'}</b>
                <span className="foot">
                  <em>{cv?.primaryExt || 'PDF'}</em>
                  <span className="ms">arrow_upward</span>
                </span>
              </a>

              {!hideMd && (
                <a
                  className={`doc tc tactile-bg-blue ${!onSecondDoc ? 'dim' : ''}`}
                  href={cv?.mdUrl || '#'}
                  download={cv?.mdName || 'My CV.md'}
                >
                  <span className="ms">markdown</span>
                  <b className="name">{cv?.primaryBaseName || 'My CV'}</b>
                  <span className="foot">
                    <em>MD</em>
                    <span className="ms">arrow_upward</span>
                  </span>
                </a>
              )}
            </div>

            {!hideMd && (
              <button
                id="arrow"
                type="button"
                className={onSecondDoc ? 'back' : ''}
                aria-label={onSecondDoc ? 'Previous file' : 'Next file'}
                onClick={handleArrowClick}
              >
                <span className="ms">arrow_forward</span>
              </button>
            )}
          </div>
        </div>

        <div className="oa-card">
          <h2>Needs your attention</h2>
          <div className="oa-list">
            {DEFAULT_TASKS.map((task, idx) => {
              const checked = checkedTasks[idx];
              return (
                <button
                  key={task}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  className={`task ${checked ? 'on' : ''}`}
                  onClick={() => toggleTask(idx)}
                >
                  <i
                    className={`mark ${checked ? 'tactile-bg-green' : ''}`}
                    style={checked ? { clipPath: polyClip(4, 0.22) } : undefined}
                  />
                  <u>{task}</u>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="oa-col">
        <div className="oa-card">
          <h2 className="tactile-color-coral">Opportunities</h2>
          {cv?.niche && <p style={{ marginBottom: 10 }}>Matched to {cv.niche} (sample)</p>}
          <div className="oa-list">
            <button type="button" className="oa-row" onClick={() => onNavigate(1)}>
              <span>
                <b>Three job matches</b>
                <small>Review and apply</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
            <button type="button" className="oa-row" onClick={() => onNavigate(4)}>
              <span>
                <b>Business contacts</b>
                <small>Drafts ready to send</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
          </div>
        </div>

        <div className="oa-card oa-hero tc tactile-bg-violet">
          <div
            id="blob"
            style={{
              clipPath: polyClip(blobShape[0], blobShape[1]),
              rotate: `${blobStep * 45}deg`,
            }}
          />
          <p>Status</p>
          <strong aria-live="polite">{statusText}</strong>
          <p>{subText}</p>
        </div>

        <div className="oa-nums">
          <button type="button" onClick={() => onNavigate(2)}>
            <b className="tactile-color-violet">248</b>
            <span>sent</span>
          </button>
          <button type="button" onClick={() => onNavigate(2)}>
            <b className="tactile-color-blue">131</b>
            <span>opened</span>
          </button>
          <button type="button" className="hot tc tactile-bg-green" onClick={() => onNavigate(2)}>
            <b>27</b>
            <span>replied</span>
          </button>
        </div>
      </div>
    </section>
  );
}
