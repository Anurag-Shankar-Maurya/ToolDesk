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

export default function UrlCodecTool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [scope, setScope] = useState<'component' | 'uri'>('component');
  const [input, setInput] = useState(
    'https://example.com/search?q=quarterly report 2026&dept=finance & ops'
  );

  const result = useMemo(() => {
    if (!input) return { output: '', error: null };
    try {
      const output =
        mode === 'encode'
          ? scope === 'component'
            ? encodeURIComponent(input)
            : encodeURI(input)
          : scope === 'component'
            ? decodeURIComponent(input)
            : decodeURI(input);
      return { output, error: null };
    } catch {
      return {
        output: '',
        error: 'Malformed percent-encoding sequence in input.',
      };
    }
  }, [input, mode, scope]);

  const parsedParams = useMemo(() => {
    const candidate = mode === 'decode' && result.output ? result.output : input;
    const qIndex = candidate.indexOf('?');
    if (qIndex === -1) return [];
    const qs = candidate.slice(qIndex + 1).split('#')[0];
    try {
      return Array.from(new URLSearchParams(qs).entries());
    } catch {
      return [];
    }
  }, [input, mode, result.output]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-1.5" role="group" aria-label="URL mode">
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
            Encode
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
            Decode
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="url-scope" className="font-medium text-slate-700 dark:text-slate-300">
            Method
          </label>
          <select
            id="url-scope"
            value={scope}
            onChange={(e) => setScope(e.target.value as 'component' | 'uri')}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="component">Component (encodeURIComponent)</option>
            <option value="uri">Full URI (encodeURI)</option>
          </select>
        </div>
      </div>

      {result.error && <StatusBanner tone="error" message={result.error} />}

      <SplitPanels>
        <PanelCard title="Input">
          <label htmlFor="url-input" className="sr-only">
            URL input
          </label>
          <textarea
            id="url-input"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste URL or query string..."
            className={`${monoTextareaClass} min-h-[180px] resize-y`}
            spellCheck={false}
          />
        </PanelCard>

        <PanelCard
          title="Output"
          headerRight={
            <CopyButton value={result.output} compact label={t('action.copyResult')} />
          }
        >
          <label htmlFor="url-output" className="sr-only">
            URL output
          </label>
          <textarea
            id="url-output"
            rows={8}
            readOnly
            value={result.output}
            placeholder="Result appears here..."
            className={`${monoTextareaClass} min-h-[180px] resize-y bg-slate-50 dark:bg-slate-900/70`}
            spellCheck={false}
          />
        </PanelCard>
      </SplitPanels>

      {parsedParams.length > 0 && (
        <PanelCard title="Parsed query parameters">
          <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead className="bg-slate-100 font-sans font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Key
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {parsedParams.map(([k, v], i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                      {k}
                    </td>
                    <td className="px-3 py-2 text-slate-700 dark:text-slate-300">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PanelCard>
      )}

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
