'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Trash2, Sparkles, Loader2, Banknote, QrCode, Building2, Copy, Check } from 'lucide-react';
import { formatRupiah } from '@/lib/design-tokens';
import { ReceiptModal } from '@/components/orders/receipt-modal';
import { QrisModal } from '@/components/orders/qris-modal';
import { createOrderAction } from '@/app/actions/orders';

interface ServiceItem {
  id: string;
  name: string;
  unit: string;
  pricePerUnit: number;
  qty: number | '';
}

type PaymentMethod = 'CASH' | 'QRIS' | 'TRANSFER';

const DEFAULT_SERVICE_PRESETS = [
  { name: 'Cuci Komplit Reguler', unit: 'kg', pricePerUnit: 7000 },
  { name: 'Cuci Komplit Express', unit: 'kg', pricePerUnit: 10000 },
  { name: 'Setrika Reguler', unit: 'kg', pricePerUnit: 5000 },
  { name: 'Cuci Bedcover Large', unit: 'pcs', pricePerUnit: 35000 },
  { name: 'Cuci Sepatu Sneaker', unit: 'pasang', pricePerUnit: 30000 },
];

export default function NewOrderPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [items, setItems] = useState<ServiceItem[]>([
    { id: '1', name: 'Cuci Komplit Reguler', unit: 'kg', pricePerUnit: 7000, qty: '' },
  ]);

  // Modal States
  const [showQrisModal, setShowQrisModal] = useState(false);
  const [createdOrderModal, setCreatedOrderModal] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedBank, setCopiedBank] = useState(false);

  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const { getLaundryServicesAction } = await import('@/app/actions/services');
      const res = await getLaundryServicesAction();
      if (!res.success) throw new Error((res as any).error);
      return res.data;
    }
  });

  const { data: outletData } = useQuery({
    queryKey: ['outletSettings'],
    queryFn: async () => {
      const { getOutletSettingsAction } = await import('@/app/actions/outlet');
      const res = await getOutletSettingsAction();
      if (!res.success) throw new Error((res as any).error || 'Gagal memuat data outlet');
      return res.data;
    }
  });

  const servicePresets = servicesData && servicesData.length > 0
    ? servicesData.map(s => ({ name: s.name, unit: s.unit, pricePerUnit: s.pricePerUnit }))
    : DEFAULT_SERVICE_PRESETS;

  const outletBank = outletData
    ? { bankName: outletData.bankName, accountNumber: outletData.bankAccountNumber, accountName: outletData.bankAccountName }
    : { bankName: 'BCA', accountNumber: '1234567890', accountName: 'Laundry Ku Store' };

  // Price calculations
  const calculateSubtotal = (item: ServiceItem) => {
    const numQty = typeof item.qty === 'number' ? item.qty : parseFloat(String(item.qty));
    return isNaN(numQty) || numQty < 0 ? 0 : numQty * item.pricePerUnit;
  };
  const totalPrice = items.reduce((acc, curr) => acc + calculateSubtotal(curr), 0);

  const handleAddItem = () => {
    const defaultPreset = servicePresets[0] || DEFAULT_SERVICE_PRESETS[0];
    const newItem: ServiceItem = {
      id: Date.now().toString(),
      name: defaultPreset.name,
      unit: defaultPreset.unit,
      pricePerUnit: defaultPreset.pricePerUnit,
      qty: '',
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleItemChange = (id: string, field: keyof ServiceItem, value: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          if (field === 'name') {
            const preset = servicePresets.find((p) => p.name === value);
            if (preset) {
              updated.unit = preset.unit;
              updated.pricePerUnit = preset.pricePerUnit;
            }
          }
          return updated;
        }
        return item;
      })
    );
  };

  const handleCopyBank = () => {
    navigator.clipboard.writeText(outletBank.accountNumber);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const res = await createOrderAction(orderData);
      if (!res.success) throw new Error((res as any).error);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['finance'] });

      if (!data) return;
      const { order, customer } = data;
      setShowQrisModal(false);
      setCreatedOrderModal({
        orderNumber: order.orderNumber,
        customerName: customer.name,
        customerPhone: customer.phoneNumber,
        laundryDetails: order.laundryDetails,
        totalPrice: Number(order.totalPrice),
        status: order.status,
        paymentMethod: paymentMethod,
        qrToken: order.qrToken,
        createdAt: order.createdAt,
        items: items.map((i) => {
          const numQty = Number(i.qty) || 0;
          return { name: i.name, qty: numQty, price: numQty * i.pricePerUnit };
        }),
      });
    },
    onError: (err: any) => {
      setErrorMsg(err?.message || 'Terjadi kesalahan sistem');
    }
  });

  const executeOrderSubmission = () => {
    setErrorMsg('');
    const laundryDetailsStr = items
      .map((i) => `${i.name} (${i.qty} ${i.unit})`)
      .join(', ');

    createOrderMutation.mutate({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      laundryDetails: laundryDetailsStr,
      totalPrice: totalPrice,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Nama pelanggan wajib diisi');
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg('Nomor telepon pelanggan wajib diisi');
      return;
    }

    for (const item of items) {
      const numQty = typeof item.qty === 'number' ? item.qty : parseFloat(String(item.qty));
      if (item.qty === '' || item.qty === null || item.qty === undefined || isNaN(numQty) || numQty <= 0) {
        setErrorMsg(`Jumlah / Berat untuk "${item.name}" wajib diisi dan harus lebih dari 0`);
        return;
      }
    }

    if (paymentMethod === 'QRIS') {
      setShowQrisModal(true);
      return;
    }

    executeOrderSubmission();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Back Button */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/orders"
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Input Transaksi Laundry Baru</h2>
            <p className="text-xs text-slate-500">Pencatatan kasir POS & opsi pembayaran Cash, QRIS, & Transfer</p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Customer Info */}
        <div className="card-doppelrand p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">1</span>
            Data Pelanggan
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Pelanggan <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Ibu Rina / Pak Joko"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Nomor Telepon / WhatsApp <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600"
              />
            </div>
          </div>
        </div>

        {/* Step 2: Item Laundry Breakdown */}
        <div className="card-doppelrand p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">2</span>
              Rincian Layanan Laundry
            </h3>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              <Plus className="w-4 h-4" />
              Tambah Layanan
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Preset Selector */}
                <div className="md:col-span-5">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Jenis Layanan</label>
                  <select
                    value={item.name}
                    onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-sky-600"
                  >
                    {servicePresets.map((p: any) => (
                      <option key={p.name} value={p.name}>
                        {p.name} ({formatRupiah(p.pricePerUnit)}/{p.unit})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Qty */}
                <div className="md:col-span-2">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">
                    Jumlah / Berat <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0.1"
                    step="any"
                    value={item.qty}
                    onChange={(e) => {
                      const val = e.target.value;
                      handleItemChange(item.id, 'qty', val === '' ? '' : parseFloat(val));
                    }}
                    placeholder="0"
                    className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-center text-slate-900 focus:outline-none focus:border-sky-600"
                  />
                </div>

                {/* Unit Rate */}
                <div className="md:col-span-2">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Harga/{item.unit}</label>
                  <input
                    type="number"
                    value={item.pricePerUnit}
                    onChange={(e) => handleItemChange(item.id, 'pricePerUnit', parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-right text-slate-900 focus:outline-none focus:border-sky-600"
                  />
                </div>

                {/* Subtotal */}
                <div className="md:col-span-2 text-right">
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Subtotal</label>
                  <div className="text-xs font-mono font-bold text-slate-900 py-1.5">
                    {formatRupiah(calculateSubtotal(item))}
                  </div>
                </div>

                {/* Delete */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={items.length === 1}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 3: Payment Method Selection */}
        <div className="card-doppelrand p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">3</span>
            Metode Pembayaran
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Cash */}
            <button
              type="button"
              onClick={() => setPaymentMethod('CASH')}
              className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                paymentMethod === 'CASH'
                  ? 'bg-emerald-50/60 border-emerald-600 ring-2 ring-emerald-600/20'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${paymentMethod === 'CASH' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Banknote className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${paymentMethod === 'CASH' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  Tunai
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Cash / Tunai</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Pembayaran langsung uang tunai di kasir</p>
              </div>
            </button>

            {/* QRIS */}
            <button
              type="button"
              onClick={() => setPaymentMethod('QRIS')}
              className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                paymentMethod === 'QRIS'
                  ? 'bg-sky-50/60 border-sky-600 ring-2 ring-sky-600/20'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${paymentMethod === 'QRIS' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <QrCode className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${paymentMethod === 'QRIS' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  QRIS Scan
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">QRIS Scan</p>
                <p className="text-[11px] text-slate-500 mt-0.5">GoPay, OVO, Dana, ShopeePay, m-Banking</p>
              </div>
            </button>

            {/* Transfer Bank */}
            <button
              type="button"
              onClick={() => setPaymentMethod('TRANSFER')}
              className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                paymentMethod === 'TRANSFER'
                  ? 'bg-indigo-50/60 border-indigo-600 ring-2 ring-indigo-600/20'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${paymentMethod === 'TRANSFER' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Building2 className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${paymentMethod === 'TRANSFER' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  Bank TF
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Transfer Bank</p>
                <p className="text-[11px] text-slate-500 mt-0.5">BCA / Mandiri / BRI ke Rekening Outlet</p>
              </div>
            </button>
          </div>

          {/* Additional details for Bank Transfer */}
          {paymentMethod === 'TRANSFER' && (
            <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 flex items-center justify-between text-xs text-indigo-900">
              <div>
                <span className="text-[10px] uppercase font-bold text-indigo-400 block">Rekening Bank Outlet</span>
                <span className="font-bold text-sm font-mono text-indigo-950">
                  {outletBank.bankName} {outletBank.accountNumber}
                </span>
                <span className="text-slate-600 text-[11px] block">a/n {outletBank.accountName}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyBank}
                className="px-3 py-1.5 rounded-lg bg-white border border-indigo-200 hover:bg-indigo-50 font-mono text-[11px] font-semibold text-indigo-700 flex items-center gap-1 transition-colors"
              >
                {copiedBank ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBank ? 'Tersalin' : 'Copy No. Rek'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Total Calculation & Action */}
        <div className="card-doppelrand p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Tagihan ({paymentMethod})</span>
            <div className="text-3xl font-bold font-mono text-slate-900 mt-1">
              {formatRupiah(totalPrice)}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Metode: <span className={`font-semibold uppercase ${paymentMethod === 'CASH' ? 'text-emerald-600' : paymentMethod === 'QRIS' ? 'text-sky-600' : 'text-indigo-600'}`}>{paymentMethod}</span> — Status: <span className="text-amber-600 font-semibold">DITERIMA</span>
            </p>
          </div>

          <button
            type="submit"
            disabled={createOrderMutation.isPending}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm shadow-lg shadow-sky-600/20 transition-all inline-flex items-center justify-center active:scale-[0.98] disabled:opacity-50"
          >
            {createOrderMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>

      {/* QRIS Dummy Scan Modal */}
      {showQrisModal && (
        <QrisModal
          amount={totalPrice}
          customerName={customerName}
          onClose={() => setShowQrisModal(false)}
          onConfirmPayment={executeOrderSubmission}
        />
      )}

      {/* Thermal Receipt Modal after creation */}
      {createdOrderModal && (
        <ReceiptModal
          order={createdOrderModal}
          onClose={() => router.push('/dashboard/orders')}
        />
      )}
    </div>
  );
}
