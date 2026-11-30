import Link from 'next/link';
import { t } from '@/lib/i18n';
import { NotFoundIllustration } from '@/components/Illustrations';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-slate-200/80 bg-white/85 px-8 py-14 text-center dark:border-slate-800 dark:bg-[#171614]">
      <NotFoundIllustration className="mb-4 h-20 w-32 text-slate-700 dark:text-slate-300" />
      <h1 className="font-display text-3xl text-slate-900 dark:text-slate-100">
        Unmapped instrument
      </h1>
      <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        The requested route does not match any of the 20 tools in the registry.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-xs font-medium text-[#FAF9F5] transition-colors hover:bg-slate-800 dark:bg-[#FAF9F5] dark:text-slate-900 dark:hover:bg-slate-200"
      >
        {t('nav.allTools')}
      </Link>
    </div>
  );
}
