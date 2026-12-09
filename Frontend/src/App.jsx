import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { PracticeProvider, usePractice } from './context/PracticeContext';
import Navbar from './components/common/Navbar';
import UpgradePromptModal from './components/common/UpgradePromptModal';
import AppRoutes from './routes/AppRoutes';

function ToastStack() {
  const { toasts } = usePractice();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast-item">
          <CheckCircle2 className="icon-sm" style={{ color: '#8ad4b8' }} />
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PracticeProvider>
          <div className="app-shell">
            <Navbar />
            <main className="app-main">
              <AppRoutes />
            </main>
            <UpgradePromptModal />
            <ToastStack />
          </div>
        </PracticeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
