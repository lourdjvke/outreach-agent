import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOutreach } from '../context/OutreachContext';
import { MORPH_SHAPES, buzz, polyClip } from '../utils/geometry';

type StatsWindow = 'last24h' | 'last7d' | 'lifetime';

function formatRelativeTime(ts: number): string {
  if (!ts) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Active just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `Last active ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Last active ${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `Last active ${days}d ago`;
}

export function TodayPage() {
  const navigate = useNavigate();
  const {
    cv,
    paused,
    agentStatus,
    agentStats,
    opportunities,
    whatsappLeads,
    alerts,
    resolveAlert,
    openItemSheet,
  } = useOutreach();

  // CV accordion closed by default; Status is the primary expanded focus
  const [cvOpen, setCvOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(true);
  const [windowKey, setWindowKey] = useState<StatsWindow>('lifetime');

  const [blobStep, setBlobStep] = useState(0);
  const [sealStep, setSealStep] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [onSecondDoc, setOnSecondDoc] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);

  // Morph blob slowly only when actively running
  useEffect(() => {
    if (paused || agentStatus.state !== 'running') return;
    const id = window.setInterval(() => {
      setBlobStep((prev) => prev + 1);
    }, 3600);
    return () => window.clearInterval(id);
  }, [paused, agentStatus.state]);

  useEffect(() => {
    setBlobStep((prev) => prev + 1);
  }, [paused, agentStatus.state]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSealStep((prev) => prev + 1);
      setBurstKey((prev) => prev + 1);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, [cvOpen, statusOpen, windowKey, alerts.length]);

  const handleToggleCv = () => {
    setCvOpen((prev) => {
      const next = !prev;
      if (next) {
        setStatusOpen(false);
        buzz('toggleOn');
      } else {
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

  const statusText = paused ? 'Paused. Nothing is being sent' : agentStatus.message;
  const relativeLast = formatRelativeTime(agentStatus.lastActiveAt);
  const subText = paused
    ? 'Resume when you’re ready'
    : agentStatus.state === 'running' && relativeLast
    ? `${agentStatus.subMessage} · ${relativeLast}`
    : relativeLast || agentStatus.subMessage;

  const bucket = agentStats[windowKey];
  const hideMd = cv?.hideMd ?? false;

  const openAlerts = alerts.filter((a) => !a.resolved);
  const unattendedWa = whatsappLeads.filter((l) => !l.attended);

  const oppMatchCount = opportunities.length;
  const oppSubtitle =
    oppMatchCount > 0
      ? `${agentStats.lifetime.applicationsSubmitted} applied · ${agentStats.lifetime.opportunitiesEvaluated} evaluated`
      : 'Waiting for agent discovery';

  const waSubtitle =
    unattendedWa.length > 0
      ? `${unattendedWa.length} waiting for handoff`
      : whatsappLeads.length > 0
      ? 'All logged leads attended'
      : 'No leads logged yet';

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

        {/* 2. Status Hero + real stats (shrinks to 1-line bar when CV is open) */}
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
              <b>{paused ? 'Paused:' : agentStatus.state === 'running' ? 'Running:' : 'Idle:'}</b>{' '}
              {statusText}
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
              <p>
                {paused
                  ? 'Paused'
                  : agentStatus.state === 'running'
                  ? 'Agent running'
                  : 'Agent idle'}
              </p>
              <strong aria-live="polite">{statusText}</strong>
              <p>{subText}</p>
            </div>

            <div className="oa-group stats-window-switch" role="tablist" aria-label="Stats window">
              {(
                [
                  ['last24h', '24h'],
                  ['last7d', '7d'],
                  ['lifetime', 'Lifetime'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={windowKey === key}
                  className={windowKey === key ? 'on' : ''}
                  onClick={() => {
                    setWindowKey(key);
                    buzz('detent');
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="oa-nums">
              <button type="button" onClick={() => navigate('/email')}>
                <b className="tactile-color-violet">{bucket.emailsSent}</b>
                <span>sent</span>
              </button>
              <button type="button" onClick={() => navigate('/email')}>
                <b className="tactile-color-blue">{bucket.emailsOpened}</b>
                <span>opened</span>
              </button>
              <button
                type="button"
                className="hot tc tactile-bg-green"
                onClick={() => navigate('/email')}
              >
                <b>{bucket.emailsReplied}</b>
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
          {openAlerts.length === 0 && unattendedWa.length === 0 ? (
            <p className="oa-empty-flat">
              You’re all caught up. Alerts, duplicate WhatsApp warnings, and pending replies show up here automatically.
            </p>
          ) : (
            <div className="attention-list">
              {openAlerts.map((alert) => (
                <div key={alert.id} className="task-flat-row">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={Boolean(alert.resolved)}
                    aria-label={`Resolve alert "${alert.title}"`}
                    className={`mark-hit ${alert.resolved ? 'on' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      buzz('toggleOn');
                      void resolveAlert(alert.id, true);
                    }}
                  >
                    <i className="mark" />
                  </button>
                  <button
                    type="button"
                    className="task-text-btn"
                    onClick={(e) =>
                      openItemSheet(e.currentTarget, {
                        id: `alert-${alert.id}`,
                        icon: alert.type === 'duplicate_whatsapp' ? 'warning' : 'notifications',
                        title: alert.title,
                        meta:
                          alert.type === 'duplicate_whatsapp'
                            ? 'Duplicate WhatsApp alert'
                            : 'Agent alert',
                        bg: '#ffb4a1',
                        detail: alert.detail || alert.title,
                      })
                    }
                  >
                    <u>{alert.title}</u>
                  </button>
                </div>
              ))}

              {unattendedWa.slice(0, 4).map((lead) => (
                <div key={`wa-${lead.id}`} className="task-flat-row">
                  <button
                    type="button"
                    aria-label={`Open ${lead.name} in WhatsApp`}
                    className="mark-hit"
                    onClick={() => navigate('/whatsapp')}
                  >
                    <i className="mark" />
                  </button>
                  <button
                    type="button"
                    className="task-text-btn"
                    onClick={() => navigate('/whatsapp')}
                  >
                    <u>Send WhatsApp draft to {lead.name}</u>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Opportunities stays with its own card look */}
        <div className="oa-card">
          <h2 className="tactile-color-coral">Opportunities</h2>
          {cv?.niche && <p style={{ marginBottom: 10 }}>Focused on {cv.niche}</p>}
          <div className="oa-list">
            <button
              type="button"
              className="oa-row"
              onClick={() => navigate('/jobs')}
            >
              <span>
                <b>
                  {oppMatchCount === 1
                    ? '1 opportunity found'
                    : `${oppMatchCount} opportunities found`}
                </b>
                <small>{oppSubtitle}</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
            <button
              type="button"
              className="oa-row"
              onClick={() => navigate('/whatsapp')}
            >
              <span>
                <b>
                  {whatsappLeads.length === 1
                    ? '1 business contact'
                    : `${whatsappLeads.length} business contacts`}
                </b>
                <small>{waSubtitle}</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
          </div>
          <div className="oa-mini-stats">
            <span>
              <b>{bucket.opportunitiesDiscovered}</b> found
            </span>
            <span>
              <b>{bucket.applicationsSubmitted}</b> applied
            </span>
            <span>
              <b>{bucket.whatsappAttended}</b> WA attended
            </span>
            <span>
              <b>{bucket.pendingResponses}</b> pending
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
