export type ThemePreference = 'light' | 'dark';

const KEYS = {
  theme: 'toolkit_theme',
  favorites: 'toolkit_favorites',
  recents: 'toolkit_recents',
  todos: 'toolkit_todos',
  invoice: 'toolkit_invoice_draft',
  holidays: 'toolkit_holidays',
} as const;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedTheme(): ThemePreference | null {
  if (!isBrowser()) return null;
  const val = window.localStorage.getItem(KEYS.theme);
  return val === 'dark' || val === 'light' ? val : null;
}

export function saveTheme(theme: ThemePreference): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore
  }
}

export function getFavorites(): string[] {
  return readStorage<string[]>(KEYS.favorites, []);
}

export function saveFavorites(ids: string[]): void {
  writeStorage(KEYS.favorites, ids);
}

export function getRecents(): string[] {
  return readStorage<string[]>(KEYS.recents, []);
}

export function saveRecents(ids: string[]): void {
  writeStorage(KEYS.recents, ids.slice(0, 6));
}

export const STORAGE_KEYS = KEYS;

export function clearAllToolkitData(): void {
  if (!isBrowser()) return;
  try {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}
