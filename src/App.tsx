import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MainLayout } from './components/MainLayout';
import { OnboardingLayout } from './components/OnboardingLayout';
import { OutreachProvider, useOutreach } from './context/OutreachContext';
import { PortfolioPage } from './pages/PortfolioPage';
import { EmailPage } from './pages/EmailPage';
import { JobsPage } from './pages/JobsPage';
import { LegalPage } from './pages/LegalPage';
import { LoginPage } from './pages/LoginPage';
import { OnboardingCvPage } from './pages/OnboardingCvPage';
import { OnboardingDreamHirePage } from './pages/OnboardingDreamHirePage';
import { OnboardingGeneratingPage } from './pages/OnboardingGeneratingPage';
import { OnboardingGoalPage } from './pages/OnboardingGoalPage';
import { OnboardingNichePage } from './pages/OnboardingNichePage';
import { PermissionsPage } from './pages/PermissionsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TestConnectorsPage } from './pages/TestConnectorsPage';
import { TodayPage } from './pages/TodayPage';
import { WhatsAppPage } from './pages/WhatsAppPage';
import { polyClip } from './utils/geometry';

function AuthGateLoader() {
  return (
    <div className="auth-gate-loader" role="status" aria-label="Loading">
      <div
        className="auth-gate-blob tc tactile-bg-violet"
        style={{ clipPath: polyClip(4, 0.16) }}
      />
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { user, authLoading, onboarded, canFinishOnboarding } = useOutreach();
  if (authLoading) return <AuthGateLoader />;
  if (!user || !onboarded) {
    return (
      <Navigate
        to={canFinishOnboarding ? '/onboarding/generating' : '/onboarding/goal'}
        replace
      />
    );
  }
  return children;
}

function OnboardingEntryRedirect() {
  const { user, authLoading, onboarded, canFinishOnboarding } = useOutreach();
  if (authLoading) return <AuthGateLoader />;
  if (user && onboarded) return <Navigate to="/" replace />;
  return (
    <Navigate
      to={canFinishOnboarding ? '/onboarding/generating' : '/onboarding/goal'}
      replace
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <OutreachProvider>
          <Routes>
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/permissions" element={<PermissionsPage mode="standalone" />} />
            <Route path="/test-connectors" element={<RequireAuth><TestConnectorsPage /></RequireAuth>} />
            <Route path="/onboarding/permissions" element={<PermissionsPage mode="onboarding" />} />
            <Route path="/onboarding" element={<OnboardingLayout />}>
              <Route index element={<OnboardingEntryRedirect />} />
              <Route path="goal" element={<OnboardingGoalPage />} />
              <Route path="niche" element={<OnboardingNichePage />} />
              <Route path="dream-hire" element={<OnboardingDreamHirePage />} />
              <Route path="cv" element={<OnboardingCvPage />} />
              <Route path="generating" element={<OnboardingGeneratingPage />} />
            </Route>
            <Route
              path="/"
              element={
                <RequireAuth>
                  <MainLayout />
                </RequireAuth>
              }
            >
              <Route index element={<TodayPage />} />
              <Route path="jobs" element={<JobsPage />} />
              <Route path="email" element={<EmailPage />} />
              <Route path="portfolio" element={<PortfolioPage />} />
              <Route path="dms" element={<Navigate to="/portfolio" replace />} />
              <Route path="whatsapp" element={<WhatsAppPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<OnboardingEntryRedirect />} />
          </Routes>
        </OutreachProvider>
      </HashRouter>
    </ErrorBoundary>
  );
}
