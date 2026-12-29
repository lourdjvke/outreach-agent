import { useEffect, useRef, useState } from 'react';
import { DmsView } from './components/DmsView';
import { EmailView } from './components/EmailView';
import { JobsView } from './components/JobsView';
import { Onboarding } from './components/Onboarding';
import { SettingsView } from './components/SettingsView';
import { TodayView } from './components/TodayView';
import { WhatsAppView } from './components/WhatsAppView';
import {
  NAV_ITEMS,
  VIEW_TITLES,
  type CvPayload,
  type OutreachItem,
  type ViewId,
} from './types/outreach';
import { buzz } from './utils/geometry';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function App() {
  const [boarding, setBoarding] = useState(true);
  const [cv, setCv] = useState<CvPayload | null>(null);
  const [activeView, setActiveView] = useState<ViewId>(0);
  const [prevView, setPrevView] = useState<ViewId>(0);
  const [paused, setPaused] = useState(false);
  const [fallbackItem, setFallbackItem] = useState<OutreachItem | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    document.body.classList.toggle('paused', paused);
    return () => {
      document.body.classList.remove('paused');
    };
  }, [paused]);

  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, [activeView, boarding]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (fallbackItem && !dlg.open) {
      dlg.showModal();
    } else if (!fallbackItem && dlg.open) {
      dlg.close();
    }
  }, [fallbackItem]);

  const navigate = (next: ViewId) => {
    setActiveView(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
    buzz('detent');
  };

  const toggleSettings = () => {
    if (activeView === 5) {
      navigate(prevView);
    } else {
      setPrevView(activeView);
      navigate(5);
    }
  };

  const togglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      buzz(next ? 'swooshDown' : 'toggleOn');
      return next;
    });
  };

  const handleOpenSheet = (source: HTMLElement, item: OutreachItem) => {
    buzz('swooshUp');
    const safeTitle = escapeHtml(item.title);
    const safeMeta = escapeHtml(item.meta);
    const safeDetail = escapeHtml(item.detail);
    const html = `<div class="sheet"><h2>${safeTitle}</h2><small>${safeMeta}</small><p>${safeDetail}</p></div>`;

    try {
      if (window.TactileGlass?.sheet?.open) {
        window.TactileGlass.sheet.open(source, html, {
          surface: 'frosted',
          grab: true,
        });
        return;
      }
    } catch {
      // Fall through to native dialog
    }
    setFallbackItem(item);
  };

  const handleOnboardingComplete = (payload: CvPayload) => {
    setCv(payload);
    setBoarding(false);
    buzz('successCascade');
  };

  return (
    <>
      {boarding && <Onboarding onComplete={handleOnboardingComplete} />}

      <main className="oa-main">
        <header className="oa-header">
          <span>{VIEW_TITLES[activeView]}</span>
          <button
            type="button"
            className="oa-round"
            aria-label="Settings"
            aria-pressed={activeView === 5}
            onClick={toggleSettings}
          >
            <span className="ms">settings</span>
          </button>
        </header>

        {activeView === 0 && (
          <TodayView cv={cv} paused={paused} onNavigate={navigate} />
        )}
        {activeView === 1 && <JobsView onOpenSheet={handleOpenSheet} />}
        {activeView === 2 && <EmailView paused={paused} />}
        {activeView === 3 && <DmsView onOpenSheet={handleOpenSheet} />}
        {activeView === 4 && <WhatsAppView />}
        {activeView === 5 && <SettingsView />}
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
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={`tc ${active ? 'on tactile-bg-violet' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <span className="ms">{item.icon}</span>
              <em>{item.label}</em>
            </button>
          );
        })}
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
    </>
  );
}
