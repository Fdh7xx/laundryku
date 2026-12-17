'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tags, Plus, Trash2, Tag, Edit2, Check, Search, RefreshCw, Loader2, Sparkles, DollarSign, Package } from 'lucide-react';
import { formatRupiah } from '@/lib/design-tokens';
import {
  getLaundryServicesAction,
  createLaundryServiceAction,
  deleteLaundryServiceAction,
  updateLaundryServicePriceAction,
} from '@/app/actions/services';

interface ServiceCategory {
  id: string;
  name: string;
  unit: string;
  pricePerUnit: number;
}

export default function ServicesPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceUnit, setNewServiceUnit] = useState('kg');
  const [newServicePrice, setNewServicePrice] = useState<number | ''>('');
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<number | ''>('');
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: services = [], isLoading, isFetching } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const res = await getLaundryServicesAction();
      if (!res.success) throw new Error((res as any).error);
      return (res.data || []) as ServiceCategory[];
    }
  });

  const createServiceMutation = useMutation({
    mutationFn: async (data: { name: string; unit: string; pricePerUnit: number }) => {
      const res = await createLaundryServiceAction(data);
      if (!res.success) throw new Error((res as any).error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      setNewServiceName('');
      setNewServicePrice('');
      setSuccessMsg('Kategori harga laundry baru berhasil ditambahkan!');
      setTimeout(() => setSuccessMsg(''), 3500);
    },
    onError: (err: any) => {
      setErrorMsg(err.message || 'Gagal menambahkan kategori harga');
    }
  });

  const updateServiceMutation = useMutation({
    mutationFn: async ({ id, pricePerUnit }: { id: string; pricePerUnit: number }) => {
      const res = await updateLaundryServicePriceAction(id, pricePerUnit);
      if (!res.success) throw new Error((res as any).error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      setEditingId(null);
      setSuccessMsg('Harga kategori berhasil diperbarui!');
      setTimeout(() => setSuccessMsg(''), 3000);
    },
    onError: (err: any) => {
      alert(err.message || 'Terjadi kesalahan');
    }
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteLaundryServiceAction(id);
      if (!res.success) throw new Error((res as any).error);
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
      setSuccessMsg('Kategori harga berhasil dihapus!');
      setTimeout(() => setSuccessMsg(''), 3000);
    },
    onError: (err: any) => {
      alert(err.message || 'Gagal menghapus');
    }
  });

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim() || !newServicePrice || newServicePrice <= 0) return;
    setErrorMsg('');
    setSuccessMsg('');
    createServiceMutation.mutate({
      name: newServiceName.trim(),
      unit: newServiceUnit.trim() || 'kg',
      pricePerUnit: Number(newServicePrice),
    });
  };

  const handleSavePriceEdit = (id: string) => {
    if (!editingPrice || Number(editingPrice) <= 0) return;
    updateServiceMutation.mutate({ id, pricePerUnit: Number(editingPrice) });
  };

  const handleDeleteService = (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kategori harga ini?')) return;
    deleteServiceMutation.mutate(id);
  };

  const filteredServices = services.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.unit.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalServicesCount = services.length;
  const kiloanCount = services.filter((s) => s.unit.toLowerCase() === 'kg').length;
  const satuanCount = services.filter((s) => s.unit.toLowerCase() !== 'kg').length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="sticky top-0 lg:top-0 z-20 bg-slate-50/95 backdrop-blur-md -mt-5 pt-5 pb-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Modul Kategori & Harga Layanan</h2>
          <p className="text-xs text-slate-500">
            Kelola daftar layanan laundry, satuan harga (kg, pcs, pasang), dan tarif yang otomatis terhubung ke Kasir POS.
          </p>
        </div>
        <button
          type="button"
          onClick={() => queryClient.invalidateQueries({ queryKey: ['services'] })}
          className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors self-start sm:self-auto"
          title="Refresh Data Kategori"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-doppelrand p-4 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Total Layanan</span>
            <span className="text-2xl font-bold font-mono text-slate-900">{totalServicesCount}</span>
            <span className="text-slate-500 text-[11px] block mt-0.5">Kategori Aktif</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center">
            <Tags className="w-5 h-5" />
          </div>
        </div>

        <div className="card-doppelrand p-4 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Layanan Kiloan</span>
            <span className="text-2xl font-bold font-mono text-slate-900">{kiloanCount}</span>
            <span className="text-slate-500 text-[11px] block mt-0.5">Satuan per KG</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="card-doppelrand p-4 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Layanan Satuan / Khusus</span>
            <span className="text-2xl font-bold font-mono text-slate-900">{satuanCount}</span>
            <span className="text-slate-500 text-[11px] block mt-0.5">Pcs, Pasang, Set, m²</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Module Container */}
      <div className="space-y-6">
        {/* Form Add New Category */}
        <div className="card-doppelrand p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-sky-600" />
            Tambah Kategori Layanan Laundry Baru
          </h3>

          <form onSubmit={handleAddService} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5">
                <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">
                  Nama Layanan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="Contoh: Cuci Karpet / Cuci Helm / Express 3 Jam"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-600"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Satuan</label>
                <select
                  value={newServiceUnit}
                  onChange={(e) => setNewServiceUnit(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  <option value="kg">kg (Kilogram)</option>
                  <option value="pcs">pcs (Satuan / Potong)</option>
                  <option value="pasang">pasang (Sepatu / Sandal)</option>
                  <option value="m2">m² (Meter Persegi Karpet)</option>
                  <option value="set">set (Perlengkapan)</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">
                  Harga / Satuan (Rp) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="500"
                  step="500"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value ? Number(e.target.value) : '')}
                  placeholder="Contoh: 15000"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-sky-600"
                />
              </div>

              <div className="sm:col-span-1">
                <button
                  type="submit"
                  disabled={createServiceMutation.isPending}
                  className="w-full py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition-colors flex items-center justify-center disabled:opacity-50"
                  title="Simpan Kategori Baru"
                >
                  {createServiceMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Categories List & Search */}
        <div className="card-doppelrand overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Daftar Kategori Layanan & Tarif POS</h3>
              <p className="text-xs text-slate-500">Klik icon pensil untuk langsung mengubah harga kategori di database</p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama layanan atau satuan..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>

          {/* Service Items Table */}
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="py-12 flex justify-center items-center text-slate-400 text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                <span>Memuat kategori harga dari database...</span>
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Tidak ada kategori layanan laundry yang ditemukan.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredServices.map((svc) => (
                  <div
                    key={svc.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{svc.name}</h4>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 uppercase tracking-wider mt-0.5">
                          Satuan: {svc.unit}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      {editingId === svc.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="500"
                            step="500"
                            value={editingPrice}
                            onChange={(e) => setEditingPrice(e.target.value ? Number(e.target.value) : '')}
                            className="w-32 px-2 py-1 bg-white border border-sky-600 rounded text-xs font-mono font-bold text-slate-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSavePriceEdit(svc.id)}
                            disabled={updateServiceMutation.isPending}
                            className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                            title="Simpan Tarif Baru"
                          >
                            {updateServiceMutation.isPending && editingId === svc.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Check className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-mono font-bold text-slate-900 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200">
                          {formatRupiah(svc.pricePerUnit)} / {svc.unit}
                        </span>
                      )}

                      {editingId !== svc.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(svc.id);
                            setEditingPrice(svc.pricePerUnit);
                          }}
                          className="p-2 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 border border-transparent hover:border-sky-200 transition-colors"
                          title="Ubah Tarif Layanan Ini"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteService(svc.id)}
                        disabled={deleteServiceMutation.isPending}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors disabled:opacity-50"
                        title="Hapus Kategori Layanan Ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
