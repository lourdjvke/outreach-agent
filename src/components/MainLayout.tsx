import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useOutreach, useScrollMemory } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Today',
  '/jobs': 'Jobs',
  '/email': 'Email',
  '/dms': 'DMs',
  '/whatsapp': 'WhatsApp',
  '/settings': 'Settings',
};

const NAV_ROUTES = [
  { to: '/', label: 'Today', icon: 'home', end: true },
  { to: '/jobs', label: 'Jobs', icon: 'work', end: false },
  { to: '/email', label: 'Email', icon: 'mail', end: false },
  { to: '/dms', label: 'DMs', icon: 'forum', end: false },
  { to: '/whatsapp', label: 'WhatsApp', icon: 'chat', end: false },
];

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const {
    paused,
    togglePause,
    fallbackItem,
    setFallbackItem,
    lastAppPath,
    setLastAppPath,
  } = useOutreach();

  useScrollMemory();

  const title = ROUTE_TITLES[location.pathname] ?? 'Today';
  const onSettings = location.pathname === '/settings';

  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, [location.pathname]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (fallbackItem && !dlg.open) {
      dlg.showModal();
    } else if (!fallbackItem && dlg.open) {
      dlg.close();
    }
  }, [fallbackItem]);

  const handleSettingsToggle = () => {
    buzz('detent');
    if (onSettings) {
      navigate(lastAppPath || '/');
    } else {
      setLastAppPath(location.pathname);
      navigate('/settings');
    }
  };

  return (
    <div className="oa-shell">
      <main className="oa-main">
        <header className="oa-header">
          <span>{title}</span>
          <button
            type="button"
            className="oa-round"
            aria-label="Settings"
            aria-pressed={onSettings}
            onClick={handleSettingsToggle}
          >
            <span className="ms">settings</span>
          </button>
        </header>

        <Outlet />
      </main>

      <button
        id="fab"
        type="button"
        className="tc tactile-bg-coral"
        onClick={togglePause}
      >
        <span className="ms">{paused ? 'play_arrow' : 'pause'}</span>
        <span>{paused ? 'Resume' : 'Pause'} agent</span>
      </button>

      <nav className="oa-nav" aria-label="Sections">
        {NAV_ROUTES.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            aria-label={item.label}
            onClick={() => buzz('detent')}
            className={({ isActive }) => `tc ${isActive ? 'on tactile-bg-violet' : ''}`}
          >
            <span className="ms">{item.icon}</span>
            <em>{item.label}</em>
          </NavLink>
        ))}
      </nav>

      <dialog
        ref={dialogRef}
        className="oa-dialog"
        onClose={() => setFallbackItem(null)}
      >
        {fallbackItem && (
          <div className="sheet">
            <h2>{fallbackItem.title}</h2>
            <small>{fallbackItem.meta}</small>
            <p>{fallbackItem.detail}</p>
            <form method="dialog">
              <button
                type="submit"
                style={{ width: '100%', height: 48, fontWeight: 700 }}
              >
                Close
              </button>
            </form>
          </div>
        )}
      </dialog>
    </div>
  );
}
