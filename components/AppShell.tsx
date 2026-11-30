'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import {
  CATEGORIES,
  TOOLS,
  getCategoryById,
  getToolBySlug,
  type AudienceGroup,
  type CategoryId,
} from '@/lib/tools-registry';
import { useToolkit } from '@/components/ToolkitContext';
import { BrandMark, CategoryIllustration } from '@/components/Illustrations';
import { PWAInstallButton } from '@/components/PWAInstallButton';
import { OfflineIndicator } from '@/components/OfflineIndicator';

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const {
    theme,
    toggleTheme,
    audienceFilter,
    setAudienceFilter,
    activeCategory,
    setActiveCategory,
  } = useToolkit();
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

  const openToolSlug = (slug: string) => {
    setMobileMenuOpen(false);
    setSearchModalOpen(false);
    setModalQuery('');
    router.push(slug);
  };

  const navigateHome = (
    audience: 'all' | AudienceGroup = 'all',
    category: CategoryId | null = null
  ) => {
    setAudienceFilter(audience);
    setActiveCategory(category);
    setMobileMenuOpen(false);
    if (pathname !== '/') {
      router.push('/');
    }
  };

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
        tool.slug.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.includes(q))
      );
    });
  }, [modalQuery]);

  const activeTool = getToolBySlug(pathname);
  const isHome = pathname === '/';
  const isPrivacy = pathname === '/privacy';
  const showDesktopRail = Boolean(activeTool);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div className="space-y-5 overflow-y-auto pr-1">
        <nav aria-label="Tool categories" className="space-y-4">
          {CATEGORIES.map((cat) => {
            const catTools = TOOLS.filter((tool) => tool.categoryId === cat.id);
            const isOpen = expandedCats[cat.id] ?? true;
            return (
              <div key={cat.id} className="space-y-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedCats((prev) => ({ ...prev, [cat.id]: !isOpen }))
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between px-2 py-1 text-left text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase transition-colors hover:text-slate-800 dark:text-slate-500 dark:hover:text-slate-200"
                >
                  <span className="truncate">{t(cat.titleKey)}</span>
                  {isOpen ? (
                    <ChevronDown className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <ul className="space-y-0.5">
                    {catTools.map((tool) => {
                      const active = activeTool?.id === tool.id;
                      return (
                        <li key={tool.id}>
                          <Link
                            href={tool.slug}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                              active
                                ? 'bg-slate-200/60 font-medium text-slate-900 dark:bg-slate-800/80 dark:text-slate-100'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-100'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                                active
                                  ? 'bg-[#C25934] dark:bg-[#E07A54]'
                                  : 'bg-transparent'
                              }`}
                            />
                            <span className="truncate">{t(tool.titleKey)}</span>
                          </Link>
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

      <div className="mt-4 space-y-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
        <PWAInstallButton />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      {/* Minimalist Hairline Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/75 bg-[#FAF9F5]/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#111110]/85">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4 sm:px-8">
          {/* Left: Brand Signature */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t('nav.openMenu')}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigateHome('all', null)}
              className="group inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
            >
              <BrandMark className="h-5 w-5 text-slate-900 transition-transform duration-200 group-hover:-rotate-3 dark:text-slate-100" />
              <span className="font-display text-2xl tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-100">
                {siteConfig.name}
              </span>
            </button>
          </div>

          {/* Center: Quiet Editorial Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400"
          >
            <button
              type="button"
              onClick={() => navigateHome('all', null)}
              className={`transition-colors whitespace-nowrap ${
                isHome && audienceFilter === 'all' && !activeCategory
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t('nav.allTools')}
            </button>
            <button
              type="button"
              onClick={() => navigateHome('office', null)}
              className={`transition-colors whitespace-nowrap ${
                isHome && audienceFilter === 'office'
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t('nav.office')}
            </button>
            <button
              type="button"
              onClick={() => navigateHome('developer', null)}
              className={`transition-colors whitespace-nowrap ${
                isHome && audienceFilter === 'developer'
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t('nav.developer')}
            </button>
            <Link
              href="/privacy"
              className={`transition-colors whitespace-nowrap ${
                isPrivacy
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t('nav.privacy')}
            </Link>
          </nav>

          {/* Right: Minimal Quick Search + Theme */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white/80 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-800 dark:bg-[#171614] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-slate-200"
            >
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t('nav.searchTrigger')}</span>
              <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t('theme.switchToLight') : t('theme.switchToDark')}
              title={theme === 'dark' ? t('theme.switchToLight') : t('theme.switchToDark')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/90 bg-white/80 text-slate-600 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-800 dark:bg-[#171614] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-slate-200"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace: Slim Index Rail only on Tool Pages; full breathing canvas on Home/Privacy */}
      <div className="flex flex-1">
        {showDesktopRail && (
          <aside className="no-print hidden w-56 shrink-0 border-r border-slate-200/75 lg:block dark:border-slate-800/80">
            <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{sidebarContent}</div>
          </aside>
        )}

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 sm:py-10">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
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
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#FAF9F5] shadow-xl dark:bg-[#141413]">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800">
              <span className="inline-flex items-center gap-2 font-display text-xl text-slate-900 dark:text-slate-100">
                <BrandMark className="h-4 w-4" />
                {siteConfig.name}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t('nav.closeMenu')}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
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
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 p-4 pt-16 backdrop-blur-[2px] sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-search-title"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF9F5] shadow-2xl dark:border-slate-800 dark:bg-[#161513]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800">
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
                    openToolSlug(modalMatches[0].slug);
                  }
                }}
                placeholder={t('search.modalPlaceholder')}
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                aria-label={t('pwa.close')}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800"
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
                    return (
                      <li key={tool.id}>
                        <button
                          type="button"
                          onClick={() => openToolSlug(tool.slug)}
                          className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white focus-visible:bg-white focus-visible:outline-none dark:hover:bg-slate-800/80 dark:focus-visible:bg-slate-800/80"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <CategoryIllustration
                              categoryId={tool.categoryId}
                              className="h-6 w-9 shrink-0 text-slate-700 dark:text-slate-300"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                {t(tool.titleKey)}
                              </div>
                              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {cat ? t(cat.titleKey) : ''}
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-slate-400 dark:text-slate-500">
                            {tool.slug}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/80 bg-white/60 px-4 py-2 text-[11px] text-slate-400 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-500">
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
