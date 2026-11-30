import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import {
  CATEGORIES,
  TOOLS,
  getCategoryBySectionSlug,
  getSectionSlug,
} from '@/lib/tools-registry';
import { getCategoryJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({
    section: getSectionSlug(cat.id).replace(/^\//, ''),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const category = getCategoryBySectionSlug(section);
  if (!category) {
    return { title: siteConfig.name };
  }

  const title = `${t(category.titleKey)} — Free Browser Tools`;
  const description = `${t(category.descriptionKey)} 100% local-first, offline-ready, and private.`;
  const canonicalPath = getSectionSlug(category.id);

  return {
    title: t(category.titleKey),
    description,
    keywords: [t(category.titleKey), ...siteConfig.keywords],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} — ${siteConfig.name}`,
      description,
      url: `${siteConfig.url}${canonicalPath}`,
      siteName: siteConfig.name,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — ${siteConfig.name}`,
      description,
    },
  };
}

export default async function SectionHubPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const category = getCategoryBySectionSlug(section);
  if (!category) {
    notFound();
  }

  const categoryTools = TOOLS.filter((tool) => tool.categoryId === category.id);
  const otherCategories = CATEGORIES.filter((cat) => cat.id !== category.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={getCategoryJsonLd(category, categoryTools)} />

      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-500 dark:text-slate-400">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-slate-900 dark:hover:text-slate-100">
              {t('nav.home')}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-800 dark:text-slate-200">
            {t(category.titleKey)}
          </li>
        </ol>
      </nav>

      <header className="mb-8 border-b border-slate-200/80 pb-6 dark:border-slate-800">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#C25934] dark:text-[#E07A54]">
          {siteConfig.name} · {categoryTools.length}{' '}
          {categoryTools.length === 1 ? 'utility' : 'utilities'}
        </p>
        <h1 className="font-serif text-3xl tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
          {t(category.titleKey)}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-400">
          {t(category.descriptionKey)} Every tool runs locally in your browser with zero sign-up
          and no server uploads.
        </p>
      </header>

      <section aria-label={t(category.titleKey)} className="grid gap-4 sm:grid-cols-2">
        {categoryTools.map((tool) => (
          <Link
            key={tool.id}
            href={tool.slug}
            className="group rounded-xl border border-slate-200/90 bg-white/80 p-5 transition hover:border-[#C25934]/50 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-[#E07A54]/50"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900 group-hover:text-[#C25934] dark:text-slate-100 dark:group-hover:text-[#E07A54]">
                {t(tool.titleKey)}
              </h2>
              <span className="text-xs text-slate-400 group-hover:text-[#C25934] dark:group-hover:text-[#E07A54]">
                Open →
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t(tool.descriptionKey)}
            </p>
          </Link>
        ))}
      </section>

      <section className="mt-12 border-t border-slate-200/80 pt-8 dark:border-slate-800">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Explore Other Categories
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {otherCategories.map((cat) => (
            <Link
              key={cat.id}
              href={getSectionSlug(cat.id)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-700 transition hover:border-[#C25934]/50 hover:text-[#C25934] dark:border-slate-800 dark:text-slate-300 dark:hover:border-[#E07A54]/50 dark:hover:text-[#E07A54]"
            >
              {t(cat.titleKey)}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
