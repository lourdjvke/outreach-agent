import { useState } from 'react';
import { JOBS_DATA, type JobFilter, type OutreachItem } from '../types/outreach';
import { buzz } from '../utils/geometry';

interface JobsViewProps {
  onOpenSheet: (source: HTMLElement, item: OutreachItem) => void;
}

const FILTERS: JobFilter[] = ['All', 'Applied', 'Interview'];

export function JobsView({ onOpenSheet }: JobsViewProps) {
  const [filter, setFilter] = useState<JobFilter>('All');

  const visibleJobs = JOBS_DATA.filter(
    (job) => filter === 'All' || job.meta.includes(filter)
  );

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
        <div className="oa-list">
          {visibleJobs.map((job) => (
            <button
              key={job.id}
              type="button"
              className="oa-row"
              onClick={(e) => onOpenSheet(e.currentTarget, job)}
            >
              <span className="oa-dot ms" style={{ background: job.bg }}>
                {job.icon}
              </span>
              <span>
                <b>{job.title}</b>
                <small>{job.meta}</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
