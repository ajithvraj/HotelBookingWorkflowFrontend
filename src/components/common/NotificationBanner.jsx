import React from 'react';
import { AlertTriangle, CheckCircle, Info, XCircle, X } from 'lucide-react';

export default function NotificationBanner({ message, type = 'info', onClose }) {
  if (!message) return null;

  const styles = {
    error: {
      bg: '#FFF5F5',
      border: '#FEB2B2',
      text: '#C53030',
      icon: <XCircle className="w-5 h-5 text-red-600 shrink-0" />,
    },
    warning: {
      bg: '#FFFAF0',
      border: '#FBD38D',
      text: '#9C4221',
      icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
    },
    success: {
      bg: '#F0FFF4',
      border: '#9AE6B4',
      text: '#22543D',
      icon: <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />,
    },
    info: {
      bg: '#E6F2F4',
      border: '#BEE3F8',
      text: '#174E59',
      icon: <Info className="w-5 h-5 text-teal-600 shrink-0" />,
    },
  };

  const currentStyle = styles[type] || styles.info;

  return (
    <div
      style={{
        backgroundColor: currentStyle.bg,
        borderColor: currentStyle.border,
        color: currentStyle.text,
      }}
      className="border rounded-lg p-4 my-3 flex items-start justify-between shadow-sm animate-fade-in transition-all"
    >
      <div className="flex items-start gap-3">
        {currentStyle.icon}
        <div className="text-sm font-medium leading-relaxed">{message}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 p-1 rounded-md transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
