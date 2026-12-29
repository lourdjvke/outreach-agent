import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { AGENT_STEPS, DEFAULT_TASKS } from '../types/outreach';
import { MORPH_SHAPES, buzz, polyClip } from '../utils/geometry';

const TASK_DETAILS = [
  'Three local business leads sent replies on WhatsApp waiting for your response.',
  'Ada asked to see two recent project links along with your availability this week.',
  'Northwind requested an interview window for the Product designer role.',
  'Review the personalized intro draft prepared for Bloom Bakery before sending.',
];

export function TodayPage() {
  const navigate = useNavigate();
  const { cv, paused, checkedTasks, toggleTask, openItemSheet } = useOutreach();

  // CV accordion closed by default; Status is the primary expanded focus
  const [cvOpen, setCvOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(true);

  const [statusIdx, setStatusIdx] = useState(0);
  const [blobStep, setBlobStep] = useState(0);
  const [sealStep, setSealStep] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [onSecondDoc, setOnSecondDoc] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setBlobStep((prev) => prev + 1);
      setStatusIdx((prev) => (prev + 1) % AGENT_STEPS.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [paused]);

  useEffect(() => {
    setBlobStep((prev) => prev + 1);
  }, [paused]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSealStep((prev) => prev + 1);
      setBurstKey((prev) => prev + 1);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  // Re-hydrate tactile gradients whenever accordion / status expands
  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, [cvOpen, statusOpen]);

  const handleToggleCv = () => {
    setCvOpen((prev) => {
      const next = !prev;
      if (next) {
        // Opening CV shrinks Status into compact single-line bar
        setStatusOpen(false);
        buzz('toggleOn');
      } else {
        // Closing CV brings Status right back to full expanded view
        setStatusOpen(true);
        buzz('detent');
      }
      return next;
    });
  };

  const isStatusExpanded = cvOpen ? statusOpen : true;

  const blobShape = MORPH_SHAPES[blobStep % MORPH_SHAPES.length];
  const sealShape = MORPH_SHAPES[sealStep % MORPH_SHAPES.length];

  const handleTrackScroll = () => {
    const tr = trackRef.current;
    if (!tr) return;
    setOnSecondDoc(tr.scrollLeft > (tr.scrollWidth - tr.clientWidth) / 2);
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
        {/* 1. Compact "Your CV is ready" accordion (closed by default) */}
        <div className="cv-accordion">
          <button
            type="button"
            className="ready-trigger"
            aria-expanded={cvOpen}
            onClick={handleToggleCv}
          >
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

            <span
              className={`morph-indicator tc ${cvOpen ? 'is-open tactile-bg-violet' : ''}`}
              style={{
                clipPath: cvOpen ? polyClip(4, 0.18) : polyClip(12, 0.04),
              }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24">
                <path className="bar-h" d="M6 12 H18" />
                <path className="bar-v" d="M12 6 V18" />
              </svg>
            </span>
          </button>

          <div className={`accordion-panel ${cvOpen ? 'is-open' : ''}`}>
            <div className="accordion-inner">
              {cv?.goal && <p className="oa-aim">Your 2027: {cv.goal}</p>}

              <div className="car">
                <div id="track" ref={trackRef} onScroll={handleTrackScroll}>
                  <a
                    className={`doc tc tactile-bg-violet ${onSecondDoc && !hideMd ? 'dim' : ''}`}
                    href={cv?.primaryUrl || '#'}
                    download={cv?.primaryName || 'My CV.pdf'}
                  >
                    <span className="ms doc-type-icon">picture_as_pdf</span>
                    <span className="doc-meta">
                      <b className="name">{cv?.primaryBaseName || 'My CV'}</b>
                      <em className="ext">{cv?.primaryExt || 'PDF'}</em>
                    </span>
                    <span className="ms doc-dl-icon">download</span>
                  </a>

                  {!hideMd && (
                    <a
                      className={`doc tc tactile-bg-coral ${!onSecondDoc ? 'dim' : ''}`}
                      href={cv?.mdUrl || '#'}
                      download={cv?.mdName || 'My CV.md'}
                    >
                      <span className="ms doc-type-icon">markdown</span>
                      <span className="doc-meta">
                        <b className="name">{cv?.primaryBaseName || 'My CV'}</b>
                        <em className="ext">MD</em>
                      </span>
                      <span className="ms doc-dl-icon">download</span>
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
          </div>
        </div>

        {/* 2. Status Hero + Sent/Opened/Replied (shrinks to 1-line bar when CV is open) */}
        {!isStatusExpanded ? (
          <button
            type="button"
            className="status-compact-bar tc tactile-bg-violet"
            onClick={() => {
              setStatusOpen(true);
              buzz('toggleOn');
            }}
          >
            <span className="status-compact-text">
              <b>Status:</b> {statusText}
            </span>
            <span className="ms" style={{ fontSize: 20 }}>
              expand_content
            </span>
          </button>
        ) : (
          <div className="oa-col">
            <div className="oa-card oa-hero tc tactile-bg-violet">
              {cvOpen && (
                <button
                  type="button"
                  className="status-close-btn"
                  aria-label="Collapse status"
                  onClick={() => {
                    setStatusOpen(false);
                    buzz('detent');
                  }}
                >
                  <span className="ms">collapse_content</span>
                </button>
              )}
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
              <button type="button" onClick={() => navigate('/email')}>
                <b className="tactile-color-violet">248</b>
                <span>sent</span>
              </button>
              <button type="button" onClick={() => navigate('/email')}>
                <b className="tactile-color-blue">131</b>
                <span>opened</span>
              </button>
              <button
                type="button"
                className="hot tc tactile-bg-green"
                onClick={() => navigate('/email')}
              >
                <b>27</b>
                <span>replied</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="oa-col">
        {/* 3. Flat "Needs your attention" directly in the pure white body */}
        <div className="attention-flat">
          <h2>Needs your attention</h2>
          <div className="attention-list">
            {DEFAULT_TASKS.map((task, idx) => {
              const checked = checkedTasks[idx];
              return (
                <div
                  key={task}
                  className={`task-flat-row ${checked ? 'on' : ''}`}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={`Mark "${task}" as ${checked ? 'incomplete' : 'complete'}`}
                    className={`mark-hit ${checked ? 'on' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTask(idx);
                    }}
                  >
                    <i
                      className={`mark ${checked ? 'tactile-bg-green' : ''}`}
                      style={checked ? { clipPath: polyClip(4, 0.22) } : undefined}
                    />
                  </button>

                  <button
                    type="button"
                    className="task-text-btn"
                    onClick={(e) =>
                      openItemSheet(e.currentTarget, {
                        id: `task-${idx}`,
                        icon: 'check_circle',
                        title: task,
                        meta: checked ? 'Completed' : 'Needs your attention',
                        bg: checked ? '#a9ecd4' : '#eceafd',
                        detail: TASK_DETAILS[idx] ?? task,
                      })
                    }
                  >
                    <u>{task}</u>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Opportunities stays with its own card look */}
        <div className="oa-card">
          <h2 className="tactile-color-coral">Opportunities</h2>
          {cv?.niche && (
            <p style={{ marginBottom: 10 }}>Matched to {cv.niche} (sample)</p>
          )}
          <div className="oa-list">
            <button
              type="button"
              className="oa-row"
              onClick={() => navigate('/jobs')}
            >
              <span>
                <b>Three job matches</b>
                <small>Review and apply</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
            <button
              type="button"
              className="oa-row"
              onClick={() => navigate('/whatsapp')}
            >
              <span>
                <b>Business contacts</b>
                <small>Drafts ready to send</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
