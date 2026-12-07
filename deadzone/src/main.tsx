// Global error trap
window.onerror = function (message, source, lineno, colno, error) {
  const root = document.getElementById('root');
  if (root) {
    root.innerHTML += `<div style="color: red; border: 1px solid red; padding: 10px; margin-top: 10px; background: rgba(0,0,0,0.8);">
      <strong>CRITICAL STARTUP ERROR:</strong><br>
      ${message}<br>
      ${source}:${lineno}:${colno}<br>
      ${error ? error.stack : ''}
    </div>`;
  }
};

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import ErrorBoundary from './components/ui/ErrorBoundary.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
