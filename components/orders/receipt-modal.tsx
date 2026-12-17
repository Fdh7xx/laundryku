'use client';

import React from 'react';
import { X, Printer, Sparkles } from 'lucide-react';
import { ThermalReceipt, ThermalOrderData } from './thermal-receipt';

interface ReceiptModalProps {
  order: ThermalOrderData;
  onClose: () => void;
}

export function ReceiptModal({ order, onClose }: ReceiptModalProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 sm:p-6 relative animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] flex flex-col justify-between">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center shrink-0 mb-3">
          <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mx-auto mb-1.5 border border-sky-100">
            <Printer className="w-4 h-4" />
          </div>
          <h3 className="text-base font-bold text-slate-900 leading-tight">Pratinjau Struk Thermal (58mm)</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Nota kasir fisik siap dicetak via Printer Bluetooth / Thermal USB
          </p>
        </div>

        {/* Struk Thermal Scrollable Wrapper Container */}
        <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 flex justify-center items-start overflow-y-auto max-h-[60vh] my-2 shadow-inner">
          <div className="shadow-md rounded-sm overflow-hidden my-1">
            <ThermalReceipt order={order} />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 pt-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-md shadow-sky-600/20 transition-all inline-flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk (Print)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
