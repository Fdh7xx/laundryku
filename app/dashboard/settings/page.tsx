'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Store, Save, CreditCard, QrCode, Printer, Loader2, Sparkles, ImageIcon } from 'lucide-react';
import { getOutletSettingsAction, updateOutletSettingsAction } from '@/app/actions/outlet';

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    outletName: '',
    address: '',
    phoneNumber: '',
    bankName: '',
    bankAccountNumber: '',
    bankAccountName: '',
    qrisPayload: '',
    qrisImageUrl: '',
    receiptFooterMessage: '',
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isUploadingBucket, setIsUploadingBucket] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ['outletSettings'],
    queryFn: async () => {
      const res = await getOutletSettingsAction();
      if (!res.success) throw new Error((res as any).error || 'Gagal memuat pengaturan');
      return res.data;
    }
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        outletName: settings.outletName || '',
        address: settings.address || '',
        phoneNumber: settings.phoneNumber || '',
        bankName: settings.bankName || '',
        bankAccountNumber: settings.bankAccountNumber || '',
        bankAccountName: settings.bankAccountName || '',
        qrisPayload: settings.qrisPayload || '',
        qrisImageUrl: settings.qrisImageUrl || '',
        receiptFooterMessage: settings.receiptFooterMessage || '',
      });
    }
  }, [settings]);

  const saveSettingsMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await updateOutletSettingsAction(data);
      if (!res.success) throw new Error((res as any).error || 'Gagal menyimpan pengaturan');
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outletSettings'] });
      setSuccessMsg('Pengaturan informasi outlet & QRIS berhasil diperbarui ke database!');
      setTimeout(() => setSuccessMsg(''), 4000);
    },
    onError: (err: any) => {
      setErrorMsg(err.message || 'Gagal menyimpan pengaturan');
    }
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveImageToDatabase = async (imageUrl: string) => {
    try {
      const updatedData = { ...formData, qrisImageUrl: imageUrl };
      setFormData(updatedData);
      
      const res = await updateOutletSettingsAction(updatedData);
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['outletSettings'] });
        setSuccessMsg(imageUrl ? 'Gambar QRIS baru berhasil disimpan!' : 'Gambar QRIS berhasil dihapus!');
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setErrorMsg(res.error || 'Gagal memperbarui gambar QRIS');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menyimpan data gambar');
    }
  };

  const handleDeleteImage = async () => {
    if (!formData.qrisImageUrl) return;
    if (!confirm('Apakah Anda yakin ingin menghapus gambar QRIS ini?')) return;

    try {
      const oldUrl = formData.qrisImageUrl;
      const { deleteQrisFromSupabaseBucket } = await import('@/lib/supabase');
      await deleteQrisFromSupabaseBucket(oldUrl);
      await saveImageToDatabase('');
    } catch (err: any) {
      console.error('Error deleting image:', err);
      await saveImageToDatabase('');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setSuccessMsg('');

    const MAX_SIZE_BYTES = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg(`Ukuran file ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal 5 MB. Silakan pilih gambar yang lebih kecil.`);
      e.target.value = '';
      return;
    }

    setIsUploadingBucket(true);
    const oldImageUrl = formData.qrisImageUrl;

    try {
      const { uploadQrisToSupabaseBucket, deleteQrisFromSupabaseBucket } = await import('@/lib/supabase');
      const bucketRes = await uploadQrisToSupabaseBucket(file);

      if (bucketRes.success && bucketRes.url) {
        await saveImageToDatabase(bucketRes.url);
        if (oldImageUrl && oldImageUrl !== bucketRes.url) {
          deleteQrisFromSupabaseBucket(oldImageUrl);
        }
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDimension = 1000;

          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          let finalImageUrl = event.target?.result as string;
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            finalImageUrl = canvas.toDataURL('image/jpeg', 0.85);
          }

          await saveImageToDatabase(finalImageUrl);
          if (oldImageUrl) {
            deleteQrisFromSupabaseBucket(oldImageUrl);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);

    } catch (err: any) {
      console.error('Bucket upload error:', err);
    } finally {
      setIsUploadingBucket(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    saveSettingsMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400 text-xs">
        <Loader2 className="w-6 h-6 animate-spin text-sky-600" />
        <span>Memuat pengaturan outlet dari database...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="sticky top-0 lg:top-0 z-20 bg-slate-50/95 backdrop-blur-md -mt-5 pt-5 pb-3.5 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Pengaturan Informasi Outlet & QRIS</h2>
        <p className="text-xs text-slate-500">
          Kelola profil outlet, rekening bank pembayaran, foto QRIS resmi, dan footer nota cetak thermal 58mm.
        </p>
      </div>

      {/* Success Notification Alert */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2 animate-in fade-in duration-200">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error Notification Alert */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium animate-in fade-in duration-200">
          {errorMsg}
        </div>
      )}

      {/* Outlet Form Settings */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Outlet Identity */}
        <div className="card-doppelrand p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Store className="w-4 h-4 text-sky-600" />
            1. Identitas & Kontak Outlet
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Outlet Laundry <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.outletName}
                onChange={(e) => handleChange('outletName', e.target.value)}
                placeholder="Contoh: Laundry Ku Outlet 1"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Alamat Lengkap Outlet <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Alamat lengkap outlet..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nomor Telepon / WhatsApp Outlet <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.phoneNumber}
                onChange={(e) => handleChange('phoneNumber', e.target.value)}
                placeholder="Contoh: 0812-3456-7890"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>
        </div>

        {/* Section 2: QRIS Bank Image Upload */}
        <div className="card-doppelrand p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="w-4 h-4 text-red-600" />
            2. Gambar QRIS Resmi Bank (Upload Gambar)
          </h3>

          <p className="text-xs text-slate-500">
            Upload gambar QRIS resmi outlet yang terdaftar dari bank (BCA, Mandiri, BRI, Danamon, GoPay, dll). Gambar ini akan otomatis ditampilkan pada kasir saat transaksi QRIS.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            {/* Image Preview Box */}
            <div className="sm:col-span-4 flex flex-col items-center justify-center p-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl">
              {formData.qrisImageUrl ? (
                <div className="relative group text-center space-y-2">
                  <img
                    src={formData.qrisImageUrl}
                    alt="Preview QRIS Official"
                    className="max-h-40 object-contain rounded-lg shadow-xs border border-slate-200 mx-auto"
                  />
                  <button
                    type="button"
                    onClick={handleDeleteImage}
                    className="text-[10px] text-red-600 hover:underline font-semibold"
                  >
                    Hapus Gambar
                  </button>
                </div>
              ) : (
                <div className="py-6 text-center text-slate-400 space-y-1">
                  <ImageIcon className="w-8 h-8 mx-auto stroke-1" />
                  <p className="text-[11px]">Belum ada gambar QRIS</p>
                </div>
              )}
            </div>

            {/* Upload Button Input */}
            <div className="sm:col-span-8 space-y-3">
              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Pilih File Gambar QRIS <span className="text-slate-400 font-normal">(Batas Maksimal: 5 MB)</span></span>
                  {isUploadingBucket && (
                    <span className="text-[11px] text-sky-600 font-medium flex items-center gap-1">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengunggah ke Supabase Bucket...</span>
                    </span>
                  )}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploadingBucket}
                  onChange={handleImageUpload}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 cursor-pointer disabled:opacity-50"
                />
              </label>

              <div className="pt-2 border-t border-slate-100">
                <label className="block text-[11px] font-medium text-slate-600 mb-1 flex items-center justify-between">
                  <span>Atau Masukkan URL Gambar QRIS (Direct Image URL)</span>
                  {formData.qrisImageUrl.startsWith('data:') && (
                    <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ✓ Gambar Ter-upload & Terkompresi
                    </span>
                  )}
                </label>
                <input
                  type="url"
                  value={formData.qrisImageUrl.startsWith('data:') ? '' : formData.qrisImageUrl}
                  onChange={(e) => handleChange('qrisImageUrl', e.target.value)}
                  placeholder={formData.qrisImageUrl.startsWith('data:') ? 'Menggunakan gambar ter-upload...' : 'https://domain.com/qris-outlet.png'}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-600 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Bank Account */}
        <div className="card-doppelrand p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            3. Pengaturan Rekening Bank Transfer
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Bank</label>
              <input
                type="text"
                required
                value={formData.bankName}
                onChange={(e) => handleChange('bankName', e.target.value)}
                placeholder="Contoh: BCA / Mandiri / BRI"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nomor Rekening</label>
              <input
                type="text"
                required
                value={formData.bankAccountNumber}
                onChange={(e) => handleChange('bankAccountNumber', e.target.value)}
                placeholder="Contoh: 1234567890"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Atas Nama (Pemilik Rekening)</label>
              <input
                type="text"
                required
                value={formData.bankAccountName}
                onChange={(e) => handleChange('bankAccountName', e.target.value)}
                placeholder="Contoh: Laundry Ku Store"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Struk Thermal Footer */}
        <div className="card-doppelrand p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Printer className="w-4 h-4 text-slate-700" />
            4. Pesan Footer Struk Thermal 58mm
          </h3>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Pesan Catatan Footer</label>
            <input
              type="text"
              required
              value={formData.receiptFooterMessage}
              onChange={(e) => handleChange('receiptFooterMessage', e.target.value)}
              placeholder="Contoh: Terima kasih atas kepercayaan Anda!"
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-sky-600"
            />
          </div>
        </div>

        {/* Save Outlet Form Button */}
        <button
          type="submit"
          disabled={saveSettingsMutation.isPending}
          className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-md shadow-sky-600/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
        >
          {saveSettingsMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Menyimpan Pengaturan Outlet...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Simpan Informasi Outlet & QRIS</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
