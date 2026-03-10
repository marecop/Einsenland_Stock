import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const EXCHANGE_RATES: Record<string, number> = {
  ENY: 1,
  CNY: 5.0,
  USD: 1.3,
  EUR: 0.75
};

export function formatCurrency(value: number, lang: 'en' | 'zh' = 'en', currency: string = 'ENY', compact: boolean = false) {
  const options: Intl.NumberFormatOptions = {
    minimumFractionDigits: compact ? 0 : 2,
    maximumFractionDigits: 2,
    notation: compact ? 'compact' : 'standard',
  };

  if (currency === 'ENY') {
    const formatted = new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US', options).format(value);
    return `${formatted} ENY`;
  }
  
  return new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    ...options,
    style: 'currency',
    currency: currency,
  }).format(value);
}

export function formatNumber(value: number, lang: 'en' | 'zh' = 'en') {
  return new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    notation: value > 1000000 ? "compact" : "standard",
    maximumFractionDigits: 2
  }).format(value);
}

export function formatPercent(value: number, lang: 'en' | 'zh' = 'en') {
  return new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'always',
  }).format(value);
}
