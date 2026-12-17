'use client';

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { formatRupiah, formatDate, OrderStatus, ORDER_STATUS_CONFIG } from '@/lib/design-tokens';
import { getOutletSettingsAction } from '@/app/actions/outlet';

export interface ThermalOrderData {
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  laundryDetails: string;
  totalPrice: number;
  status: OrderStatus;
  paymentMethod?: 'CASH' | 'QRIS' | 'TRANSFER' | string;
  qrToken: string;
  createdAt: string | Date;
  items?: Array<{ name: string; qty: number; price: number }>;
}

interface ThermalReceiptProps {
  order: ThermalOrderData;
  outletName?: string;
  outletAddress?: string;
  outletPhone?: string;
  receiptFooterMessage?: string;
}

export function ThermalReceipt({
  order,
  outletName,
  outletAddress,
  outletPhone,
  receiptFooterMessage,
}: ThermalReceiptProps) {
  const [outletInfo, setOutletInfo] = useState({
    name: outletName || 'LAUNDRY KU OUTLET 1',
    address: outletAddress || 'Jl. Raya Utama No. 45, Jakarta',
    phone: outletPhone || '0812-3456-7890',
    footerMsg: receiptFooterMessage || 'Terima kasih atas kepercayaan Anda! Simpan Struk Ini Untuk Pengambilan',
  });

  useEffect(() => {
    if (!outletName || !outletAddress || !outletPhone) {
      getOutletSettingsAction().then((res) => {
        if (res.success && res.data) {
          setOutletInfo({
            name: outletName || res.data.outletName,
            address: outletAddress || res.data.address,
            phone: outletPhone || res.data.phoneNumber,
            footerMsg: receiptFooterMessage || res.data.receiptFooterMessage,
          });
        }
      });
    }
  }, [outletName, outletAddress, outletPhone, receiptFooterMessage]);

  // Construct full public tracking URL
  const trackingUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/track/${order.qrToken}`
    : `https://laundryku.com/track/${order.qrToken}`;

  // Parse items breakdown cleanly
  let parsedItems: Array<{ name: string; qty: number; price: number }> = [];
  if (order.items && order.items.length > 0) {
    parsedItems = order.items;
  } else if (order.laundryDetails) {
    const parts = order.laundryDetails.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      parsedItems = parts.map((part) => ({
        name: part,
        qty: 1,
        price: 0,
      }));
    } else {
      parsedItems = [{ name: order.laundryDetails, qty: 1, price: order.totalPrice }];
    }
  } else {
    parsedItems = [{ name: 'Jasa Laundry', qty: 1, price: order.totalPrice }];
  }

  const statusLabel = ORDER_STATUS_CONFIG[order.status]?.label?.toUpperCase() || order.status.replace(/_/g, ' ');

  return (
    <div
      id="thermal-receipt"
      className="w-[218px] max-w-[218px] bg-white text-black p-3 font-mono text-[10px] leading-tight select-none border border-slate-300 shadow-xs mx-auto rounded-none"
      style={{ fontFamily: 'Geist Mono, JetBrains Mono, Monaco, monospace' }}
    >
      {/* Outlet Header */}
      <div className="text-center pb-1">
        <h2 className="font-bold text-[13px] uppercase tracking-wide leading-tight">{outletInfo.name}</h2>
        <p className="text-[9px] text-slate-800 mt-0.5 leading-snug">{outletInfo.address}</p>
        <p className="text-[9px] text-slate-800 leading-snug">Telp: {outletInfo.phone}</p>
      </div>

      {/* Dashed Separator */}
      <div className="border-b border-dashed border-slate-900 my-1.5" />

      {/* Transaction Info */}
      <div className="space-y-1 text-[9.5px]">
        <div className="flex justify-between items-center">
          <span className="text-slate-700">NO ORDER:</span>
          <span className="font-bold font-mono">{order.orderNumber}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-700">TGL:</span>
          <span className="text-slate-900">{formatDate(order.createdAt)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-700">PELANGGAN:</span>
          <span className="font-bold uppercase truncate max-w-[115px]">{order.customerName}</span>
        </div>
        {order.customerPhone && (
          <div className="flex justify-between items-center text-[9px]">
            <span className="text-slate-700">TELP:</span>
            <span className="font-mono">{order.customerPhone}</span>
          </div>
        )}
      </div>

      {/* Dashed Separator */}
      <div className="border-b border-dashed border-slate-900 my-1.5" />

      {/* Items Breakdown Header */}
      <div className="space-y-1">
        <div className="flex justify-between font-bold text-[9px] uppercase text-slate-700 pb-0.5">
          <span>ITEM / DESKRIPSI</span>
          <span>SUBTOTAL</span>
        </div>

        {/* Item List */}
        {parsedItems.map((item, idx) => (
          <div key={idx} className="space-y-0.5 py-0.5 border-b border-dotted border-slate-200 last:border-0">
            <div className="font-semibold text-[10px] text-black leading-snug">{item.name}</div>
            {item.price > 0 ? (
              <div className="flex justify-between text-[9px] text-slate-800">
                <span>{item.qty} x {formatRupiah(item.price / item.qty)}</span>
                <span className="font-bold">{formatRupiah(item.price)}</span>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {/* Dashed Separator */}
      <div className="border-b border-dashed border-slate-900 my-1.5" />

      {/* Financial Summary & Status */}
      <div className="space-y-1 text-[10px]">
        <div className="flex justify-between items-center font-bold text-[11px] pt-0.5">
          <span>TOTAL TAGIHAN:</span>
          <span className="text-black">{formatRupiah(order.totalPrice)}</span>
        </div>
        <div className="flex justify-between items-center pt-0.5 text-[9.5px]">
          <span className="text-slate-700">STATUS:</span>
          <span className="font-bold uppercase">{statusLabel}</span>
        </div>
        {order.paymentMethod && (
          <div className="flex justify-between items-center pt-0.5 text-[9.5px]">
            <span className="text-slate-700">METODE BAYAR:</span>
            <span className="font-bold uppercase">{order.paymentMethod}</span>
          </div>
        )}
      </div>

      {/* Dashed Separator */}
      <div className="border-b border-dashed border-slate-900 my-2" />

      {/* QR Code Section */}
      <div className="flex flex-col items-center justify-center text-center py-1">
        <div className="p-1 bg-white border border-slate-300 rounded-2xs shadow-2xs">
          <QRCodeSVG
            value={trackingUrl}
            size={96}
            level="M"
            includeMargin={false}
          />
        </div>
        <p className="text-[8.5px] font-bold mt-1.5 uppercase tracking-tight text-black">SCAN QR UTK CEK STATUS</p>
        <p className="text-[7.5px] text-slate-600 mt-0.5 font-mono">laundryku.com/track</p>
      </div>

      {/* Footer Message */}
      <div className="text-center border-t border-dashed border-slate-900 pt-1.5 mt-1 text-[8.5px] text-slate-800 leading-tight">
        <p>{outletInfo.footerMsg}</p>
      </div>
    </div>
  );
}
