'use client';

import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  ActionRow,
  CopyButton,
  DownloadButton,
  PanelCard,
  PrimaryButton,
  SplitPanels,
  downloadTextFile,
  inputClass,
  monoTextareaClass,
} from '@/components/ToolUI';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

interface UuidOpts {
  mode: 'uuid' | 'random';
  quantity: number;
  uppercase: boolean;
  noHyphens: boolean;
  strLength: number;
  charset: string;
}

function createUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(
    16,
    20
  )}-${hex.slice(20)}`;
}

function createRandomString(length: number, charset: string): string {
  if (!charset) return '';
  const out: string[] = [];
  const limit = Math.floor(256 / charset.length) * charset.length;
  const buf = new Uint8Array(1);
  while (out.length < length) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) {
      out.push(charset[buf[0] % charset.length]);
    }
  }
  return out.join('');
}

function buildOutput(opts: UuidOpts): string {
  const qty = Math.min(100, Math.max(1, opts.quantity));
  const lines: string[] = [];
  for (let i = 0; i < qty; i++) {
    if (opts.mode === 'uuid') {
      let u = createUuidV4();
      if (opts.noHyphens) u = u.replace(/-/g, '');
      if (opts.uppercase) u = u.toUpperCase();
      lines.push(u);
    } else {
      lines.push(
        createRandomString(Math.min(128, Math.max(4, opts.strLength)), opts.charset)
      );
    }
  }
  return lines.join('\n');
}

const DEFAULT_OPTS: UuidOpts = {
  mode: 'uuid',
  quantity: 5,
  uppercase: false,
  noHyphens: false,
  strLength: 24,
  charset: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
};

export default function UuidGeneratorTool() {
  const { showToast } = useToolkit();
  const [opts, setOpts] = useState<UuidOpts>(DEFAULT_OPTS);
  const [output, setOutput] = useState<string>(() => buildOutput(DEFAULT_OPTS));

  const updateOpts = (patch: Partial<UuidOpts>) => {
    setOpts((prev) => {
      const next = { ...prev, ...patch };
      setOutput(buildOutput(next));
      return next;
    });
  };

  const regenerate = () => {
    setOutput(buildOutput(opts));
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5" role="group" aria-label="Generator mode">
        <button
          type="button"
          onClick={() => updateOpts({ mode: 'uuid' })}
          aria-pressed={opts.mode === 'uuid'}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            opts.mode === 'uuid'
              ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
              : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          UUID v4
        </button>
        <button
          type="button"
          onClick={() => updateOpts({ mode: 'random' })}
          aria-pressed={opts.mode === 'random'}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            opts.mode === 'random'
              ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
              : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          Random String
        </button>
      </div>

      <SplitPanels>
        <PanelCard title="Configuration">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="uuid-qty"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Quantity (1–100)
              </label>
              <input
                id="uuid-qty"
                type="number"
                min="1"
                max="100"
                value={opts.quantity}
                onChange={(e) =>
                  updateOpts({
                    quantity: Math.min(100, Math.max(1, Number(e.target.value) || 1)),
                  })
                }
                className={`${inputClass} w-32 font-mono tabular-nums`}
              />
            </div>

            {opts.mode === 'uuid' ? (
              <div className="space-y-2.5 text-sm">
                <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={opts.uppercase}
                    onChange={(e) => updateOpts({ uppercase: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Uppercase letters</span>
                </label>
                <br />
                <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={opts.noHyphens}
                    onChange={(e) => updateOpts({ noHyphens: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Remove hyphens</span>
                </label>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="rand-len"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    String length (4–128)
                  </label>
                  <input
                    id="rand-len"
                    type="number"
                    min="4"
                    max="128"
                    value={opts.strLength}
                    onChange={(e) =>
                      updateOpts({
                        strLength: Math.min(128, Math.max(4, Number(e.target.value) || 4)),
                      })
                    }
                    className={`${inputClass} w-32 font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="rand-charset"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Allowed characters
                  </label>
                  <input
                    id="rand-charset"
                    type="text"
                    value={opts.charset}
                    onChange={(e) => updateOpts({ charset: e.target.value })}
                    className={`${inputClass} font-mono`}
                    spellCheck={false}
                  />
                </div>
              </div>
            )}
          </div>
        </PanelCard>

        <PanelCard
          title="Generated identifiers"
          headerRight={<CopyButton value={output} compact label={t('action.copyResult')} />}
        >
          <label htmlFor="uuid-output" className="sr-only">
            Generated output
          </label>
          <textarea
            id="uuid-output"
            rows={11}
            readOnly
            value={output}
            className={`${monoTextareaClass} min-h-[240px] resize-y bg-slate-50 dark:bg-slate-900/70`}
          />
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <PrimaryButton onClick={regenerate}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>{t('action.generate')}</span>
        </PrimaryButton>
        <CopyButton value={output} label="Copy all" />
        <DownloadButton
          disabled={!output}
          onClick={() => {
            downloadTextFile(
              opts.mode === 'uuid' ? 'uuids.txt' : 'random-strings.txt',
              output
            );
            showToast(t('toast.downloaded'));
          }}
        />
      </ActionRow>
    </div>
  );
}
