'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingBag, TrendingUp, Sparkles, LogOut, Store, X, Tags } from 'lucide-react';

const NAV_ITEMS = [
  {
    name: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Data Order POS',
    href: '/dashboard/orders',
    icon: ShoppingBag,
  },
  {
    name: 'Kategori & Harga',
    href: '/dashboard/services',
    icon: Tags,
  },
  {
    name: 'Laporan Keuangan',
    href: '/dashboard/finance',
    icon: TrendingUp,
  },
  {
    name: 'Informasi Outlet',
    href: '/dashboard/settings',
    icon: Store,
  },
];

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ isMobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-3">
      <div>
        {/* Brand Logo & Name */}
        <div className="flex items-center justify-between px-3 pt-2 pb-[13px] mb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-base leading-tight tracking-tight">Laundry Ku</h1>
              <span className="text-[11px] font-medium text-sky-600 uppercase tracking-wider">Owner POS</span>
            </div>
          </div>

          {/* Close button for Mobile Drawer */}
          {onMobileClose && (
            <button
              type="button"
              onClick={onMobileClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>


        {/* Navigation Menu */}
        <nav className="space-y-1">
          <div className="px-3 pb-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Menu Utama
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${isActive
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Account */}
      <div className="pt-4 border-t border-slate-100 px-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 shrink-0">
              LK
            </div>
            <div className="truncate">
              <p className="text-xs font-medium text-slate-900 truncate">Laundry Ku Outlet 1</p>
              <p className="text-[10px] text-slate-400 truncate">owner@laundryku.com</p>
            </div>
          </div>
          <Link
            href="/login"
            onClick={() => {
              document.cookie = "laundry_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
            }}
            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Fixed Sticky Left) */}
      <aside className="hidden lg:flex w-[250px] shrink-0 h-screen sticky top-0 bg-white border-r border-slate-200 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile & Tablet Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onMobileClose}
          />
          {/* Slide-over Content */}
          <aside className="fixed top-0 bottom-0 left-0 w-[280px] bg-white shadow-2xl z-50 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
