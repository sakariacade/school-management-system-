import React from 'react';
import { getStatusColor } from '../../utils/helpers';

const StatusBadge = ({ status, text, size = 'sm' }) => {
  if (!status && !text) return null;
  const label = text || status;
  const colorClasses = getStatusColor(status || text);

  const sizeClass = size === 'xs'
    ? 'px-2 py-0.5 text-[10px]'
    : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border shadow-sm capitalize transition-colors ${colorClasses} ${sizeClass}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      <span>{label}</span>
    </span>
  );
};

export default StatusBadge;
