'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusCircle, Search, Printer, ExternalLink, RefreshCw, Loader2 } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatRupiah, formatDate, OrderStatus } from '@/lib/design-tokens';
import { ReceiptModal } from '@/components/orders/receipt-modal';
import { OrderStatusStepper } from '@/components/orders/order-status-stepper';
import { getOrdersListAction, updateOrderStatusAction } from '@/app/actions/orders';

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>('ALL');
  const [page, setPage] = useState(1);

  // Modals state
  const [printOrder, setPrintOrder] = useState<any | null>(null);
  const [editingStatusOrder, setEditingStatusOrder] = useState<any | null>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: responseData, isLoading, isFetching } = useQuery({
    queryKey: ['orders', debouncedSearch, selectedStatusTab, page],
    queryFn: async () => {
      const res = await getOrdersListAction({
        search: debouncedSearch,
        status: selectedStatusTab,
        page,
        limit: 15,
      });
      if (!res.success) throw new Error((res as any).error);
      return res;
    },
  });

  const orders = responseData?.data || [];
  const pagination = responseData?.pagination || { page: 1, limit: 15, totalCount: 0, totalPages: 1 };

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string, status: OrderStatus }) => {
      const res = await updateOrderStatusAction({ orderId, status });
      if (!res.success) throw new Error((res as any).error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setEditingStatusOrder(null);
    },
    onError: (err: any) => {
      alert(err.message || 'Gagal memperbarui status order');
    }
  });

  const handleUpdateStatus = (newStatus: OrderStatus) => {
    if (!editingStatusOrder) return;
    updateStatusMutation.mutate({
      orderId: editingStatusOrder.id,
      status: newStatus,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="sticky top-0 lg:top-0 z-20 bg-slate-50/95 backdrop-blur-md -mt-5 pt-5 pb-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Manajemen Transaksi POS</h2>
          <p className="text-xs text-slate-500">
            Pencatatan pesanan, cetak struk thermal, & pembaruan status pengerjaan terhubung database.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => queryClient.invalidateQueries({ queryKey: ['orders'] })}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
            title="Refresh Data Transaksi"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/dashboard/orders/new"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Buat Transaksi Baru
          </Link>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="card-doppelrand p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no. order, pelanggan, telp..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-colors"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { key: 'ALL', label: 'Semua Status' },
            { key: 'DITERIMA', label: 'Diterima' },
            { key: 'DICUCI', label: 'Dicuci' },
            { key: 'SELESAI', label: 'Selesai' },
            { key: 'TRANSAKSI_DIAKHIRI', label: 'Diakhiri' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setSelectedStatusTab(tab.key);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${selectedStatusTab === tab.key
                  ? 'bg-sky-600 text-white shadow-xs font-semibold'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Data Table */}
      <div className="card-doppelrand overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="py-12 flex justify-center items-center text-slate-400 text-xs gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
              <span>Memuat data transaksi dari database...</span>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Tidak ada transaksi laundry yang ditemukan di database.
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-semibold">
                <tr>
                  <th className="py-3.5 px-4">No. Order</th>
                  <th className="py-3.5 px-4">Nama Pelanggan</th>
                  <th className="py-3.5 px-4">Total Harga</th>
                  <th className="py-3.5 px-4">Status Pengerjaan</th>
                  <th className="py-3.5 px-4">Tanggal Order</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {orders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{order.customerName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{order.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {formatRupiah(Number(order.totalPrice))}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => setEditingStatusOrder(order)}
                        className="group flex items-center gap-1.5 focus:outline-none"
                        title="Klik untuk ubah status di DB"
                      >
                        <StatusBadge status={order.status as OrderStatus} />
                        <RefreshCw className="w-3 h-3 text-slate-400 group-hover:text-sky-600 transition-colors" />
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setPrintOrder({ ...order, totalPrice: Number(order.totalPrice) })
                          }
                          className="px-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-slate-700 hover:text-sky-700 hover:border-sky-300 hover:bg-sky-50 transition-colors inline-flex items-center gap-1 text-[11px] font-medium shadow-2xs"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Struk</span>
                        </button>
                        <Link
                          href={`/track/${order.qrToken}`}
                          target="_blank"
                          className="p-1.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors inline-flex items-center"
                          title="Pratinjau Halaman Client Tracking"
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

        {/* Pagination Footer */}
        {orders.length > 0 && (
          <div className="p-3 border-t border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div>
              Menampilkan <span className="font-semibold text-slate-900">{Math.min((pagination.page - 1) * pagination.limit + 1, pagination.totalCount)}</span> - <span className="font-semibold text-slate-900">{Math.min(pagination.page * pagination.limit, pagination.totalCount)}</span> dari <span className="font-semibold text-slate-900">{pagination.totalCount}</span> data pesanan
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

      {/* Thermal Print Modal */}
      {printOrder && (
        <ReceiptModal order={printOrder} onClose={() => setPrintOrder(null)} />
      )}

      {/* Edit Status Modal */}
      {editingStatusOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 relative">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Perbarui Status Laundry (Database)
            </h3>
            <p className="text-xs text-slate-500 mb-4 font-mono">
              Order: {editingStatusOrder.orderNumber} ({editingStatusOrder.customerName})
            </p>

            <OrderStatusStepper
              currentStatus={editingStatusOrder.status}
              disabled={updateStatusMutation.isPending}
              onStatusChange={handleUpdateStatus}
            />

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setEditingStatusOrder(null)}
                disabled={updateStatusMutation.isPending}
                className="px-4 py-2 bg-sky-600 text-white rounded-lg text-xs font-semibold hover:bg-sky-700 transition-colors disabled:opacity-50"
              >
                {updateStatusMutation.isPending ? 'Menyimpan...' : 'Selesai / Simpan Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
