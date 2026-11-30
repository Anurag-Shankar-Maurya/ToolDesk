'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  SecondaryButton,
  SplitPanels,
  StatusBanner,
  monoTextareaClass,
} from '@/components/ToolUI';
import { t } from '@/lib/i18n';

function encodeBase64Utf8(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

function decodeBase64Utf8(input: string, urlSafe: boolean): string {
  const trimmed = input.trim();
  if (!urlSafe && /[-_]/.test(trimmed)) {
    throw new Error('Contains URL-safe characters (- or _). Enable URL-safe mode to decode.');
  }
  const normalized = trimmed.replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
  const pad = normalized.length % 4;
  if (pad === 1) {
    throw new Error('Invalid Base64 string length.');
  }
  const padded = pad ? normalized + '='.repeat(4 - pad) : normalized;
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export default function Base64Tool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('Local-first browser toolkit');

  const result = useMemo(() => {
    if (!input) return { output: '', error: null };
    try {
      const output =
        mode === 'encode'
          ? encodeBase64Utf8(input, urlSafe)
          : decodeBase64Utf8(input, urlSafe);
      return { output, error: null };
    } catch (err) {
      return {
        output: '',
        error:
          err instanceof Error && err.message.includes('URL-safe')
            ? err.message
            : 'Input is not valid Base64 or valid UTF-8 encoded text.',
      };
    }
  }, [input, mode, urlSafe]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-1.5" role="group" aria-label="Base64 mode">
          <button
            type="button"
            onClick={() => setMode('encode')}
            aria-pressed={mode === 'encode'}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              mode === 'encode'
                ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            Encode to Base64
          </button>
          <button
            type="button"
            onClick={() => setMode('decode')}
            aria-pressed={mode === 'decode'}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              mode === 'decode'
                ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            Decode from Base64
          </button>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={urlSafe}
            onChange={(e) => setUrlSafe(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>URL-safe Base64 (- and _, optional =)</span>
        </label>
      </div>

      {result.error && <StatusBanner tone="error" message={result.error} />}

      <SplitPanels>
        <PanelCard title={mode === 'encode' ? 'Plain text (UTF-8)' : 'Base64 string'}>
          <label htmlFor="b64-input" className="sr-only">
            Input
          </label>
          <textarea
            id="b64-input"
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'encode' ? 'Enter text to encode...' : 'Paste Base64 string to decode...'
            }
            className={`${monoTextareaClass} min-h-[220px] resize-y`}
            spellCheck={false}
          />
        </PanelCard>

        <PanelCard
          title={mode === 'encode' ? 'Base64 output' : 'Decoded text'}
          headerRight={
            <CopyButton value={result.output} compact label={t('action.copyResult')} />
          }
        >
          <label htmlFor="b64-output" className="sr-only">
            Output
          </label>
          <textarea
            id="b64-output"
            rows={10}
            readOnly
            value={result.output}
            placeholder="Output appears here..."
            className={`${monoTextareaClass} min-h-[220px] resize-y bg-slate-50 dark:bg-slate-900/70`}
            spellCheck={false}
          />
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={result.output} />
        <SecondaryButton
          disabled={!result.output}
          onClick={() => {
            setInput(result.output);
            setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
          }}
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          <span>{t('action.swap')}</span>
        </SecondaryButton>
        <ClearButton onClick={() => setInput('')} />
      </ActionRow>
    </div>
  );
}
