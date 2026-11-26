import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
  }, []);

  const icons = {
    success: '',
    error:   '',
    info:    '',
    warning: '',
  };

  const colors = {
    success: 'bg-emerald-500',
    error:   'bg-red-500',
    info:    'bg-primary-500',
    warning: 'bg-amber-500',
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`toast-in flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-lg text-sm font-medium min-w-[260px] ${colors[t.type]}`}
          >
            <span className="w-5 h-5 bg-white/30 rounded-full flex items-center justify-center text-xs font-bold">{icons[t.type]}</span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
