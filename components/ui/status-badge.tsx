import React from 'react';
import { ORDER_STATUS_CONFIG, OrderStatus } from '@/lib/design-tokens';

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
  showDot?: boolean;
}

export function StatusBadge({ status, className = '', showDot = true }: StatusBadgeProps) {
  const config = ORDER_STATUS_CONFIG[status] || ORDER_STATUS_CONFIG.DITERIMA;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${className}`}
      style={{
        backgroundColor: config.badgeBg,
        color: config.badgeFg,
      }}
    >
      {showDot && (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0 animate-pulse"
          style={{ backgroundColor: config.badgeFg }}
        />
      )}
      {config.label}
    </span>
  );
}
