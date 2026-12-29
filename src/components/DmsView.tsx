import { DMS_DATA, type OutreachItem } from '../types/outreach';

interface DmsViewProps {
  onOpenSheet: (source: HTMLElement, item: OutreachItem) => void;
}

export function DmsView({ onOpenSheet }: DmsViewProps) {
  return (
    <section className="oa-view is-two-col" aria-label="DMs">
      <div className="oa-card">
        <h2 className="tactile-color-blue">Outbound DMs</h2>
        <div className="oa-list">
          {DMS_DATA.map((dm) => (
            <button
              key={dm.id}
              type="button"
              className="oa-row"
              onClick={(e) => onOpenSheet(e.currentTarget, dm)}
            >
              <span className="oa-dot ms" style={{ background: dm.bg }}>
                {dm.icon}
              </span>
              <span>
                <b>{dm.title}</b>
                <small>{dm.meta}</small>
              </span>
              <span className="ms">chevron_right</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
