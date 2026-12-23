import {
  createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, ScrollRestoration,
} from 'react-router-dom';
import { useAuth } from './core/auth/AuthProvider';
import { paths } from './core/paths';
import { AnalyticsPage } from './features/analytics/AnalyticsPage';
import { AuthPage } from './features/auth/AuthPage';
import { DashboardHome } from './features/dashboard/pages/dashboard-home/DashboardHome';
import { LandingPage } from './features/landing/LandingPage';
import { CreateTestPage } from './features/mock-tests/pages/CreateTestPage';
import { MockTestsPage } from './features/mock-tests/pages/MockTestsPage';
import { TakeTestPage } from './features/mock-tests/pages/TakeTestPage';
import { TestResultPage } from './features/mock-tests/pages/TestResultPage';
import { NotebookDetailPage } from './features/notebook/pages/notebook-detail/NotebookDetailPage';
import { NewNotebookPage } from './features/notebook/pages/notebook-list/NewNotebookPage';
import { NotebookListPage } from './features/notebook/pages/notebook-list/NotebookListPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { CreatePathPage } from './features/study-path/pages/CreatePathPage';
import { StudyPathPage } from './features/study-path/pages/StudyPathPage';
import { AgentEditorPage } from './features/tutor/pages/AgentEditorPage';
import { AgentsPage } from './features/tutor/pages/AgentsPage';
import { SkillsPage } from './features/tutor/pages/SkillsPage';
import { Sidebar } from './layout/sidebar/Sidebar';

function GuestRoute() {
  const { ready, user } = useAuth();
  if (!ready) return null;
  return user ? <Navigate to={paths.dashboard} replace /> : <Outlet />;
}

function PrivateRoute() {
  const { ready, user } = useAuth();
  if (!ready) return null;
  return user ? <Outlet /> : <Navigate to={paths.login} replace />;
}

function DashboardLayout() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <Outlet />
    </div>
  );
}

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<><Outlet /><ScrollRestoration /></>}>
      <Route path={paths.home} element={<LandingPage />} />
      <Route element={<GuestRoute />}>
        <Route path={paths.login} element={<AuthPage key="login" />} />
        <Route path={paths.register} element={<AuthPage key="register" isRegistration />} />
      </Route>
      <Route element={<PrivateRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path={paths.dashboard} element={<DashboardHome />} />
          <Route path={paths.notebooks} element={<NotebookListPage />} />
          <Route path={paths.newNotebook} element={<NewNotebookPage />} />
          <Route path={paths.tutor} element={<AgentsPage />} />
          <Route path={paths.newAgent} element={<AgentEditorPage />} />
          <Route path={paths.agent(':agentId')} element={<AgentEditorPage />} />
          <Route path={paths.skills} element={<SkillsPage />} />
          <Route path={paths.mockTests} element={<MockTestsPage />} />
          <Route path={paths.newMockTest} element={<CreateTestPage />} />
          <Route path={paths.testResult} element={<TestResultPage />} />
          <Route path={paths.studyPath} element={<StudyPathPage />} />
          <Route path={paths.newStudyPath} element={<CreatePathPage />} />
          <Route path={paths.analytics} element={<AnalyticsPage />} />
          <Route path={paths.settings} element={<SettingsPage />} />
        </Route>
        {/* These fill the whole screen, without the sidebar. */}
        <Route path={`${paths.notebooks}/:notebookId`} element={<NotebookDetailPage />} />
        <Route path={paths.takeTest} element={<TakeTestPage />} />
      </Route>
      <Route path="*" element={<Navigate to={paths.home} replace />} />
    </Route>,
  ),
  { future: { v7_relativeSplatPath: true } },
);
