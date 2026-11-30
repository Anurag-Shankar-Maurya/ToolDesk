import React from 'react';
import Link from 'next/link';
import { t } from '@/lib/i18n';
import {
  TOOLS,
  getCategoryById,
  getSectionSlug,
  type ToolMeta,
} from '@/lib/tools-registry';
import type { ToolFaqItem } from '@/lib/seo';

export function ToolSeoGuide({
  tool,
  faqs,
}: {
  tool: ToolMeta;
  faqs: ToolFaqItem[];
}) {
  const title = t(tool.titleKey);
  const category = getCategoryById(tool.categoryId);
  const sameCategory = TOOLS.filter(
    (item) => item.categoryId === tool.categoryId && item.id !== tool.id
  );
  const related = (
    sameCategory.length >= 3
      ? sameCategory
      : [...sameCategory, ...TOOLS.filter((item) => item.categoryId !== tool.categoryId)]
  ).slice(0, 4);

  return (
    <section
      aria-label={`About ${title}`}
      className="mx-auto mt-10 max-w-5xl border-t border-slate-200/80 px-4 pt-8 pb-12 sm:px-6 lg:px-8 print:hidden dark:border-slate-800"
    >
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-xl text-slate-900 dark:text-slate-100">
            How to use {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t(tool.descriptionKey)} Built to run entirely in your browser with zero server
            uploads, no account required, and full offline support.
          </p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {tool.helpItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h2 className="font-serif text-xl text-slate-900 dark:text-slate-100">
            Frequently Asked Questions
          </h2>
          <div className="mt-3 space-y-3">
            {faqs.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="rounded-lg border border-slate-200/90 bg-white/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/40"
              >
                <summary className="cursor-pointer text-sm font-medium text-slate-900 dark:text-slate-100">
                  {faq.question}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-slate-200/60 pt-6 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Related Local-First Tools
          </h2>
          {category && (
            <Link
              href={getSectionSlug(category.id)}
              className="text-xs font-medium text-[#C25934] hover:underline dark:text-[#E07A54]"
            >
              All {t(category.titleKey)} →
            </Link>
          )}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <Link
              key={item.id}
              href={item.slug}
              className="rounded-lg border border-slate-200/80 bg-white/50 p-3 text-sm transition hover:border-[#C25934]/50 dark:border-slate-800 dark:bg-slate-900/30 dark:hover:border-[#E07A54]/50"
            >
              <div className="font-medium text-slate-900 dark:text-slate-100">
                {t(item.titleKey)}
              </div>
              <div className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                {t(item.descriptionKey)}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
