import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import ClientSpace from './components/ClientSpace';
import AgentSpace from './components/AgentSpace';
import AdminSpace from './components/AdminSpace';
import SlickpayCheckout from './components/SlickpayCheckout';

function AppContent() {
  const { currentSpace, notifications } = useApp();
  const [toasts, setToasts] = React.useState([]);
  const prevLength = React.useRef(notifications?.length || 0);

  React.useEffect(() => {
    if (notifications && notifications.length > prevLength.current) {
      const newItems = notifications.slice(prevLength.current);
      newItems.forEach(item => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, title: item.title, body: item.body, type: item.type || 'info' }]);
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== id));
        }, 4500);
      });
    }
    if (notifications) {
      prevLength.current = notifications.length;
    }
  }, [notifications]);

  return (
    <>
      {currentSpace === 'landing' && <LandingPage />}
      {currentSpace === 'auth' && <AuthPage />}
      {currentSpace === 'client' && <ClientSpace />}
      {currentSpace === 'agent' && <AgentSpace />}
      {currentSpace === 'admin' && <AdminSpace />}
      {currentSpace === 'slickpay-checkout' && <SlickpayCheckout />}

      {/* Real-time Global Toast alerts */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast-card ${toast.type}`} style={{ direction: 'rtl', textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold' }}>
              <span style={{ fontSize: '1.1rem' }}>
                {toast.type === 'success' ? '🎉' : toast.type === 'warning' ? '⚠️' : toast.type === 'danger' ? '🚨' : '🔔'}
              </span>
              <span>{toast.title}</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: '0.2rem' }}>{toast.body}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
