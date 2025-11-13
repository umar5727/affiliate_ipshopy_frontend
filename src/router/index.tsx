import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { HomePage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { LinksPage } from '../pages/LinksPage';
import { PaymentsPage } from '../pages/PaymentsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminControlsPage } from '../pages/admin/AdminControlsPage';
import { AdminCreatorsPage } from '../pages/admin/AdminCreatorsPage';
import { AdminCommissionsPage } from '../pages/admin/AdminCommissionsPage';
import { AdminPaymentsPage } from '../pages/admin/AdminPaymentsPage';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { PublicRoute } from '../components/PublicRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    element: (
      <ProtectedRoute requiredRole="affiliate">
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/home', element: <HomePage /> },
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/links', element: <LinksPage /> },
      { path: '/payments', element: <PaymentsPage /> },
    ],
  },
  {
    path: '/ip/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminLoginPage /> },
      { path: 'login', element: <AdminLoginPage /> },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute requiredRole="admin" redirectTo="/ip/admin/login">
            <AdminDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'creators',
        element: (
          <ProtectedRoute requiredRole="admin" redirectTo="/ip/admin/login">
            <AdminCreatorsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'commissions',
        element: (
          <ProtectedRoute requiredRole="admin" redirectTo="/ip/admin/login">
            <AdminCommissionsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'payments',
        element: (
          <ProtectedRoute requiredRole="admin" redirectTo="/ip/admin/login">
            <AdminPaymentsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'settings',
        element: (
          <ProtectedRoute requiredRole="admin" redirectTo="/ip/admin/login">
            <AdminControlsPage />
          </ProtectedRoute>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);

