import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';

export function normalizeEgyptPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('20')) return digits;
  if (digits.startsWith('01')) return `20${digits.slice(1)}`;
  if (digits.startsWith('0')) return `20${digits.slice(1)}`;
  return digits;
}

export function openWhatsApp(phone: string, message = '') {
  const normalized = normalizeEgyptPhone(phone);
  if (!normalized) return;
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${normalized}${encoded ? `?text=${encoded}` : ''}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function makePhoneCall(phone: string) {
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (!cleaned) return;
  window.location.href = `tel:${cleaned}`;
}

export function formatCurrency(amount: number, lang: 'ar' | 'en' = 'ar'): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `${num.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${lang === 'ar' ? 'ج.م' : 'EGP'}`;
}

export function daysUntil(isoDate?: string): number | null {
  if (!isoDate) return null;
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) return null;
  return Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
}

export async function shareApp(lang: 'ar' | 'en') {
  const title = lang === 'ar' ? "تطبيق مؤتمن (Mo'taman)" : "Mo'taman App (مؤتمن)";
  const text =
    lang === 'ar'
      ? "جرّب تطبيق مؤتمن لإدارة التجار والعملاء والحسابات والأقساط والمخزون والمحادثات بأمان. تطوير: Ashraf Salah"
      : "Try Mo'taman app for secure merchant & customer management, accounts, installments, inventory & chat. Developed by Ashraf Salah.";
  const url = window.location.href.split('?')[0];

  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title, text, url, dialogTitle: title });
      return true;
    }
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return true;
    }
    await navigator.clipboard.writeText(`${title}\n${text}\n${url}`);
    return true;
  } catch {
    return false;
  }
}

export async function createMerchantHomeShortcut(merchantId: string, merchantName: string): Promise<string> {
  const base = window.location.href.split('?')[0].split('#')[0];
  const shortcutUrl = `${base}?merchant=${encodeURIComponent(merchantId)}`;
  try {
    await navigator.clipboard.writeText(shortcutUrl);
  } catch {
    // ignore clipboard block
  }
  return shortcutUrl;
}
