import React from 'react';

export default function Badge({ status = 'Pending', children }) {
  const getBadgeStyle = () => {
    switch (status.toLowerCase()) {
      case 'pending':
        return {
          background: 'rgba(212, 175, 55, 0.15)',
          color: '#9E7707',
          border: '1px solid rgba(212, 175, 55, 0.4)',
        };
      case 'confirmed':
        return {
          background: 'rgba(16, 185, 129, 0.12)',
          color: '#065F46',
          border: '1px solid rgba(16, 185, 129, 0.3)',
        };
      case 'cancelled':
      case 'rejected':
        return {
          background: 'rgba(239, 68, 68, 0.12)',
          color: '#991B1B',
          border: '1px solid rgba(239, 68, 68, 0.3)',
        };
      default:
        return {
          background: '#E6F2F4',
          color: '#103A42',
          border: '1px solid #103A42',
        };
    }
  };

  const style = getBadgeStyle();

  return (
    <span
      style={style}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shadow-xs"
    >
      <span
        style={{ backgroundColor: style.color }}
        className="w-2 h-2 rounded-full animate-pulse"
      />
      {children || status}
    </span>
  );
}
