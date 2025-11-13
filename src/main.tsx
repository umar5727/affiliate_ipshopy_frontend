import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { CreatorSettingsProvider } from './contexts/CreatorSettingsContext';
import { router } from './router';

import './styles/global.css';

ReactDOM.createRoot(document.getElementById('app') as HTMLElement).render(
  <React.StrictMode>
    <ToastProvider>
      <CreatorSettingsProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </CreatorSettingsProvider>
    </ToastProvider>
  </React.StrictMode>,
);

