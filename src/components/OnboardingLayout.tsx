import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useScrollMemory } from '../context/OutreachContext';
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

  useEffect(() => {
    window.TactileGlass?.hydrateTactileColors?.(document);
  }, [location.pathname]);

  return (
    <div className="ob-page-shell">
      <OnboardingProgress target={target} />
      <Outlet />
    </div>
  );
}
