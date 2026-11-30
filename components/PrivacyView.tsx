'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { t } from '@/lib/i18n';
import { useToolkit } from '@/components/ToolkitContext';
import { PanelCard, SecondaryButton } from '@/components/ToolUI';
import { PrivacyVaultIllustration } from '@/components/Illustrations';

export function PrivacyView({ onBackHome }: { onBackHome?: () => void }) {
  const { clearAllUserData } = useToolkit();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10">
      <header className="grid grid-cols-1 items-center gap-8 border-b border-slate-200/80 pb-8 md:grid-cols-12 dark:border-slate-800/80">
        <div className="space-y-3 md:col-span-7">
          {onBackHome ? (
            <button
              type="button"
              onClick={onBackHome}
              className="text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              ← {t('nav.allTools')}
            </button>
          ) : (
            <Link
              href="/"
              className="inline-block text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              ← {t('nav.allTools')}
            </Link>
          )}
          <h1 className="font-display text-4xl tracking-tight text-slate-900 sm:text-5xl dark:text-slate-100">
            {t('privacy.title')}
          </h1>
          <p className="text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
            {t('privacy.subtitle')}
          </p>
        </div>

        <div className="flex justify-center md:col-span-5 md:justify-end">
          <PrivacyVaultIllustration className="w-52 text-slate-800 dark:text-slate-200" />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <PanelCard>
          <span className="font-mono text-[11px] text-[#C25934] dark:text-[#E07A54]">01</span>
          <h2 className="mt-2 font-display text-2xl text-slate-900 dark:text-slate-100">
            {t('privacy.pillar1Title')}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t('privacy.pillar1Body')}
          </p>
        </PanelCard>

        <PanelCard>
          <span className="font-mono text-[11px] text-[#C25934] dark:text-[#E07A54]">02</span>
          <h2 className="mt-2 font-display text-2xl text-slate-900 dark:text-slate-100">
            {t('privacy.pillar2Title')}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t('privacy.pillar2Body')}
          </p>
        </PanelCard>

        <PanelCard>
          <span className="font-mono text-[11px] text-[#C25934] dark:text-[#E07A54]">03</span>
          <h2 className="mt-2 font-display text-2xl text-slate-900 dark:text-slate-100">
            {t('privacy.pillar3Title')}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t('privacy.pillar3Body')}
          </p>
        </PanelCard>
      </div>

      <PanelCard title={t('privacy.storageHeading')}>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {t('privacy.storageDesc')}
        </p>
        <div className="mt-4">
          {!confirming ? (
            <SecondaryButton onClick={() => setConfirming(true)}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('privacy.clearAllBtn')}</span>
            </SecondaryButton>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50/70 p-3.5 dark:border-red-900 dark:bg-red-950/40">
              <span className="text-xs font-medium text-red-900 dark:text-red-100">
                {t('privacy.confirmPrompt')}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearAllUserData();
                  setConfirming(false);
                }}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                {t('privacy.confirmYes')}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {t('privacy.confirmCancel')}
              </button>
            </div>
          )}
        </div>
      </PanelCard>
    </div>
  );
}
