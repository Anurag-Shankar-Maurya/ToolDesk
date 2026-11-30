'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  HelpCircle,
  Printer,
  RotateCcw,
  Star,
  X,
} from 'lucide-react';
import { getCategoryById, type ToolMeta } from '@/lib/tools-registry';
import { t } from '@/lib/i18n';
import { useToolkit } from '@/components/ToolkitContext';
import { CategoryIllustration } from '@/components/Illustrations';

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
  onNavigateHome?: () => void;
  onSelectCategory?: (categoryId: ToolMeta['categoryId']) => void;
  children: React.ReactNode;
}

export function ToolWorkbench({
  tool,
  onNavigateHome,
  onSelectCategory,
  children,
}: ToolWorkbenchProps) {
  const { isFavorite, toggleFavorite } = useToolkit();
  const [helpOpen, setHelpOpen] = useState(false);
  const category = getCategoryById(tool.categoryId);
  const favorite = isFavorite(tool.id);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <header className="no-print border-b border-slate-200/80 pb-6 dark:border-slate-800/80">
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500"
        >
          {onNavigateHome ? (
            <button
              type="button"
              onClick={onNavigateHome}
              className="transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:hover:text-slate-100 dark:focus-visible:outline-slate-200"
            >
              {t('nav.allTools')}
            </button>
          ) : (
            <Link
              href="/"
              className="transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:hover:text-slate-100 dark:focus-visible:outline-slate-200"
            >
              {t('nav.allTools')}
            </Link>
          )}
          <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          {category && (
            <>
              {onSelectCategory ? (
                <button
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  className="transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:hover:text-slate-100 dark:focus-visible:outline-slate-200"
                >
                  {t(category.titleKey)}
                </button>
              ) : (
                <span>{t(category.titleKey)}</span>
              )}
              <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
            </>
          )}
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {tool.slug}
          </span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-1.5">
            <h1 className="font-display text-3xl tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
              {t(tool.titleKey)}
            </h1>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {t(tool.descriptionKey)}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <CategoryIllustration
              categoryId={tool.categoryId}
              className="hidden h-11 w-18 text-slate-700 sm:block dark:text-slate-300"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHelpOpen((prev) => !prev)}
                aria-expanded={helpOpen}
                aria-controls={`tool-help-${tool.id}`}
                aria-label={helpOpen ? t('action.hideHelp') : t('action.showHelp')}
                title={t('action.showHelp')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap dark:focus-visible:outline-slate-100 ${
                  helpOpen
                    ? 'border-slate-900 bg-slate-900 text-[#FAF9F5] dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-slate-200 bg-white/90 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#171614] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-slate-100'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Help</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(tool.id)}
                aria-pressed={favorite}
                aria-label={favorite ? t('action.removeFavorite') : t('action.addFavorite')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap dark:focus-visible:outline-slate-100 ${
                  favorite
                    ? 'border-[#C25934]/40 bg-[#C25934]/10 text-[#C25934] dark:border-[#E07A54]/40 dark:bg-[#E07A54]/15 dark:text-[#E07A54]'
                    : 'border-slate-200 bg-white/90 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#171614] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-slate-100'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${favorite ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{favorite ? 'Favorited' : 'Favorite'}</span>
              </button>
            </div>
          </div>
        </div>

        {helpOpen && tool.helpItems.length > 0 && (
          <div
            id={`tool-help-${tool.id}`}
            role="region"
            aria-label={t('action.showHelp')}
            className="mt-5 rounded-2xl border border-slate-200/90 bg-white/90 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#171614] dark:text-slate-300"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-medium tracking-wider text-slate-900 uppercase dark:text-slate-100">
                {t('action.showHelp')}
              </span>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label={t('action.hideHelp')}
                className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <ul className="list-disc space-y-1.5 pl-4 leading-relaxed">
              {tool.helpItems.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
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
      className={`flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800/90 dark:bg-[#171614] ${className}`}
    >
      {(title || meta || headerRight) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            {title && (
              <h2 className="text-sm font-medium tracking-tight text-slate-900 dark:text-slate-100">
                {title}
              </h2>
            )}
            {meta && (
              <span className="font-mono text-[11px] text-slate-400 tabular-nums dark:text-slate-500">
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
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-[#FAF9F5] transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:bg-[#FAF9F5] dark:text-slate-900 dark:hover:bg-slate-200 dark:focus-visible:outline-slate-100 whitespace-nowrap shrink-0 ${className}`}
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
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-800 dark:bg-[#1C1B18] dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:focus-visible:outline-slate-200 whitespace-nowrap shrink-0 ${className}`}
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
        className="inline-flex items-center justify-center rounded-lg border border-slate-200/90 bg-white p-1.5 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-800 dark:bg-[#1C1B18] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-slate-200"
      >
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    );
  }
  return (
    <SecondaryButton onClick={() => copy(value)} disabled={!value}>
      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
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
        className="inline-flex items-center justify-center rounded-lg border border-slate-200/90 bg-white p-1.5 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-800 dark:bg-[#1C1B18] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-slate-200"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    );
  }
  return (
    <SecondaryButton onClick={onClick}>
      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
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
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </SecondaryButton>
  );
}

export function PrintButton({ label = t('action.print') }: { label?: string }) {
  return (
    <SecondaryButton onClick={() => window.print()}>
      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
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
  'w-full rounded-xl border border-slate-200/90 bg-[#FAF9F5]/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-[#121110] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-500 dark:focus:bg-[#1A1916]';

export const textareaClass =
  'w-full rounded-xl border border-slate-200/90 bg-[#FAF9F5]/70 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-[#121110] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-500 dark:focus:bg-[#1A1916]';

export const monoTextareaClass = `${textareaClass} font-mono text-xs leading-relaxed`;
