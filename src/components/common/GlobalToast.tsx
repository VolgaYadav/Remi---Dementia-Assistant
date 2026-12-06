import React from 'react';
import { AlertTriangle, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const GlobalToast: React.FC = () => {
  const { activeNotificationToast, clearNotificationToast } = useApp();

  if (!activeNotificationToast) return null;

  return (
    <div
      id="global-notification-toast"
      className={`fixed bottom-6 right-6 z-50 max-w-md p-4 rounded-2xl shadow-2xl border flex items-center justify-between gap-3 animate-in slide-in-from-bottom-5 duration-200 ${
        activeNotificationToast.type === 'alert'
          ? 'bg-rose-900 text-white border-rose-600'
          : activeNotificationToast.type === 'success'
          ? 'bg-teal-900 text-white border-teal-500'
          : 'bg-slate-900 text-white border-slate-700'
      }`}
      role="alert"
    >
      <div className="flex items-center gap-3">
        {activeNotificationToast.type === 'alert' ? (
          <AlertTriangle className="w-6 h-6 text-rose-400 flex-shrink-0 animate-bounce" />
        ) : (
          <Sparkles className="w-6 h-6 text-teal-400 flex-shrink-0" />
        )}
        <p className="text-xs sm:text-sm font-bold leading-snug">
          {activeNotificationToast.message}
        </p>
      </div>
      <button
        onClick={clearNotificationToast}
        className="text-white/70 hover:text-white text-xs font-black p-1 hover:bg-white/10 rounded-lg cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
