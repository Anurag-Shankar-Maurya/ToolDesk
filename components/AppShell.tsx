'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  Home,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import {
  CATEGORIES,
  TOOLS,
  getCategoryById,
  getToolById,
  type AudienceGroup,
  type CategoryId,
} from '@/lib/tools-registry';
import { useToolkit } from '@/components/ToolkitContext';
import { HomeView, TOOL_ICONS } from '@/components/HomeView';
import { PrivacyView } from '@/components/PrivacyView';
import { ToolWorkbench } from '@/components/ToolUI';
import { ToolRenderer } from '@/components/ToolRenderer';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import { OfflineIndicator } from '@/components/OfflineIndicator';

type ActiveRoute =
  | { view: 'home' }
  | { view: 'privacy' }
  | { view: 'tool'; toolId: string };

export function AppShell() {
  const { theme, toggleTheme, recordRecent } = useToolkit();
  const [route, setRoute] = useState<ActiveRoute>({ view: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState<'all' | AudienceGroup>('all');
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [modalQuery, setModalQuery] = useState('');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    'text-documents': true,
    'spreadsheets-data': true,
    calculators: true,
    'business-documents': true,
    productivity: true,
    'developer-technical': true,
  });

  const modalInputRef = useRef<HTMLInputElement>(null);

  const openTool = (toolId: string) => {
    setRoute({ view: 'tool', toolId });
    recordRecent(toolId);
    setMobileMenuOpen(false);
    setSearchModalOpen(false);
    setModalQuery('');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `#tool=${toolId}`);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const navigateHome = (audience: 'all' | AudienceGroup = 'all', category: CategoryId | null = null) => {
    setRoute({ view: 'home' });
    setAudienceFilter(audience);
    setActiveCategory(category);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', window.location.pathname);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const openPrivacy = () => {
    setRoute({ view: 'privacy' });
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '#privacy');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  // Sync URL hash on initial load, popstate & hashchange
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash === 'privacy') {
        setRoute({ view: 'privacy' });
      } else if (hash.startsWith('tool=')) {
        const id = hash.slice(5);
        if (getToolById(id)) {
          setRoute({ view: 'tool', toolId: id });
          recordRecent(id);
        }
      } else {
        setRoute({ view: 'home' });
      }
    };
    const timer = window.setTimeout(syncFromHash, 0);
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [recordRecent]);

  // Global keyboard shortcuts: Ctrl/Cmd+K or / opens quick switcher, Esc closes overlays
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !searchModalOpen) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        const isEditable =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          (e.target as HTMLElement | null)?.isContentEditable;
        if (!isEditable) {
          e.preventDefault();
          setSearchModalOpen(true);
        }
      }
      if (e.key === 'Escape') {
        setSearchModalOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchModalOpen]);

  useEffect(() => {
    if (searchModalOpen) {
      window.setTimeout(() => modalInputRef.current?.focus(), 20);
    }
  }, [searchModalOpen]);

  const modalMatches = useMemo(() => {
    const q = modalQuery.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter((tool) => {
      const cat = getCategoryById(tool.categoryId);
      return (
        t(tool.titleKey).toLowerCase().includes(q) ||
        t(tool.descriptionKey).toLowerCase().includes(q) ||
        (cat ? t(cat.titleKey).toLowerCase().includes(q) : false) ||
        tool.keywords.some((k) => k.includes(q))
      );
    });
  }, [modalQuery]);

  const activeTool = route.view === 'tool' ? getToolById(route.toolId) : undefined;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-4 overflow-y-auto">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigateHome('all', null)}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors ${
              route.view === 'home' && !activeCategory && audienceFilter === 'all'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('nav.allTools')}</span>
          </button>

          <button
            type="button"
            onClick={openPrivacy}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors ${
              route.view === 'privacy'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('nav.privacy')}</span>
          </button>
        </div>

        <nav aria-label="Tool categories" className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          {CATEGORIES.map((cat) => {
            const catTools = TOOLS.filter((tool) => tool.categoryId === cat.id);
            const isOpen = expandedCats[cat.id] ?? true;
            return (
              <div key={cat.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedCats((prev) => ({ ...prev, [cat.id]: !isOpen }))
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <span className="truncate">{t(cat.titleKey)}</span>
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <ul className="space-y-0.5 pl-1">
                    {catTools.map((tool) => {
                      const active = route.view === 'tool' && route.toolId === tool.id;
                      const Icon = TOOL_ICONS[tool.id];
                      return (
                        <li key={tool.id}>
                          <button
                            type="button"
                            onClick={() => openTool(tool.id)}
                            className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                              active
                                ? 'bg-blue-600 font-medium text-white dark:bg-blue-500'
                                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                            <span className="truncate">{t(tool.titleKey)}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('theme.switchToLight')}</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('theme.switchToDark')}</span>
            </>
          )}
        </button>

        <PWAInstallButton />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      {/* 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
        {/* Zone 1: Brand Wordmark (+ mobile menu button) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={t('nav.openMenu')}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => navigateHome('all', null)}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-100"
          >
            {siteConfig.name}
          </button>
        </div>

        {/* Zone 2: 4 Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <button
            type="button"
            onClick={() => navigateHome('all', null)}
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-slate-100"
          >
            {t('nav.allTools')}
          </button>
          <button
            type="button"
            onClick={() => navigateHome('office', null)}
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-slate-100"
          >
            {t('nav.office')}
          </button>
          <button
            type="button"
            onClick={() => navigateHome('developer', null)}
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-slate-100"
          >
            {t('nav.developer')}
          </button>
          <button
            type="button"
            onClick={openPrivacy}
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-slate-100"
          >
            {t('nav.privacy')}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600 whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('nav.searchTrigger')}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace: Left Sidebar + Viewport */}
      <div className="flex flex-1">
        <aside className="no-print hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
          <div className="sticky top-[57px] h-[calc(100vh-57px)]">{sidebarContent}</div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <motion.div
            key={route.view === 'tool' ? route.toolId : route.view}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            {route.view === 'home' && (
              <HomeView
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                audienceFilter={audienceFilter}
                onAudienceChange={setAudienceFilter}
                activeCategory={activeCategory}
                onClearCategory={() => setActiveCategory(null)}
                onOpenTool={openTool}
                onOpenPrivacy={openPrivacy}
              />
            )}

            {route.view === 'privacy' && (
              <PrivacyView onBackHome={() => navigateHome('all', null)} />
            )}

            {route.view === 'tool' && activeTool && (
              <ToolWorkbench
                tool={activeTool}
                onNavigateHome={() => navigateHome('all', null)}
                onSelectCategory={(catId) => navigateHome('all', catId)}
              >
                <ToolRenderer toolId={activeTool.id} />
              </ToolWorkbench>
            )}
          </motion.div>
        </main>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-lg dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {siteConfig.name}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t('nav.closeMenu')}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
          </div>
        </div>
      )}

      {/* Quick Search / Command Switcher Modal */}
      {searchModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-search-title"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <h2 id="quick-search-title" className="sr-only">
                {t('search.modalTitle')}
              </h2>
              <input
                ref={modalInputRef}
                type="search"
                value={modalQuery}
                onChange={(e) => setModalQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && modalMatches.length > 0) {
                    openTool(modalMatches[0].id);
                  }
                }}
                placeholder={t('search.modalPlaceholder')}
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                aria-label={t('pwa.close')}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {modalMatches.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  {t('home.noResultsTitle')}
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {modalMatches.map((tool) => {
                    const cat = getCategoryById(tool.categoryId);
                    const Icon = TOOL_ICONS[tool.id];
                    return (
                      <li key={tool.id}>
                        <button
                          type="button"
                          onClick={() => openTool(tool.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline-none dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {Icon && (
                              <Icon
                                className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                              {t(tool.titleKey)}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                            {cat ? t(cat.titleKey) : ''}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <span>{t('search.enterHint')}</span>
              <span>{t('search.escapeHint')}</span>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
