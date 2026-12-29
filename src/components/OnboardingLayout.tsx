import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useScrollMemory } from '../context/OutreachContext';
import { buzz } from '../utils/geometry';
import { OnboardingProgress } from './OnboardingProgress';

const STEP_PROGRESS: Record<string, number> = {
  '/onboarding/goal': 0.1,
  '/onboarding/niche': 0.34,
  '/onboarding/dream-hire': 0.56,
  '/onboarding/cv': 0.78,
  '/onboarding/generating': 1,
};

export function OnboardingLayout() {
  const location = useLocation();
  useScrollMemory();

  const target = STEP_PROGRESS[location.pathname] ?? 0.1;
  const showLoginFooter = location.pathname !== '/onboarding/generating';

  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, [location.pathname]);

  return (
    <div className="ob-page-shell">
      <OnboardingProgress target={target} />
      <Outlet />
      {showLoginFooter && (
        <footer className="ob-login-footer">
          <Link
            to="/login"
            className="ob-login-link"
            onClick={() => buzz('detent')}
          >
            Log in
          </Link>
        </footer>
      )}
    </div>
  );
}
