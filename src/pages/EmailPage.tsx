import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Link } from 'react-router-dom';
import { WavyProgress } from '../components/WavyProgress';
import { useOutreach } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';

export function EmailPage() {
  const { paused, agentStats, emails, settings, flushQueuedEmails, openItemSheet } = useOutreach();
  const weekly = agentStats.weeklyEmails;
  const [activeDay, setActiveDay] = useState(Math.max(0, weekly.length - 1));
  const [flushing, setFlushing] = useState(false);
  const [flushNotice, setFlushNotice] = useState<string | null>(null);

  const safeIdx = Math.min(activeDay, Math.max(0, weekly.length - 1));
  const maxCount = Math.max(1, ...weekly.map((w) => w.count));
  const activePoint = weekly[safeIdx];

  const queuedCount = emails.filter((em) => {
    const st = String(em.status || '').toLowerCase();
    return st === 'queued' || st === 'failed';
  }).length;

  const handleFlushQueued = async () => {
    if (flushing || queuedCount === 0) return;
    setFlushing(true);
    setFlushNotice(null);
    buzz('detent');
    try {
      const res = await flushQueuedEmails();
      if (res.sentCount > 0) {
        buzz('toggleOn');
        setFlushNotice(
          res.failedCount > 0
            ? `Sent ${res.sentCount}, ${res.failedCount} failed`
            : `Sent ${res.sentCount} email${res.sentCount === 1 ? '' : 's'}`
        );
      } else if (res.lastError) {
        setFlushNotice(res.lastError);
      }
    } catch (err) {
      setFlushNotice(err instanceof Error ? err.message : 'Unable to send queued emails.');
    } finally {
      setFlushing(false);
    }
  };

  return (
    <section className="oa-view is-two-col" aria-label="Email">
      <div className="oa-card">
        <h2 className="tactile-color-coral">This week</h2>
        <p>Open rate {agentStats.openRate}%</p>
        <WavyProgress value={agentStats.openRate / 100} color="#4b39e8" paused={paused} />
        <p>Reply rate {agentStats.replyRate}%</p>
        <WavyProgress value={agentStats.replyRate / 100} color="#e4572e" paused={paused} />
        <p>
          Average {agentStats.dailyAverage}{' '}
          {agentStats.dailyAverage === 1 ? 'email' : 'emails'} a day
        </p>
      </div>

      <div className="oa-card">
        <h2>
          {activePoint ? `${activePoint.dayName}: ${activePoint.count} sent` : 'Last 7 days'}
        </h2>
        <div className="oa-bars">
          {weekly.map((point, i) => {
            const active = i === safeIdx;
            const pct = point.count > 0 ? Math.max(16, (point.count / maxCount) * 100) : 10;
            return (
              <button
                key={point.dateKey}
                type="button"
                aria-label={`${point.dayName}, ${point.count} sent`}
                className={`tc ${active ? 'on tactile-bg-violet' : ''}`}
                style={{ '--h': `${pct}%` } as React.CSSProperties}
                onClick={() => {
                  setActiveDay(i);
                  buzz('detent');
                }}
              />
            );
          })}
        </div>
        <div className="oa-days">
          {weekly.map((point) => (
            <span key={point.dateKey}>{point.short}</span>
          ))}
        </div>
      </div>

      {emails.length > 0 && (
        <div className="email-recent-section">
          <div className="email-recent-head">
            <h2>Recent emails</h2>
            {queuedCount > 0 &&
              (settings.hasAppPassword ? (
                <button
                  type="button"
                  className="email-flush-btn tc tactile-bg-violet"
                  disabled={flushing}
                  onClick={() => void handleFlushQueued()}
                >
                  {flushing ? 'Sending…' : `Send ${queuedCount} queued`}
                </button>
              ) : (
                <Link to="/settings" className="email-setup-link">
                  Save App Password to send ({queuedCount})
                </Link>
              ))}
          </div>
          {flushNotice && (
            <p className="email-flush-note" role="status">
              {flushNotice}
            </p>
          )}
          <div className="oa-list">
            {emails.slice(0, 10).map((em) => {
              const statusLabel = em.replied
                ? 'Replied'
                : em.opened
                ? 'Opened'
                : em.status
                ? em.status[0].toUpperCase() + em.status.slice(1)
                : 'Queued';
              return (
                <button
                  key={em.id}
                  type="button"
                  className="oa-row email-recent-row"
                  onClick={(e) =>
                    openItemSheet(
                      e.currentTarget,
                      {
                        id: em.id,
                        icon: 'mail',
                        title: em.subject,
                        meta: `${em.recipientName || em.to} · ${statusLabel}`,
                        bg: em.replied ? '#a9ecd4' : '#eceafd',
                        detail:
                          em.replyText ||
                          em.replyPreview ||
                          em.bodyText ||
                          em.bodyPreview ||
                          em.note ||
                          `Sent to ${em.to}`,
                      },
                      em.gmailUrl
                        ? { label: 'Open Gmail app', href: em.gmailUrl }
                        : undefined
                    )
                  }
                >
                  <span
                    className={`oa-dot email-recent-dot ${em.replied ? 'is-replied' : ''}`}
                  >
                    mail
                  </span>
                  <span className="oa-row-text">
                    <b>{em.subject}</b>
                    <small>
                      {em.recipientName || em.to} · {statusLabel}
                    </small>
                  </span>
                  <Icon name="chevron_right" size={18} />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
