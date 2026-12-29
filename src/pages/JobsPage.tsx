import { useState } from 'react';
import { useOutreach } from '../context/OutreachContext';
import { type JobFilter } from '../types/outreach';
import { buzz } from '../utils/geometry';

const FILTERS: JobFilter[] = ['All', 'Applied', 'Interview'];

function statusColor(status?: string): string {
  const s = (status || '').toLowerCase();
  if (s === 'interview') return '#ffb4a1';
  if (s === 'applied') return '#c9c3fb';
  if (s === 'shortlisted') return '#a9ecd4';
  if (s === 'rejected') return '#eceaf6';
  return '#eceafd';
}

export function JobsPage() {
  const { opportunities, openItemSheet } = useOutreach();
  const [filter, setFilter] = useState<JobFilter>('All');

  const visibleJobs = opportunities.filter((opp) => {
    if (filter === 'All') return true;
    return (opp.status || '').toLowerCase() === filter.toLowerCase();
  });

  return (
    <section className="oa-view is-two-col" aria-label="Jobs">
      <div className="oa-card">
        <h2 className="tactile-color-violet">Job hunt</h2>
        <div className="oa-group">
          {FILTERS.map((label) => (
            <button
              key={label}
              type="button"
              className={filter === label ? 'on' : ''}
              onClick={() => {
                setFilter(label);
                buzz('toggleOn');
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {visibleJobs.length === 0 ? (
          <p className="oa-empty-card">
            {opportunities.length === 0
              ? 'No opportunities logged yet. Once your agent runs discovery via your guide URL, matches appear here automatically.'
              : `No opportunities marked "${filter}" yet.`}
          </p>
        ) : (
          <div className="oa-list">
            {visibleJobs.map((opp) => {
              const statusLabel = opp.status
                ? opp.status[0].toUpperCase() + opp.status.slice(1)
                : 'Discovered';
              const meta = [
                opp.company || opp.source || 'Opportunity',
                statusLabel,
                typeof opp.fitScore === 'number' ? `${opp.fitScore}% fit` : null,
              ]
                .filter(Boolean)
                .join(' · ');
              const detailParts = [
                opp.evaluationReason || opp.snippet || 'Logged by your outreach agent.',
                opp.url ? `Source: ${opp.url}` : null,
              ].filter(Boolean);

              return (
                <button
                  key={opp.id}
                  type="button"
                  className="oa-row"
                  onClick={(e) =>
                    openItemSheet(e.currentTarget, {
                      id: opp.id,
                      icon: 'work',
                      title: opp.title,
                      meta,
                      bg: statusColor(opp.status),
                      detail: detailParts.join('\n\n'),
                    })
                  }
                >
                  <span className="oa-dot ms" style={{ background: statusColor(opp.status) }}>
                    work
                  </span>
                  <span>
                    <b>{opp.title}</b>
                    <small>{meta}</small>
                  </span>
                  <span className="ms">chevron_right</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
