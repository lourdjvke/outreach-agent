import { useOutreach } from '../context/OutreachContext';

export function DmsPage() {
  const { dms, openItemSheet } = useOutreach();

  return (
    <section className="oa-view" aria-label="DMs">
      <div className="oa-card">
        <h2 className="tactile-color-blue">Outbound DMs</h2>
        {dms.length === 0 ? (
          <p className="oa-empty-card">
            No outbound DMs logged yet. Messages sent or queued by your agent on LinkedIn, X, or Instagram appear here.
          </p>
        ) : (
          <div className="oa-list">
            {dms.map((dm) => {
              const status = dm.replied ? 'Replied' : dm.status || 'Sent';
              const bg = dm.replied ? '#a9ecd4' : '#c9c3fb';
              const meta = `${dm.platform || 'DM'} · ${status}`;
              return (
                <button
                  key={dm.id}
                  type="button"
                  className="oa-row"
                  onClick={(e) =>
                    openItemSheet(e.currentTarget, {
                      id: dm.id,
                      icon: 'forum',
                      title: dm.title,
                      meta,
                      bg,
                      detail: dm.detail || 'Logged by your outreach agent.',
                    })
                  }
                >
                  <span className="oa-dot ms" style={{ background: bg }}>
                    forum
                  </span>
                  <span className="oa-row-text">
                    <b>{dm.title}</b>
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
