'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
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
import {
  CategoryIllustration,
  EmptySearchIllustration,
  HeroAtelierIllustration,
} from '@/components/Illustrations';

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
}

export function HomeView({
  searchQuery,
  onSearchChange,
  audienceFilter,
  onAudienceChange,
  activeCategory,
  onClearCategory,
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
        tool.slug.toLowerCase().includes(normalizedQuery) ||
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
    const fav = isFavorite(tool.id);

    return (
      <div
        key={tool.id}
        className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/85 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-[0_12px_32px_-16px_rgba(22,21,19,0.12)] dark:border-slate-800/90 dark:bg-[#171614]/85 dark:hover:border-slate-700 dark:hover:bg-[#1B1A17]"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
            {tool.slug}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(tool.id);
            }}
            aria-pressed={fav}
            aria-label={fav ? t('action.removeFavorite') : t('action.addFavorite')}
            className={`rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
              fav
                ? 'text-[#C25934] dark:text-[#E07A54]'
                : 'text-slate-300 opacity-75 hover:text-slate-600 group-hover:opacity-100 dark:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <Link
          href={tool.slug}
          className="block flex-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-medium tracking-tight text-slate-900 transition-colors group-hover:text-[#C25934] dark:text-slate-100 dark:group-hover:text-[#E07A54]">
              {t(tool.titleKey)}
            </h3>
            <ArrowUpRight
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C25934] dark:text-slate-600 dark:group-hover:text-[#E07A54]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t(tool.descriptionKey)}
          </p>
        </Link>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-14">
      {/* Minimalist Editorial Hero */}
      <section className="border-b border-slate-200/80 pb-10 dark:border-slate-800/80">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <p className="font-mono text-[11px] tracking-[0.16em] text-slate-400 uppercase dark:text-slate-500">
                {t('home.privacyLine')}
              </p>
              <h1 className="font-display text-4xl leading-[1.06] tracking-tight text-slate-900 text-balance sm:text-5xl lg:text-[3.4rem] dark:text-slate-100">
                Quiet instruments for{' '}
                <em className="italic text-[#C25934] dark:text-[#E07A54]">
                  everyday work.
                </em>
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                {t('home.intro')}
              </p>
            </div>

            {/* Search + Quiet Filter Tabs */}
            <div className="space-y-3.5 pt-1">
              <div className="relative max-w-lg">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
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
                  className="w-full rounded-full border border-slate-200/90 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-400 focus:outline-none dark:border-slate-800 dark:bg-[#171614] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-600"
                />
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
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
                ).map((tab) => {
                  const active = audienceFilter === tab.id && !activeCategory;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        onAudienceChange(tab.id);
                        if (activeCategory) onClearCategory();
                      }}
                      aria-pressed={active}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-slate-900 text-[#FAF9F5] dark:bg-[#FAF9F5] dark:text-slate-900'
                          : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <HeroAtelierIllustration className="w-full max-w-[330px] text-slate-800 sm:max-w-[360px] dark:text-slate-200" />
          </div>
        </div>

        {activeCategory && (
          <div className="mt-5 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span>
              Category: <strong>{t(getCategoryById(activeCategory)!.titleKey)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onClearCategory}
              className="font-medium text-[#C25934] hover:underline dark:text-[#E07A54]"
            >
              {t('home.resetFilter')}
            </button>
          </div>
        )}
      </section>

      {/* Minimalist Quick-Access Shelf for Favorites & Recents */}
      {!normalizedQuery &&
        !activeCategory &&
        audienceFilter === 'all' &&
        (favoriteTools.length > 0 || recentTools.length > 0) && (
          <section className="-mt-6 flex flex-col gap-3 border-b border-slate-200/70 pb-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 dark:border-slate-800/70">
            {favoriteTools.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase dark:text-slate-500">
                  {t('nav.favorites')}
                </span>
                {favoriteTools.map((tool) => (
                  <Link
                    key={tool.id}
                    href={tool.slug}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-800 transition-colors hover:border-[#C25934] dark:border-slate-800 dark:bg-[#171614] dark:text-slate-200 dark:hover:border-[#E07A54]"
                  >
                    <Star className="h-3 w-3 fill-current text-[#C25934] dark:text-[#E07A54]" aria-hidden="true" />
                    <span>{t(tool.titleKey)}</span>
                  </Link>
                ))}
              </div>
            )}

            {recentTools.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase dark:text-slate-500">
                  {t('nav.recent')}
                </span>
                {recentTools.slice(0, 4).map((tool) => (
                  <Link
                    key={tool.id}
                    href={tool.slug}
                    className="inline-flex items-center rounded-full border border-slate-200/80 bg-transparent px-3 py-1 text-xs text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-100"
                  >
                    {t(tool.titleKey)}
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

      {/* Categorized Tools Grid */}
      {visibleCategories.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white/80 px-6 py-14 text-center dark:border-slate-800 dark:bg-[#171614]/80">
          <EmptySearchIllustration className="mb-4 h-20 w-32 text-slate-700 dark:text-slate-300" />
          <h2 className="font-display text-2xl text-slate-900 dark:text-slate-100">
            {t('home.noResultsTitle')}
          </h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t('home.noResultsBody')}
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onAudienceChange('all');
              onClearCategory();
            }}
            className="mt-5 rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-[#FAF9F5] transition-colors hover:bg-slate-800 dark:bg-[#FAF9F5] dark:text-slate-900 dark:hover:bg-slate-200"
          >
            {t('home.resetFilter')}
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {visibleCategories.map((cat) => {
            const catTools = matchingTools.filter((tool) => tool.categoryId === cat.id);
            return (
              <section key={cat.id} className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/70 pb-4 dark:border-slate-800/75">
                  <div className="flex items-center gap-4">
                    <CategoryIllustration
                      categoryId={cat.id}
                      className="h-12 w-20 shrink-0 text-slate-800 dark:text-slate-200"
                    />
                    <div>
                      <h2 className="font-display text-2xl tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
                        {t(cat.titleKey)}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {t(cat.descriptionKey)}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums dark:text-slate-500">
                    {catTools.length === 1
                      ? t('home.toolCountSingular')
                      : t('home.toolCountPlural', { count: catTools.length })}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {catTools.map(renderToolCard)}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 pt-8 pb-4 text-xs text-slate-400 dark:border-slate-800/80 dark:text-slate-500">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            <span className="font-display text-sm text-slate-700 dark:text-slate-300">
              {siteConfig.name}
            </span>{' '}
            · {t('footer.privacyNote')}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>{t('footer.shortcutsNote')}</span>
            <Link
              href="/privacy"
              className="hover:text-slate-900 hover:underline dark:hover:text-slate-200"
            >
              {t('nav.privacy')}
            </Link>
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
