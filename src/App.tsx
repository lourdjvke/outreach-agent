import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/MainLayout';
import { OnboardingLayout } from './components/OnboardingLayout';
import { OutreachProvider, useOutreach } from './context/OutreachContext';
import { DmsPage } from './pages/DmsPage';
import { EmailPage } from './pages/EmailPage';
import { JobsPage } from './pages/JobsPage';
import { OnboardingCvPage } from './pages/OnboardingCvPage';
import { OnboardingGeneratingPage } from './pages/OnboardingGeneratingPage';
import { OnboardingGoalPage } from './pages/OnboardingGoalPage';
import { OnboardingNichePage } from './pages/OnboardingNichePage';
import { SettingsPage } from './pages/SettingsPage';
import { TodayPage } from './pages/TodayPage';
import { WhatsAppPage } from './pages/WhatsAppPage';

function RequireOnboarding({ children }: { children: React.ReactElement }) {
  const { onboarded } = useOutreach();
  if (!onboarded) {
    return <Navigate to="/onboarding/goal" replace />;
  }
  return children;
}

export default function App() {
  return (
    <HashRouter>
      <OutreachProvider>
        <Routes>
          <Route path="/onboarding" element={<OnboardingLayout />}>
            <Route index element={<Navigate to="goal" replace />} />
            <Route path="goal" element={<OnboardingGoalPage />} />
            <Route path="niche" element={<OnboardingNichePage />} />
            <Route path="cv" element={<OnboardingCvPage />} />
            <Route path="generating" element={<OnboardingGeneratingPage />} />
          </Route>

          <Route
            path="/"
            element={
              <RequireOnboarding>
                <MainLayout />
              </RequireOnboarding>
            }
          >
            <Route index element={<TodayPage />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="email" element={<EmailPage />} />
            <Route path="dms" element={<DmsPage />} />
            <Route path="whatsapp" element={<WhatsAppPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/onboarding/goal" replace />} />
        </Routes>
      </OutreachProvider>
    </HashRouter>
  );
}
