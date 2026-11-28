import { en, type TranslationKey } from '@/locales/en';

export function t(key: TranslationKey, vars?: Record<string, string | number>): string {
  let value: string = en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      value = value.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return value;
}
