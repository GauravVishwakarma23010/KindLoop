import React from 'react';
import { STATUS_META } from '../data/seedData';
import { getStatusBadgeClasses } from '../utils/format';

export default function StatusBadge({ status, compact = false }) {
  const meta = STATUS_META[status] || { label: status, short: status };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${getStatusBadgeClasses(status)}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {compact ? meta.short : meta.label}
    </span>
  );
}
