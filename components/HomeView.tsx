'use client';

import React, { useMemo } from 'react';
import {
  ArrowRight,
  Binary,
  Braces,
  CalendarDays,
  CalendarRange,
  CaseSensitive,
  CheckSquare,
  Clock,
  FileDiff,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  Globe,
  Hash,
  KeyRound,
  Landmark,
  Link2,
  Palette,
  Percent,
  ReceiptText,
  Regex,
  Search,
  Star,
} from 'lucide-react';
import {
  CATEGORIES,
  TOOLS,
  getCategoryById,
  getToolById,
  type AudienceGroup,
  type CategoryId,
  type ToolMeta,
} from '@/lib/tools-registry';
import { t } from '@/lib/i18n';
import { useToolkit } from '@/components/ToolkitContext';
import { siteConfig } from '@/config/site';

export const TOOL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'word-counter': FileText,
  'case-converter': CaseSensitive,
  'text-diff': FileDiff,
  'csv-viewer': FileSpreadsheet,
  'loan-calculator': Landmark,
  'percentage-calculator': Percent,
  'date-difference': CalendarDays,
  'working-days': CalendarRange,
  'timezone-converter': Globe,
  'invoice-generator': ReceiptText,
  'pomodoro-timer': Clock,
  'todo-list': CheckSquare,
  'password-generator': KeyRound,
  'json-formatter': Braces,
  'regex-tester': Regex,
  base64: Binary,
  'url-codec': Link2,
  'hash-generator': Hash,
  'uuid-generator': Fingerprint,
  'color-converter': Palette,
};

interface HomeViewProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  audienceFilter: 'all' | AudienceGroup;
  onAudienceChange: (a: 'all' | AudienceGroup) => void;
  activeCategory: CategoryId | null;
  onClearCategory: () => void;
  onOpenTool: (toolId: string) => void;
  onOpenPrivacy: () => void;
}

export function HomeView({
  searchQuery,
  onSearchChange,
  audienceFilter,
  onAudienceChange,
  activeCategory,
  onClearCategory,
  onOpenTool,
  onOpenPrivacy,
}: HomeViewProps) {
  const { favorites, recents, isFavorite, toggleFavorite } = useToolkit();

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingTools = useMemo(() => {
    return TOOLS.filter((tool) => {
      if (activeCategory && tool.categoryId !== activeCategory) return false;
      const cat = getCategoryById(tool.categoryId);
      if (audienceFilter !== 'all' && cat?.audience !== audienceFilter) return false;
      if (!normalizedQuery) return true;
      const title = t(tool.titleKey).toLowerCase();
      const desc = t(tool.descriptionKey).toLowerCase();
      const catName = cat ? t(cat.titleKey).toLowerCase() : '';
      return (
        title.includes(normalizedQuery) ||
        desc.includes(normalizedQuery) ||
        catName.includes(normalizedQuery) ||
        tool.keywords.some((kw) => kw.includes(normalizedQuery))
      );
    });
  }, [activeCategory, audienceFilter, normalizedQuery]);

  const favoriteTools = useMemo(
    () => favorites.map((id) => getToolById(id)).filter((x): x is ToolMeta => Boolean(x)),
    [favorites]
  );

  const recentTools = useMemo(
    () => recents.map((id) => getToolById(id)).filter((x): x is ToolMeta => Boolean(x)),
    [recents]
  );

  const visibleCategories = useMemo(() => {
    return CATEGORIES.filter((cat) => {
      if (activeCategory && cat.id !== activeCategory) return false;
      if (audienceFilter !== 'all' && cat.audience !== audienceFilter) return false;
      return matchingTools.some((tool) => tool.categoryId === cat.id);
    });
  }, [activeCategory, audienceFilter, matchingTools]);

  const renderToolCard = (tool: ToolMeta) => {
    const Icon = TOOL_ICONS[tool.id] ?? FileText;
    const cat = getCategoryById(tool.categoryId);
    const fav = isFavorite(tool.id);

    return (
      <div
        key={tool.id}
        className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/80 dark:hover:border-slate-700"
      >
        <div>
          <div className="mb-2.5 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {cat ? t(cat.titleKey) : ''}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(tool.id);
              }}
              aria-pressed={fav}
              aria-label={fav ? t('action.removeFavorite') : t('action.addFavorite')}
              className={`rounded p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                fav
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400'
              }`}
            >
              <Star className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenTool(tool.id)}
            className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
              {t(tool.titleKey)}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {t(tool.descriptionKey)}
            </p>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenTool(tool.id)}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
        >
          <span>Open tool</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      {/* Friendly intro & Prominent Search */}
      <section className="space-y-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="max-w-2xl space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 text-balance sm:text-3xl dark:text-slate-100">
            {siteConfig.name}
          </h1>
          <p className="text-sm text-slate-600 sm:text-base dark:text-slate-300">
            {t('home.intro')}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('home.privacyLine')}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-xl">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="home-tool-search" className="sr-only">
              {t('home.searchPlaceholder')}
            </label>
            <input
              id="home-tool-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('home.searchPlaceholder')}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-800/80"
            role="group"
            aria-label="Filter by audience"
          >
            {(
              [
                { id: 'all', label: t('home.filterAll') },
                { id: 'office', label: t('home.filterOffice') },
                { id: 'productivity', label: t('home.filterProductivity') },
                { id: 'developer', label: t('home.filterDeveloper') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onAudienceChange(tab.id);
                  if (activeCategory) onClearCategory();
                }}
                aria-pressed={audienceFilter === tab.id && !activeCategory}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  audienceFilter === tab.id && !activeCategory
                    ? 'bg-blue-600 text-white dark:bg-blue-500'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeCategory && (
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span>
              Category: <strong>{t(getCategoryById(activeCategory)!.titleKey)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onClearCategory}
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {t('home.resetFilter')}
            </button>
          </div>
        )}
      </section>

      {/* Favorites & Recently Used (only when browsing unfiltered) */}
      {!normalizedQuery && !activeCategory && audienceFilter === 'all' && (
        <>
          {favoriteTools.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t('nav.favorites')}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {favoriteTools.length === 1
                    ? t('home.toolCountSingular')
                    : t('home.toolCountPlural', { count: favoriteTools.length })}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteTools.map(renderToolCard)}
              </div>
            </section>
          )}

          {recentTools.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t('nav.recent')}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {recentTools.slice(0, 3).map(renderToolCard)}
              </div>
            </section>
          )}
        </>
      )}

      {/* Categorized Tools Grid */}
      {visibleCategories.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-800/80">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t('home.noResultsTitle')}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t('home.noResultsBody')}
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onAudienceChange('all');
              onClearCategory();
            }}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {t('home.resetFilter')}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {visibleCategories.map((cat) => {
            const catTools = matchingTools.filter((tool) => tool.categoryId === cat.id);
            return (
              <section key={cat.id} className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {t(cat.titleKey)}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t(cat.descriptionKey)}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {catTools.length === 1
                      ? t('home.toolCountSingular')
                      : t('home.toolCountPlural', { count: catTools.length })}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {catTools.map(renderToolCard)}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 pt-6 pb-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            {siteConfig.name} · {t('footer.privacyNote')}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>{t('footer.shortcutsNote')}</span>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="hover:text-slate-900 hover:underline dark:hover:text-slate-200"
            >
              {t('nav.privacy')}
            </button>
            <a
              href={siteConfig.feedbackHref}
              className="hover:text-slate-900 hover:underline dark:hover:text-slate-200"
            >
              {t('nav.feedback')}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
