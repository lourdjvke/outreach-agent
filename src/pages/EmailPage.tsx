import { useState } from 'react';
import { WavyProgress } from '../components/WavyProgress';
import { useOutreach } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';

export function EmailPage() {
  const { paused, agentStats, emails, openItemSheet } = useOutreach();
  const weekly = agentStats.weeklyEmails;
  const [activeDay, setActiveDay] = useState(Math.max(0, weekly.length - 1));

  const safeIdx = Math.min(activeDay, Math.max(0, weekly.length - 1));
  const maxCount = Math.max(1, ...weekly.map((w) => w.count));
  const activePoint = weekly[safeIdx];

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
          <h2>Recent emails</h2>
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
                    openItemSheet(e.currentTarget, {
                      id: em.id,
                      icon: 'mail',
                      title: em.subject,
                      meta: `${em.recipientName || em.to} · ${statusLabel}`,
                      bg: em.replied ? '#a9ecd4' : '#eceafd',
                      detail: em.bodyPreview || em.note || `Sent to ${em.to}`,
                    })
                  }
                >
                  <span
                    className={`oa-dot ms email-recent-dot ${em.replied ? 'is-replied' : ''}`}
                  >
                    mail
                  </span>
                  <span className="oa-row-text">
                    <b>{em.subject}</b>
                    <small>
                      {em.recipientName || em.to} · {statusLabel}
                    </small>
                  </span>
                  <span className="ms">chevron_right</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
