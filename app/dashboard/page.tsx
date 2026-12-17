'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PlusCircle, Printer, ExternalLink, ArrowRight, RefreshCw, Loader2 } from 'lucide-react';
import { BentoStats } from '@/components/dashboard/bento-stats';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatRupiah, formatDate, OrderStatus, ORDER_STATUS_CONFIG } from '@/lib/design-tokens';
import { ReceiptModal } from '@/components/orders/receipt-modal';
import { getOrdersListAction } from '@/app/actions/orders';
import { getFinancialSummaryAction } from '@/app/actions/finance';

export default function DashboardOverviewPage() {
  const queryClient = useQueryClient();
  const [selectedPrintOrder, setSelectedPrintOrder] = useState<any | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const { data: orders = [], isLoading: isOrdersLoading, isFetching: isOrdersFetching } = useQuery({
    queryKey: ['orders', '', 'ALL'],
    queryFn: async () => {
      const res = await getOrdersListAction({ search: '', status: 'ALL' });
      if (!res.success) throw new Error((res as any).error);
      return res.data || [];
    }
  });

  const { data: summary = { today: { total: 0 }, week: { total: 0 }, month: { total: 0 } }, isLoading: isSummaryLoading, isFetching: isSummaryFetching } = useQuery({
    queryKey: ['financeSummary'],
    queryFn: async () => {
      const res = await getFinancialSummaryAction();
      if (!res.success) throw new Error((res as any).error);
      return res.data;
    }
  });

  const financialStats = {
    today: summary.today.total,
    week: summary.week.total,
    month: summary.month.total,
  };

  const isLoading = isOrdersLoading || isSummaryLoading;
  const isFetching = isOrdersFetching || isSummaryFetching;

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    queryClient.invalidateQueries({ queryKey: ['financeSummary'] });
  };

  const activeOrdersCount = orders.filter(
    (o: any) => o.status === 'DITERIMA' || o.status === 'DICUCI'
  ).length;

  const readyOrdersCount = orders.filter((o: any) => o.status === 'SELESAI').length;

  const filteredOrders = orders.filter((order: any) => {
    if (filterStatus === 'ALL') return true;
    return order.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner / Sticky Header Bar */}
      <div className="sticky top-0 lg:top-0 z-20 bg-slate-50/95 backdrop-blur-md -mt-5 pt-5 pb-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Ringkasan Operasional</h2>
          <p className="text-xs text-slate-500">
            Pantau transaksi aktif, cetak struk, dan pembaruan status laundry
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/dashboard/orders/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Buat Transaksi
          </Link>
        </div>
      </div>

      {/* Bento Stats connected to DB */}
      <BentoStats
        todayRevenue={financialStats.today}
        activeOrdersCount={activeOrdersCount}
        readyOrdersCount={readyOrdersCount}
      />

      {/* Recent Orders Section */}
      <div className="card-doppelrand overflow-hidden">
        {/* Table Header Controls */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Transaksi Terbaru</h3>
            <p className="text-xs text-slate-500">Riwayat pesanan tersimpan secara permanen di database</p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Filter Status Pills */}
            <div className="inline-flex rounded-lg p-1 bg-slate-100 border border-slate-200 text-xs">
              {['ALL', 'DITERIMA', 'DICUCI', 'SELESAI'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${filterStatus === st
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  {st === 'ALL' ? 'Semua' : ORDER_STATUS_CONFIG[st as OrderStatus]?.label || st}
                </button>
              ))}
            </div>

            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:text-sky-700 ml-2"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="py-12 flex justify-center items-center text-slate-400 text-xs gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
              <span>Memuat data dari database...</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Belum ada transaksi laundry di database. Klik &quot;Order Laundry Baru&quot; untuk menambahkan.
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-semibold">
                <tr>
                  <th className="py-3 px-4">No. Order</th>
                  <th className="py-3 px-4">Pelanggan</th>
                  <th className="py-3 px-4">Total Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {filteredOrders.slice(0, 10).map((order: any) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{order.customerName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{order.customerPhone}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                      {formatRupiah(Number(order.totalPrice))}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={order.status as OrderStatus} />
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[11px]">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPrintOrder({
                              ...order,
                              totalPrice: Number(order.totalPrice),
                            })
                          }
                          className="p-1.5 rounded-md text-slate-600 hover:text-sky-700 hover:bg-sky-50 border border-slate-200 transition-colors inline-flex items-center gap-1 text-[11px] font-medium"
                          title="Cetak Struk Thermal"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Struk</span>
                        </button>

                        <Link
                          href={`/track/${order.qrToken}`}
                          target="_blank"
                          className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors inline-flex items-center gap-1 text-[11px]"
                          title="Buka Web Client Tracking"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Thermal Receipt Print Modal */}
      {selectedPrintOrder && (
        <ReceiptModal
          order={selectedPrintOrder}
          onClose={() => setSelectedPrintOrder(null)}
        />
      )}
    </div>
  );
}
