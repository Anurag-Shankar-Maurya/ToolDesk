'use client';

import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  Printer,
  RotateCcw,
  Star,
} from 'lucide-react';
import { getCategoryById, type ToolMeta } from '@/lib/tools-registry';
import { t } from '@/lib/i18n';
import { useToolkit } from '@/components/ToolkitContext';

export function useClipboardCopy() {
  const { showToast } = useToolkit();

  return async (text: string) => {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('toast.copied'));
      return true;
    } catch {
      showToast(t('toast.copyFailed'), 'error');
      return false;
    }
  };
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface ToolWorkbenchProps {
  tool: ToolMeta;
  onNavigateHome: () => void;
  onSelectCategory: (categoryId: ToolMeta['categoryId']) => void;
  children: React.ReactNode;
}

export function ToolWorkbench({
  tool,
  onNavigateHome,
  onSelectCategory,
  children,
}: ToolWorkbenchProps) {
  const { isFavorite, toggleFavorite } = useToolkit();
  const category = getCategoryById(tool.categoryId);
  const favorite = isFavorite(tool.id);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header className="no-print border-b border-slate-200 pb-5 dark:border-slate-800">
        <nav
          aria-label="Breadcrumb"
          className="mb-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:text-slate-100"
          >
            {t('nav.allTools')}
          </button>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {category && (
            <>
              <button
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:text-slate-100"
              >
                {t(category.titleKey)}
              </button>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </>
          )}
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {t(tool.titleKey)}
          </span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {t(tool.titleKey)}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(tool.descriptionKey)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            aria-pressed={favorite}
            aria-label={favorite ? t('action.removeFavorite') : t('action.addFavorite')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap ${
              favorite
                ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${favorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{favorite ? 'Favorited' : 'Favorite'}</span>
          </button>
        </div>
      </header>

      <div>{children}</div>
    </div>
  );
}

export function SplitPanels({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">{children}</div>;
}

interface PanelCardProps {
  title?: string;
  meta?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function PanelCard({ title, meta, headerRight, children, className = '' }: PanelCardProps) {
  return (
    <section
      className={`flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-800/80 sm:p-5 ${className}`}
    >
      {(title || meta || headerRight) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            {title && (
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {title}
              </h2>
            )}
            {meta && (
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {meta}
              </span>
            )}
          </div>
          {headerRight && <div className="flex items-center gap-2">{headerRight}</div>}
        </div>
      )}
      <div className="flex-1">{children}</div>
    </section>
  );
}

export function ActionRow({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`no-print flex flex-wrap items-center gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-700/80 ${className}`}
    >
      {children}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function PrimaryButton({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600 whitespace-nowrap shrink-0 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 ${className}`}
    >
      {children}
    </button>
  );
}

export function CopyButton({
  value,
  label = t('action.copyResult'),
  compact = false,
}: {
  value: string;
  label?: string;
  compact?: boolean;
}) {
  const copy = useClipboardCopy();
  if (compact) {
    return (
      <button
        type="button"
        onClick={() => copy(value)}
        disabled={!value}
        aria-label={label}
        title={label}
        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
      >
        <Copy className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }
  return (
    <SecondaryButton onClick={() => copy(value)} disabled={!value}>
      <Copy className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </SecondaryButton>
  );
}

export function ClearButton({
  onClick,
  label = t('action.clear'),
  compact = false,
}: {
  onClick: () => void;
  label?: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }
  return (
    <SecondaryButton onClick={onClick}>
      <RotateCcw className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </SecondaryButton>
  );
}

export function DownloadButton({
  onClick,
  disabled = false,
  label = t('action.download'),
}: {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <SecondaryButton onClick={onClick} disabled={disabled}>
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </SecondaryButton>
  );
}

export function PrintButton({ label = t('action.print') }: { label?: string }) {
  return (
    <SecondaryButton onClick={() => window.print()}>
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </SecondaryButton>
  );
}

export function StatusBanner({
  tone,
  message,
}: {
  tone: 'error' | 'success' | 'warning';
  message: string;
}) {
  const styles =
    tone === 'error'
      ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-100'
      : tone === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100'
        : 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100';

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm ${styles}`}
    >
      {tone === 'success' ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      ) : (
        <AlertCircle
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            tone === 'error'
              ? 'text-red-600 dark:text-red-400'
              : 'text-amber-600 dark:text-amber-400'
          }`}
          aria-hidden="true"
        />
      )}
      <span>{message}</span>
    </div>
  );
}

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500';

export const textareaClass =
  'w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500';

export const monoTextareaClass = `${textareaClass} font-mono text-xs leading-relaxed`;
