import { useState } from 'react';
import { WavyProgress } from '../components/WavyProgress';
import { useOutreach } from '../context/OutreachContext';
import { WEEK_DAYS, WEEK_SHORT, WEEK_STATS } from '../types/outreach';
import { buzz } from '../utils/geometry';

export function EmailPage() {
  const { paused } = useOutreach();
  const [activeDay, setActiveDay] = useState(3);

  return (
    <section className="oa-view is-two-col" aria-label="Email">
      <div className="oa-card">
        <h2 className="tactile-color-coral">This week</h2>
        <p>Open rate 53%</p>
        <WavyProgress value={0.53} color="#4b39e8" paused={paused} />
        <p>Reply rate 11%</p>
        <WavyProgress value={0.11} color="#e4572e" paused={paused} />
        <p>Average 35 emails a day</p>
      </div>

      <div className="oa-card">
        <h2>
          {WEEK_DAYS[activeDay]}: {WEEK_STATS[activeDay]} sent
        </h2>
        <div className="oa-bars">
          {WEEK_STATS.map((count, i) => {
            const active = i === activeDay;
            return (
              <button
                key={WEEK_DAYS[i]}
                type="button"
                aria-label={`${WEEK_DAYS[i]}, ${count} sent`}
                className={`tc ${active ? 'on tactile-bg-violet' : ''}`}
                style={{ '--h': `${(count / 52) * 100}%` } as React.CSSProperties}
                onClick={() => {
                  setActiveDay(i);
                  buzz('detent');
                }}
              />
            );
          })}
        </div>
        <div className="oa-days">
          {WEEK_SHORT.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
