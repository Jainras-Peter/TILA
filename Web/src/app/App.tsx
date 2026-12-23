import {
  createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, ScrollRestoration,
} from 'react-router-dom';
import { useAuth } from './core/auth/AuthProvider';
import { AuthPage } from './features/auth/AuthPage';
import { DashboardHome } from './features/dashboard/pages/dashboard-home/DashboardHome';
import { LandingPage } from './features/landing/LandingPage';
import { NotebookDetailPage } from './features/notebook/pages/notebook-detail/NotebookDetailPage';
import { NewNotebookPage } from './features/notebook/pages/notebook-list/NewNotebookPage';
import { NotebookListPage } from './features/notebook/pages/notebook-list/NotebookListPage';
import { Sidebar } from './layout/sidebar/Sidebar';

function GuestRoute() {
  const { ready, user } = useAuth();
  if (!ready) return null;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

function DashboardLayout() {
  const { ready, user } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/auth/login" replace />;

  return (
    <div className="flex min-h-screen flex-col bg-tila-app text-slate-900 md:flex-row">
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<><Outlet /><ScrollRestoration /></>}>
      <Route path="/" element={<LandingPage />} />
      <Route element={<GuestRoute />}>
        <Route path="/auth/login" element={<AuthPage key="login" />} />
        <Route path="/auth/register" element={<AuthPage key="register" isRegistration />} />
      </Route>
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardHome />} />
        <Route path="notebooks" element={<NotebookListPage />} />
        <Route path="notebooks/new" element={<NewNotebookPage />} />
        <Route path="notebooks/:notebookId" element={<NotebookDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>,
  ),
  { future: { v7_relativeSplatPath: true } },
);
