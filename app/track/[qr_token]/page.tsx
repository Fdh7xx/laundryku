'use client';

import React, { use, useState, useEffect } from 'react';
import { Sparkles, WashingMachine, CheckCircle2, Clock, MapPin, Phone, ShieldCheck, Loader2, AlertTriangle } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatRupiah, formatDate, ORDER_STATUS_CONFIG, OrderStatus } from '@/lib/design-tokens';
import { getOrderByQrTokenAction } from '@/app/actions/orders';

interface ClientTrackPageProps {
  params: Promise<{ qr_token: string }>;
}

export default function ClientTrackPage({ params }: ClientTrackPageProps) {
  const { qr_token } = use(params);
  const [order, setOrder] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [outletInfo, setOutletInfo] = useState({
    name: 'Laundry Ku Outlet 1',
    phone: '0812-3456-7890',
    address: 'Jl. Raya Utama No. 45, Jakarta',
  });

  useEffect(() => {
    async function fetchOrder() {
      setIsLoading(true);
      setErrorMsg('');
      try {
        const [res, outletRes] = await Promise.all([
          getOrderByQrTokenAction(qr_token),
          import('@/app/actions/outlet').then((m) => m.getOutletSettingsAction()),
        ]);

        if (res.success && res.data) {
          setOrder(res.data);
        } else {
          setErrorMsg(res.error || 'Pesanan tidak ditemukan');
        }

        if (outletRes.success && outletRes.data) {
          setOutletInfo({
            name: outletRes.data.outletName,
            phone: outletRes.data.phoneNumber,
            address: outletRes.data.address,
          });
        }
      } catch (err: any) {
        setErrorMsg('Terjadi kesalahan saat memuat data pesanan');
      } finally {
        setIsLoading(false);
      }
    }

    if (qr_token) {
      fetchOrder();
    }
  }, [qr_token]);

  const STEPS: { status: OrderStatus; label: string; icon: any }[] = [
    { status: 'DITERIMA', label: 'Diterima', icon: Clock },
    { status: 'DICUCI', label: 'Dicuci', icon: WashingMachine },
    { status: 'SELESAI', label: 'Selesai', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-[100dvh] bg-slate-100 flex justify-center items-start sm:py-8 px-0 sm:px-4">
      {/* Mobile Centered Container (Max 480px) */}
      <div className="w-full max-w-[480px] bg-white min-h-[100dvh] sm:min-h-0 sm:rounded-2xl border-x sm:border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden">
        {/* Top Header Branding */}
        <div>
          <div className="bg-sky-600 text-white p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
              <Sparkles className="w-40 h-40" />
            </div>

            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm tracking-tight text-white">Laundry Ku Client Tracking</span>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-mono text-sky-100 uppercase tracking-widest">
                No. Order Transaksi
              </span>
              <h1 className="text-2xl font-bold font-mono text-white tracking-tight">
                {order?.orderNumber || '...'}
              </h1>
            </div>
          </div>

          {/* Main Card Content */}
          <div className="p-6 space-y-6">
            {isLoading ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-sky-600" />
                <p className="text-xs">Memuat status pesanan dari database...</p>
              </div>
            ) : errorMsg || !order ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h2 className="text-base font-bold text-slate-900">Pesanan Tidak Ditemukan</h2>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  {errorMsg || 'QR Code ini tidak terdaftar atau token telah kedaluwarsa.'}
                </p>
              </div>
            ) : (
              <>
                {/* Status Highlight Banner */}
                <div className="card-doppelrand p-4 bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-500">Status Pengerjaan Saat Ini:</span>
                    <StatusBadge status={order.status as OrderStatus} />
                  </div>
                  <p className="text-xs text-slate-700 font-medium">
                    {ORDER_STATUS_CONFIG[order.status as OrderStatus]?.description || ''}
                  </p>
                </div>

                {/* Status Progress Timeline Visual */}
                <div className="space-y-3">
                  <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Linimasa Pengerjaan
                  </h2>

                  <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {STEPS.map((step) => {
                      const currentStepIndex = ORDER_STATUS_CONFIG[order.status as OrderStatus]?.stepIndex || 1;
                      const isCompleted = ORDER_STATUS_CONFIG[step.status].stepIndex <= currentStepIndex;
                      const isCurrent = order.status === step.status;

                      return (
                        <div key={step.status} className="relative flex items-center gap-3">
                          <div
                            className={`absolute -left-6 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                              isCurrent
                                ? 'bg-sky-600 text-white border-sky-600 ring-4 ring-sky-100'
                                : isCompleted
                                ? 'bg-emerald-500 text-white border-emerald-500'
                                : 'bg-white text-slate-400 border-slate-300'
                            }`}
                          >
                            {isCompleted ? '✓' : ''}
                          </div>

                          <div className="flex-1">
                            <p
                              className={`text-xs font-bold ${
                                isCurrent ? 'text-sky-600' : isCompleted ? 'text-slate-900' : 'text-slate-400'
                              }`}
                            >
                              {step.label}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {ORDER_STATUS_CONFIG[step.status].description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Order Item & Price Breakdown */}
                <div className="card-doppelrand p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">Detail Pesanan</span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs">
                      <span className="text-slate-500">Atas Nama:</span>{' '}
                      <span className="font-bold text-slate-900">{order.customerName}</span>
                    </div>

                    <div className="pt-2 text-xs text-slate-800 font-medium">
                      {order.laundryDetails}
                    </div>
                  </div>

                  {/* Total Tagihan */}
                  <div className="pt-3 border-t border-slate-200 flex justify-between items-center bg-slate-50 p-3 rounded-lg">
                    <span className="text-xs font-bold text-slate-900">Total Tagihan:</span>
                    <span className="text-lg font-bold font-mono text-sky-600">
                      {formatRupiah(Number(order.totalPrice))}
                    </span>
                  </div>
                </div>

                {/* Outlet Contact Info */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-600">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-600" />
                    {outletInfo.name}
                  </div>
                  <p className="text-[11px] text-slate-500 pl-5">{outletInfo.address}</p>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-700 font-mono pl-5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{outletInfo.phone}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Read-Only Footer Guarantee */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-center">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Halaman Pelacakan Resmi Laundry Ku &copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
