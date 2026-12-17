'use client';

import React from 'react';
import { Calendar, Bell, Menu } from 'lucide-react';
import { formatDate } from '@/lib/design-tokens';

interface DashboardHeaderProps {
  title?: string;
  subtitle?: string;
  onMenuToggle?: () => void;
}

export function DashboardHeader({
  title = 'Dashboard Overview',
  subtitle = 'Selamat datang di Panel Pengelola Laundry Ku',
  onMenuToggle,
}: DashboardHeaderProps) {
  const currentDateFormatted = formatDate(new Date());

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Toggle Button */}
        {onMenuToggle && (
          <button
            type="button"
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Buka Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div>
          <h1 className="text-sm sm:text-base font-semibold text-slate-900 leading-tight">{title}</h1>
          <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Date Badge */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{currentDateFormatted}</span>
        </div>

        {/* Notification Icon */}
        <button
          type="button"
          className="relative p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
          aria-label="Notifikasi"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-600" />
        </button>
      </div>
    </header>
  );
}
