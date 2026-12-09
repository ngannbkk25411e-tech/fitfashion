export type VoucherType = 'percentage' | 'fixed' | 'free_shipping';

export type Voucher = {
  id: string;
  code: string;
  title: string;
  description: string;
  type: VoucherType;
  value: number;
  minSubtotal: number;
  maxDiscount?: number;
};

export const vouchers: Voucher[] = [
  {
    id: 'welcome10',
    code: 'WELCOME10',
    title: '10% OFF',
    description: 'Save 10% on orders from 300,000₫. Maximum discount 100,000₫.',
    type: 'percentage',
    value: 10,
    minSubtotal: 300000,
    maxDiscount: 100000
  },
  {
    id: 'save50k',
    code: 'SAVE50K',
    title: '50,000₫ OFF',
    description: 'Get 50,000₫ off orders from 500,000₫.',
    type: 'fixed',
    value: 50000,
    minSubtotal: 500000
  },
  {
    id: 'freeship',
    code: 'FREESHIP',
    title: 'FREE STANDARD SHIPPING',
    description: 'Enjoy free Standard delivery. Express delivery is excluded.',
    type: 'free_shipping',
    value: 1,
    minSubtotal: 0
  }
];

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount);
}
