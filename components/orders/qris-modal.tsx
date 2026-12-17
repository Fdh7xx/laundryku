'use client';

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, CheckCircle2, QrCode } from 'lucide-react';
import { formatRupiah } from '@/lib/design-tokens';
import { getOutletSettingsAction } from '@/app/actions/outlet';

interface QrisModalProps {
  amount: number;
  customerName: string;
  onClose: () => void;
  onConfirmPayment: () => void;
  qrisImageUrl?: string;
}

export function QrisModal({
  amount,
  customerName,
  onClose,
  onConfirmPayment,
  qrisImageUrl: propImageUrl,
}: QrisModalProps) {
  const [qrisImageUrl, setQrisImageUrl] = useState(propImageUrl || '');
  const [qrisPayload, setQrisPayload] = useState(
    '00020101021226680016ID.CO.QRIS.WWW01189360091100000000000215ID102003847291053033605802ID5910LAUNDRY KU6007JAKARTA61051234562070703A016304'
  );

  useEffect(() => {
    getOutletSettingsAction().then((res) => {
      if (res.success && res.data) {
        if (res.data.qrisImageUrl) {
          setQrisImageUrl(res.data.qrisImageUrl);
        }
        if (res.data.qrisPayload) {
          setQrisPayload(res.data.qrisPayload);
        }
      }
    });
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 relative animate-in fade-in zoom-in-95 duration-150 text-center">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* QRIS Header */}
        <div className="flex flex-col items-center mb-4">
          <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 border border-red-200 text-xs font-extrabold tracking-wider uppercase mb-2">
            <QrCode className="w-3.5 h-3.5" />
            <span>QRIS STANDAR NASIONAL</span>
          </div>
          <h3 className="text-base font-bold text-slate-900">Scan QRIS Untuk Membayar</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mendukung GoPay, OVO, Dana, ShopeePay, m-Banking DLL.
          </p>
        </div>

        {/* QR Code / QRIS Image Container */}
        <div className="bg-slate-50 border-2 border-slate-200 border-dashed rounded-xl p-4 flex flex-col items-center justify-center my-3">
          <div className="p-3 bg-white rounded-lg shadow-xs border border-slate-200 max-w-[200px] flex justify-center">
            {qrisImageUrl ? (
              <img
                src={qrisImageUrl}
                alt="Gambar QRIS Resmi Outlet"
                className="max-h-56 object-contain rounded-md"
              />
            ) : (
              <QRCodeSVG value={qrisPayload} size={160} level="M" />
            )}
          </div>

          <div className="mt-3">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Total Pembayaran
            </span>
            <span className="text-2xl font-bold font-mono text-slate-900">
              {formatRupiah(amount)}
            </span>
            {customerName && (
              <p className="text-[11px] text-slate-600 mt-0.5">
                a/n <span className="font-semibold">{customerName}</span>
              </p>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="space-y-2 mt-4">
          <button
            type="button"
            onClick={onConfirmPayment}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Konfirmasi Pembayaran Diterima</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors"
          >
            Batal / Pilih Metode Lain
          </button>
        </div>
      </div>
    </div>
  );
}
