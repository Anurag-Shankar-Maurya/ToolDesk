'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { Check, AlertCircle, X } from 'lucide-react';
import {
  clearAllToolkitData,
  getFavorites,
  getRecents,
  getSavedTheme,
  saveFavorites,
  saveRecents,
  saveTheme,
  type ThemePreference,
} from '@/lib/storage';
import { t } from '@/lib/i18n';
import type { AudienceGroup, CategoryId } from '@/lib/tools-registry';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

interface ToolkitContextValue {
  theme: ThemePreference;
  toggleTheme: () => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  recents: string[];
  recordRecent: (toolId: string) => void;
  showToast: (text: string, tone?: 'success' | 'error') => void;
  clearAllUserData: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  audienceFilter: 'all' | AudienceGroup;
  setAudienceFilter: (a: 'all' | AudienceGroup) => void;
  activeCategory: CategoryId | null;
  setActiveCategory: (c: CategoryId | null) => void;
}

const ToolkitContext = createContext<ToolkitContextValue | null>(null);

// External store listeners for localStorage-backed preferences
const storeListeners = new Set<() => void>();

function emitStoreChange() {
  for (const listener of storeListeners) {
    listener();
  }
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  const handleStorage = () => listener();
  window.addEventListener('storage', handleStorage);
  return () => {
    storeListeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function getThemeSnapshot(): ThemePreference {
  const saved = getSavedTheme();
  if (saved) return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getFavoritesJsonSnapshot(): string {
  return JSON.stringify(getFavorites());
}

function getRecentsJsonSnapshot(): string {
  return JSON.stringify(getRecents());
}

export function ToolkitProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<ThemePreference>(
    subscribeStore,
    getThemeSnapshot,
    () => 'light'
  );
  const favoritesJson = useSyncExternalStore(
    subscribeStore,
    getFavoritesJsonSnapshot,
    () => '[]'
  );
  const recentsJson = useSyncExternalStore(
    subscribeStore,
    getRecentsJsonSnapshot,
    () => '[]'
  );

  const favorites = useMemo<string[]>(() => {
    try {
      return JSON.parse(favoritesJson) as string[];
    } catch {
      return [];
    }
  }, [favoritesJson]);

  const recents = useMemo<string[]>(() => {
    try {
      return JSON.parse(recentsJson) as string[];
    } catch {
      return [];
    }
  }, [recentsJson]);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState<'all' | AudienceGroup>('all');
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const current = getThemeSnapshot();
    const next: ThemePreference = current === 'light' ? 'dark' : 'light';
    saveTheme(next);
    emitStoreChange();
  }, []);

  const showToast = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleFavorite = useCallback((toolId: string) => {
    const prev = getFavorites();
    const exists = prev.includes(toolId);
    const next = exists ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
    saveFavorites(next);
    emitStoreChange();
  }, []);

  const isFavorite = useCallback(
    (toolId: string) => favorites.includes(toolId),
    [favorites]
  );

  const recordRecent = useCallback((toolId: string) => {
    const prev = getRecents();
    const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 6);
    saveRecents(next);
    emitStoreChange();
  }, []);

  const clearAllUserData = useCallback(() => {
    clearAllToolkitData();
    emitStoreChange();
    showToast(t('toast.dataWiped'));
  }, [showToast]);

  return (
    <ToolkitContext.Provider
      value={{
        theme,
        toggleTheme,
        favorites,
        toggleFavorite,
        isFavorite,
        recents,
        recordRecent,
        showToast,
        clearAllUserData,
        searchQuery,
        setSearchQuery,
        audienceFilter,
        setAudienceFilter,
        activeCategory,
        setActiveCategory,
      }}
    >
      {children}

      {/* Accessible Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="no-print pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium shadow-sm ${
              toast.tone === 'error'
                ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100'
                : 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
            }`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            )}
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label={t('pwa.close')}
              className="ml-1 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToolkitContext.Provider>
  );
}

export function useToolkit(): ToolkitContextValue {
  const ctx = useContext(ToolkitContext);
  if (!ctx) {
    throw new Error('useToolkit must be used inside ToolkitProvider');
  }
  return ctx;
}
