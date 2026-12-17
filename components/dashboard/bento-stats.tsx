import React from 'react';
import { DollarSign, PackageCheck, WashingMachine, TrendingUp } from 'lucide-react';
import { formatRupiah } from '@/lib/design-tokens';

interface BentoStatsProps {
  todayRevenue?: number;
  activeOrdersCount?: number;
  readyOrdersCount?: number;
}

export function BentoStats({
  todayRevenue = 0,
  activeOrdersCount = 0,
  readyOrdersCount = 0,
}: BentoStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      {/* Bento Card 1: Income Today */}
      <div className="card-doppelrand p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pendapatan Hari Ini
          </span>
          <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-2xl font-bold font-mono text-slate-900 tracking-tight">
            {formatRupiah(todayRevenue)}
          </div>
          <div className="flex items-center gap-1 mt-1 text-xs font-medium text-emerald-600">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Terintegrasi Database</span>
          </div>
        </div>
      </div>

      {/* Bento Card 2: Active Orders */}
      <div className="card-doppelrand p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pesanan Sedang Diproses
          </span>
          <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
            <WashingMachine className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-2xl font-bold font-mono text-slate-900 tracking-tight">
            {activeOrdersCount} <span className="text-sm font-sans font-normal text-slate-500">Order</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Status Diterima & Dicuci</p>
        </div>
      </div>

      {/* Bento Card 3: Ready for Pickup */}
      <div className="card-doppelrand p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Siap Diambil Client
          </span>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <PackageCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-2xl font-bold font-mono text-slate-900 tracking-tight">
            {readyOrdersCount} <span className="text-sm font-sans font-normal text-slate-500">Order</span>
          </div>
          <p className="text-xs text-emerald-600 font-medium mt-1">Status Selesai ( Belum diambil )</p>
        </div>
      </div>
    </div>
  );
}
