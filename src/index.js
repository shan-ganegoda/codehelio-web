import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// The chat inbox for the team lives at /admin and is loaded only there.
const Admin = React.lazy(() => import('./admin/Admin'));
const isAdminPage = window.location.pathname.replace(/\/+$/, '') === '/admin';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {isAdminPage ? (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>
);
