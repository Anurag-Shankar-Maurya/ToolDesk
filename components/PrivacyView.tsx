'use client';

import React, { useState } from 'react';
import { HardDrive, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { t } from '@/lib/i18n';
import { useToolkit } from '@/components/ToolkitContext';
import { PanelCard, SecondaryButton } from '@/components/ToolUI';

export function PrivacyView({ onBackHome }: { onBackHome: () => void }) {
  const { clearAllUserData } = useToolkit();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <header className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-2 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          ← {t('nav.allTools')}
        </button>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {t('privacy.title')}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t('privacy.subtitle')}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <PanelCard>
          <ShieldCheck className="mb-3 h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t('privacy.pillar1Title')}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {t('privacy.pillar1Body')}
          </p>
        </PanelCard>

        <PanelCard>
          <Lock className="mb-3 h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t('privacy.pillar2Title')}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {t('privacy.pillar2Body')}
          </p>
        </PanelCard>

        <PanelCard>
          <HardDrive className="mb-3 h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t('privacy.pillar3Title')}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {t('privacy.pillar3Body')}
          </p>
        </PanelCard>
      </div>

      <PanelCard title={t('privacy.storageHeading')}>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t('privacy.storageDesc')}</p>
        <div className="mt-4">
          {!confirming ? (
            <SecondaryButton onClick={() => setConfirming(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t('privacy.clearAllBtn')}</span>
            </SecondaryButton>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/50">
              <span className="text-xs font-medium text-red-900 dark:text-red-100">
                {t('privacy.confirmPrompt')}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearAllUserData();
                  setConfirming(false);
                }}
                className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                {t('privacy.confirmYes')}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
