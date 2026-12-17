import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const createCustomerSchema = z.object({
  name: z.string().min(2, "Nama pelanggan minimal 2 karakter"),
  phoneNumber: z.string().min(8, "Nomor telepon minimal 8 digit"),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

export const createOrderSchema = z.object({
  customerName: z.string().min(2, "Nama pelanggan minimal 2 karakter"),
  customerPhone: z.string().min(8, "Nomor telepon minimal 8 digit"),
  laundryDetails: z.string().min(3, "Detail laundry minimal 3 karakter"),
  totalPrice: z.coerce.number().positive("Total harga harus lebih dari 0"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const updateOrderStatusSchema = z.object({
  orderId: z.string().uuid("ID order tidak valid"),
  status: z.enum(["DITERIMA", "DICUCI", "SELESAI", "TRANSAKSI_DIAKHIRI"], {
    message: "Status order tidak valid",
  }),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const financeFilterSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export type FinanceFilterInput = z.infer<typeof financeFilterSchema>;

export const updateOutletSettingsSchema = z.object({
  outletName: z.string().min(2, "Nama outlet minimal 2 karakter"),
  address: z.string().min(5, "Alamat minimal 5 karakter"),
  phoneNumber: z.string().min(8, "Nomor telepon minimal 8 digit"),
  bankName: z.string().min(2, "Nama bank minimal 2 karakter"),
  bankAccountNumber: z.string().min(5, "Nomor rekening minimal 5 digit"),
  bankAccountName: z.string().min(2, "Nama pemilik rekening minimal 2 karakter"),
  qrisPayload: z.string().optional(),
  qrisImageUrl: z.string().optional(),
  receiptFooterMessage: z.string().min(3, "Pesan footer struk minimal 3 karakter"),
});

export type UpdateOutletSettingsInput = z.infer<typeof updateOutletSettingsSchema>;

export const createLaundryServiceSchema = z.object({
  name: z.string().min(2, "Nama layanan minimal 2 karakter"),
  unit: z.string().min(1, "Satuan wajib diisi (kg, pcs, pasang, dll)"),
  pricePerUnit: z.coerce.number().positive("Harga per satuan harus lebih dari 0"),
});

export type CreateLaundryServiceInput = z.infer<typeof createLaundryServiceSchema>;


