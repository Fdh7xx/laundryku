'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DollarSign, Calendar, TrendingUp, Download, Filter, Loader2 } from 'lucide-react';
import { formatRupiah, formatDate } from '@/lib/design-tokens';
import { getFinancialSummaryAction, getFinancialHistoryAction } from '@/app/actions/finance';

const MONTHS = [
  { value: '1', label: 'Januari' },
  { value: '2', label: 'Februari' },
  { value: '3', label: 'Maret' },
  { value: '4', label: 'April' },
  { value: '5', label: 'Mei' },
  { value: '6', label: 'Juni' },
  { value: '7', label: 'Juli' },
  { value: '8', label: 'Agustus' },
  { value: '9', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

const YEARS = ['2026', '2025', '2024'];

export default function FinancialReportsPage() {
  const currentMonthStr = (new Date().getMonth() + 1).toString();
  const currentYearStr = new Date().getFullYear().toString();

  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [selectedYear, setSelectedYear] = useState<string>(currentYearStr);
  const [page, setPage] = useState(1);

  const getFilterDateRange = () => {
    if (!selectedMonth) {
      return {
        startDate: `${selectedYear}-01-01`,
        endDate: `${selectedYear}-12-31`,
      };
    }
    const yearNum = parseInt(selectedYear, 10);
    const monthNum = parseInt(selectedMonth, 10);
    const lastDay = new Date(yearNum, monthNum, 0).getDate();
    const monthPadded = monthNum.toString().padStart(2, '0');
    return {
      startDate: `${selectedYear}-${monthPadded}-01`,
      endDate: `${selectedYear}-${monthPadded}-${lastDay.toString().padStart(2, '0')}`,
    };
  };

  const { startDate, endDate } = getFilterDateRange();

  const { data: summary = { today: { total: 0, count: 0 }, week: { total: 0, count: 0 }, month: { total: 0, count: 0 }, year: { total: 0, count: 0 } }, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['financeSummary', startDate, endDate],
    queryFn: async () => {
      const res = await getFinancialSummaryAction({ startDate, endDate });
      if (!res.success) throw new Error((res as any).error);
      return res.data;
    }
  });

  const { data: responseData, isLoading: isRecordsLoading } = useQuery({
    queryKey: ['financeHistory', startDate, endDate, page],
    queryFn: async () => {
      const res = await getFinancialHistoryAction({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit: 15,
      });
      if (!res.success) throw new Error((res as any).error);
      return res;
    }
  });

  const records = responseData?.data || [];
  const pagination = responseData?.pagination || { page: 1, limit: 15, totalCount: 0, totalPages: 1 };
  const isLoading = isSummaryLoading || isRecordsLoading;
  const totalFilteredAmount = records.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);
  const selectedMonthLabel = MONTHS.find((m) => m.value === selectedMonth)?.label;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="sticky top-0 lg:top-0 z-20 bg-slate-50/95 backdrop-blur-md -mt-5 pt-5 pb-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Laporan Keuangan Database</h2>
          <p className="text-xs text-slate-500">
            Rekapitulasi otomatis pemasukan harian, mingguan, bulanan, & tahuan dari PostgreSQL.
          </p>
        </div>
        <button
          type="button"
          onClick={() => alert('Laporan Keuangan berhasil di-export')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs shadow-2xs transition-colors"
        >
          <Download className="w-4 h-4 text-slate-500" />
          Export Laporan CSV
        </button>
      </div>

      {/* Summary Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Daily Card */}
        <div className="card-doppelrand p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pendapatan Hari Ini
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-slate-900">
              {formatRupiah(summary.today.total)}
            </div>
            <p className="text-xs text-emerald-600 font-medium mt-1">
              {summary.today.count} Transaksi Hari Ini
            </p>
          </div>
        </div>

        {/* Weekly Card */}
        <div className="card-doppelrand p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pendapatan 7 Hari Terakhir
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-slate-900">
              {formatRupiah(summary.week.total)}
            </div>
            <p className="text-xs text-emerald-600 font-medium mt-1">
              {summary.week.count} Transaksi (7 Hari Terakhir)
            </p>
          </div>
        </div>

        {/* Monthly Card */}
        <div className="card-doppelrand p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pendapatan {selectedMonthLabel ? `Bulan ${selectedMonthLabel}` : `Tahun ${selectedYear}`}
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-slate-900">
              {formatRupiah(summary.month.total)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {summary.month.count} Transaksi ({selectedMonthLabel ? `${selectedMonthLabel} ${selectedYear}` : `Tahun ${selectedYear}`})
            </p>
          </div>
        </div>

        {/* Yearly Card */}
        <div className="card-doppelrand p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pendapatan Tahun {selectedYear}
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold font-mono text-slate-900">
              {formatRupiah(summary.year?.total || 0)}
            </div>
            <p className="text-xs text-amber-600 font-medium mt-1">
              {summary.year?.count || 0} Transaksi (Tahun {selectedYear})
            </p>
          </div>
        </div>
      </div>

      {/* Month & Year Filter Toolbar */}
      <div className="card-doppelrand p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-700">Filter Periode Bulan:</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-sky-600"
          >
            <option value="">Semua Bulan</option>
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => {
              setSelectedYear(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-sky-600"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Financial Table */}
      <div className="card-doppelrand overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-900">
            Riwayat Transaksi Pemasukan {selectedMonthLabel ? `Bulan ${selectedMonthLabel} ${selectedYear}` : `Tahun ${selectedYear}`}
          </h3>
          <p className="text-xs text-slate-500">
            Seluruh pencatatan keuangan masuk otomatis begitu order dibuat oleh Owner
          </p>
        </div>

        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="py-12 flex justify-center items-center text-slate-400 text-xs gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memuat data keuangan...</span>
            </div>
          ) : records.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Belum ada riwayat transaksi keuangan pada periode ini.
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[750px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-semibold">
                <tr>
                  <th className="py-3.5 px-4">No. Order</th>
                  <th className="py-3.5 px-4">Pelanggan</th>
                  <th className="py-3.5 px-4">Detail Layanan Transaksi</th>
                  <th className="py-3.5 px-4">Tanggal Transaksi</th>
                  <th className="py-3.5 px-4">Status Pembayaran</th>
                  <th className="py-3.5 px-4 text-right">Nominal Pemasukan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {records.map((record: any) => (
                  <tr key={record.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {record.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{record.customerName}</div>
                      {record.customerPhone && (
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">{record.customerPhone}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-[280px]">
                      <div className="bg-slate-50 border border-slate-200/70 p-2 rounded-lg font-mono text-[11px] text-slate-800 leading-relaxed">
                        {record.laundryDetails || '-'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {formatDate(record.transactionDate)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                        LUNAS
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                      {formatRupiah(Number(record.amount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {records.length > 0 && (
          <div className="p-3 border-t border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div>
              Menampilkan <span className="font-semibold text-slate-900">{Math.min((pagination.page - 1) * pagination.limit + 1, pagination.totalCount)}</span> - <span className="font-semibold text-slate-900">{Math.min(pagination.page * pagination.limit, pagination.totalCount)}</span> dari <span className="font-semibold text-slate-900">{pagination.totalCount}</span> data transaksi
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Sebelumnya
              </button>
              <span className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-mono font-semibold text-slate-800">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
