'use client';

import React from 'react';
import { Check, WashingMachine, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { ORDER_STATUS_CONFIG, OrderStatus } from '@/lib/design-tokens';

interface OrderStatusStepperProps {
  currentStatus: OrderStatus;
  onStatusChange?: (newStatus: OrderStatus) => void;
  disabled?: boolean;
}

const STEPS: { status: OrderStatus; label: string; icon: any }[] = [
  { status: 'DITERIMA', label: 'Diterima', icon: Sparkles },
  { status: 'DICUCI', label: 'Dicuci', icon: WashingMachine },
  { status: 'SELESAI', label: 'Selesai', icon: CheckCircle2 },
  { status: 'TRANSAKSI_DIAKHIRI', label: 'Diakhiri', icon: Check },
];

export function OrderStatusStepper({
  currentStatus,
  onStatusChange,
  disabled = false,
}: OrderStatusStepperProps) {
  const currentConfig = ORDER_STATUS_CONFIG[currentStatus];
  const currentIndex = currentConfig.stepIndex;

  return (
    <div className="space-y-4">
      {/* Visual Stepper Pills */}
      <div className="grid grid-cols-4 gap-2">
        {STEPS.map((step, idx) => {
          const config = ORDER_STATUS_CONFIG[step.status];
          const isCurrent = currentStatus === step.status;
          const isPassed = config.stepIndex <= currentIndex;
          const Icon = step.icon;

          return (
            <button
              key={step.status}
              type="button"
              disabled={disabled}
              onClick={() => onStatusChange && onStatusChange(step.status)}
              className={`p-2.5 rounded-xl border text-left transition-all relative ${
                isCurrent
                  ? 'bg-white border-sky-500 shadow-xs ring-2 ring-sky-500/20'
                  : isPassed
                  ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  : 'bg-slate-50/50 border-slate-200 opacity-60 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    backgroundColor: isPassed ? config.badgeBg : '#F1F5F9',
                    color: isPassed ? config.badgeFg : '#64748B',
                  }}
                >
                  {config.stepIndex}
                </span>
                <Icon
                  className="w-4 h-4"
                  style={{ color: isPassed ? config.badgeFg : '#94A3B8' }}
                />
              </div>
              <p className="text-xs font-bold text-slate-900 leading-none">{step.label}</p>
            </button>
          );
        })}
      </div>

      {/* Description Banner */}
      <div
        className="p-3 rounded-lg text-xs font-medium flex items-center justify-between border"
        style={{
          backgroundColor: currentConfig.badgeBg,
          borderColor: `${currentConfig.badgeFg}30`,
          color: currentConfig.badgeFg,
        }}
      >
        <span>{currentConfig.description}</span>
      </div>
    </div>
  );
}
