import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/App';
import { AuthProvider } from './app/core/auth/AuthProvider';
import './styles/styles.css';
import './styles/public-theme.css';

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <RouterProvider router={router} future={{ v7_startTransition: true }} />
  </AuthProvider>,
);
