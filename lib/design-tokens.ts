export type OrderStatus = 'DITERIMA' | 'DICUCI' | 'SELESAI' | 'TRANSAKSI_DIAKHIRI';

export interface StatusConfig {
  label: string;
  badgeBg: string;
  badgeFg: string;
  dotBg: string;
  description: string;
  stepIndex: number;
}

export const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusConfig> = {
  DITERIMA: {
    label: 'Diterima',
    badgeBg: '#FEF3C7', // Amber 100
    badgeFg: '#D97706', // Amber 600
    dotBg: '#D97706',
    description: 'Pesanan masuk & menunggu antrean cuci.',
    stepIndex: 1,
  },
  DICUCI: {
    label: 'Dicuci',
    badgeBg: '#E0F2FE', // Sky 100
    badgeFg: '#0284C7', // Sky 600
    dotBg: '#0284C7',
    description: 'Pakaian sedang dalam proses cuci/pengeringan.',
    stepIndex: 2,
  },
  SELESAI: {
    label: 'Selesai',
    badgeBg: '#DCFCE7', // Green 100
    badgeFg: '#16A34A', // Green 600
    dotBg: '#16A34A',
    description: 'Pakaian telah rapi & siap diambil.',
    stepIndex: 3,
  },
  TRANSAKSI_DIAKHIRI: {
    label: 'Diakhiri',
    badgeBg: '#F1F5F9', // Slate 100
    badgeFg: '#475569', // Slate 600
    dotBg: '#475569',
    description: 'Pakaian telah diambil & transaksi diakhiri.',
    stepIndex: 4,
  },
};

/**
 * Format number to Indonesian Rupiah currency format
 * Standard Monospace typography requirement
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format Date to readable String
 */
export function formatDate(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Generate standardized order number LND-YYYYMMDD-XXX
 */
export function generateOrderNumber(sequence: number = 1): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const seq = String(sequence).padStart(3, '0');
  return `LND-${year}${month}${day}-${seq}`;
}
