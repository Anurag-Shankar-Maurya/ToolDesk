'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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
}

const ToolkitContext = createContext<ToolkitContextValue | null>(null);

function resolveInitialTheme(): ThemePreference {
  if (typeof window === 'undefined') return 'light';
  const saved = getSavedTheme();
  if (saved) return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function ToolkitProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemePreference>(resolveInitialTheme);
  const [favorites, setFavorites] = useState<string[]>(() => getFavorites());
  const [recents, setRecents] = useState<string[]>(() => getRecents());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemePreference = prev === 'light' ? 'dark' : 'light';
      saveTheme(next);
      return next;
    });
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
    setFavorites((prev) => {
      const exists = prev.includes(toolId);
      const next = exists ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
      saveFavorites(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (toolId: string) => favorites.includes(toolId),
    [favorites]
  );

  const recordRecent = useCallback((toolId: string) => {
    setRecents((prev) => {
      const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 6);
      saveRecents(next);
      return next;
    });
  }, []);

  const clearAllUserData = useCallback(() => {
    clearAllToolkitData();
    setFavorites([]);
    setRecents([]);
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
