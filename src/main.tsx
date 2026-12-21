import { PrepZenDataProvider } from './context/PrepZenDataContext';
import { AuthProvider } from './context/AuthContext';
import { PrepZenV5 } from './components/PrepZenV5';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <PrepZenDataProvider>
      <PrepZenV5 legacyTracker={<App />} />
          </PrepZenDataProvider>
    </AuthProvider>
  </React.StrictMode>
);
