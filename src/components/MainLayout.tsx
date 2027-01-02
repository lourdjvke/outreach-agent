import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useOutreach, useScrollMemory } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';
import { Icon } from './Icon';
import { PaywallSheet } from './PaywallSheet';
import { UpdatePromptSheet } from './UpdatePromptSheet';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Today',
  '/jobs': 'Jobs',
  '/email': 'Email',
  '/portfolio': 'Portfolio',
  '/dms': 'Portfolio',
  '/whatsapp': 'WhatsApp',
  '/settings': 'Settings',
};

const NAV_ROUTES = [
  { to: '/', label: 'Today', icon: 'home', end: true },
  { to: '/jobs', label: 'Jobs', icon: 'work', end: false },
  { to: '/email', label: 'Email', icon: 'mail', end: false },
  { to: '/portfolio', label: 'Portfolio', icon: 'portfolio', end: false },
  { to: '/whatsapp', label: 'WhatsApp', icon: 'chat', end: false },
];

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    paused,
    togglePause,
    fallbackItem,
    setFallbackItem,
    plan,
    paywallState,
    closePaywall,
    latestRelease,
    installedVersion,
    showUpdatePrompt,
    dismissUpdatePrompt,
  } = useOutreach();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [lastAppPath, setLastAppPath] = useState('/');
  const [fabCollapsed, setFabCollapsed] = useState(false);

  const fullFabText = paused ? 'Resume agent' : 'Pause agent';
  const [visibleChars, setVisibleChars] = useState(fullFabText.length);

  useScrollMemory();

  useEffect(() => {
    if (location.pathname !== '/settings') {
      setLastAppPath(location.pathname);
    }
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setFabCollapsed((prev) => {
        if (!prev && y > 40) return true;
        if (prev && y < 14) return false;
        return prev;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!fabCollapsed) setVisibleChars(fullFabText.length);
  }, [fullFabText, fabCollapsed]);

  useEffect(() => {
    const target = fabCollapsed ? 0 : fullFabText.length;
    if (visibleChars === target) return;
    const timer = window.setTimeout(() => {
      setVisibleChars((prev) =>
        fabCollapsed ? Math.max(0, prev - 1) : Math.min(fullFabText.length, prev + 1)
      );
    }, fabCollapsed ? 22 : 24);
    return () => window.clearTimeout(timer);
  }, [fabCollapsed, visibleChars, fullFabText.length]);

  const title = ROUTE_TITLES[location.pathname] ?? 'Today';
  const onSettings = location.pathname === '/settings';

  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, [location.pathname]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (fallbackItem && !dlg.open) dlg.showModal();
    else if (!fallbackItem && dlg.open) dlg.close();
  }, [fallbackItem]);

  const handleSettingsToggle = () => {
    buzz('detent');
    if (onSettings) navigate(lastAppPath || '/');
    else {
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
            <Icon name="settings" size={20} />
          </button>
        </header>
        <Outlet />
      </main>
      <button
        id="fab"
        type="button"
        aria-label={fullFabText}
        className={`tc tactile-bg-coral ${fabCollapsed ? 'is-collapsed' : ''}`}
        onClick={togglePause}
      >
        <Icon name={paused ? 'play_arrow' : 'pause'} size={20} />
        <span className="fab-label">{fullFabText.slice(0, visibleChars)}</span>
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
            <Icon name={item.icon} size={20} />
            <em>{item.label}</em>
          </NavLink>
        ))}
      </nav>
      <dialog ref={dialogRef} className="oa-dialog" onClose={() => setFallbackItem(null)}>
        {fallbackItem && (
          <div className="sheet">
            <h2>{fallbackItem.title}</h2>
            <small>{fallbackItem.meta}</small>
            <p>{fallbackItem.detail}</p>
            <form method="dialog">
              <button type="submit" style={{ width: '100%', height: 48, fontWeight: 700 }}>
                Close
              </button>
            </form>
          </div>
        )}
      </dialog>
      <UpdatePromptSheet
        open={showUpdatePrompt}
        release={latestRelease}
        installedVersionName={installedVersion.versionName}
        installedVersionCode={installedVersion.versionCode}
        onClose={dismissUpdatePrompt}
      />
      <PaywallSheet
        open={Boolean(plan?.enforcementEnabled && paywallState.open)}
        plan={plan}
        reason={paywallState.reason}
        featureLabel={paywallState.featureLabel}
        onClose={closePaywall}
      />
    </div>
  );
}
