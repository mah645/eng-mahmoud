import { InstapayConfigDoc } from '../types';

export const DEFAULT_INSTAPAY_NUMBER = '01201039497';
export const DEFAULT_INSTAPAY_HOLDER = 'ENG Mahmoud Reda';
export const DEFAULT_TERM_FEE_EGP = 250;

export const DEFAULT_INSTAPAY_CONFIG: Omit<InstapayConfigDoc, 'updatedBy' | 'updatedAt'> = {
  id: 'instapay',
  instapayNumber: DEFAULT_INSTAPAY_NUMBER,
  instapayHandle: '',
  accountHolder: DEFAULT_INSTAPAY_HOLDER,
  termFeeEgp: DEFAULT_TERM_FEE_EGP,
  instructionsAr:
    'افتح تطبيق InstaPay واختر التحويل إلى رقم هاتف، أدخل 01201039497 ثم اكتب اسمك في الملاحظات وأدخل رقم المرجع أدناه.',
  instructionsEn:
    'Open InstaPay, choose Send to Mobile Number, enter 01201039497, include your full name in the transfer note, and submit your transfer reference below.',
};

export function sanitizeHttpUrl(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}
