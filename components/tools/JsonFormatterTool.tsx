'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  DownloadButton,
  PanelCard,
  PrimaryButton,
  SecondaryButton,
  SplitPanels,
  StatusBanner,
  downloadTextFile,
  monoTextareaClass,
} from '@/components/ToolUI';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

const SAMPLE_JSON = `{"company":"Northstar Advisory","quarter":"Q3-2026","active":true,"metrics":{"invoices":42,"onTimeRate":0.97},"tags":["finance","operations"]}`;

function sortObjectKeys(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortObjectKeys);
  if (val !== null && typeof val === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(val as Record<string, unknown>).sort()) {
      sorted[key] = sortObjectKeys((val as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return val;
}

export default function JsonFormatterTool() {
  const { showToast } = useToolkit();
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [sortKeys, setSortKeys] = useState(false);
  const [mode, setMode] = useState<'format' | 'minify'>('format');

  const analysis = useMemo(() => {
    if (!input.trim()) {
      return { valid: true, output: '', error: null, inBytes: 0, outBytes: 0 };
    }
    try {
      const parsed = JSON.parse(input);
      const target = sortKeys ? sortObjectKeys(parsed) : parsed;
      const space = mode === 'minify' ? undefined : indent === 'tab' ? '\t' : Number(indent);
      const output = JSON.stringify(target, null, space);
      const encoder = new TextEncoder();
      return {
        valid: true,
        output,
        error: null,
        inBytes: encoder.encode(input).length,
        outBytes: encoder.encode(output).length,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
      return {
        valid: false,
        output: '',
        error: message,
        inBytes: new TextEncoder().encode(input).length,
        outBytes: 0,
      };
    }
  }, [input, indent, sortKeys, mode]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <label
            htmlFor="json-indent"
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Indentation
          </label>
          <select
            id="json-indent"
            value={indent}
            onChange={(e) => {
              setIndent(e.target.value as '2' | '4' | 'tab');
              setMode('format');
            }}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={sortKeys}
            onChange={(e) => setSortKeys(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>Sort keys A–Z</span>
        </label>
      </div>

      {!analysis.valid && analysis.error && (
        <StatusBanner tone="error" message={`Syntax error: ${analysis.error}`} />
      )}
      {analysis.valid && input.trim() !== '' && (
        <StatusBanner
          tone="success"
          message={`Valid JSON · Input ${analysis.inBytes} bytes · Output ${analysis.outBytes} bytes`}
        />
      )}

      <SplitPanels>
        <PanelCard title="Input JSON">
          <label htmlFor="json-input" className="sr-only">
            JSON input
          </label>
          <textarea
            id="json-input"
            rows={14}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste raw JSON here..."
            className={`${monoTextareaClass} min-h-[300px] resize-y`}
            spellCheck={false}
          />
        </PanelCard>

        <PanelCard
          title={mode === 'minify' ? 'Minified output' : 'Formatted output'}
          headerRight={
            <CopyButton value={analysis.output} compact label={t('action.copyResult')} />
          }
        >
          <label htmlFor="json-output" className="sr-only">
            Formatted JSON output
          </label>
          <textarea
            id="json-output"
            rows={14}
            readOnly
            value={analysis.output}
            placeholder="Formatted JSON appears here..."
            className={`${monoTextareaClass} min-h-[300px] resize-y bg-slate-50 dark:bg-slate-900/70`}
            spellCheck={false}
          />
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <PrimaryButton onClick={() => setMode('format')}>{t('action.format')}</PrimaryButton>
        <SecondaryButton onClick={() => setMode('minify')}>{t('action.minify')}</SecondaryButton>
        <CopyButton value={analysis.output} />
        <DownloadButton
          disabled={!analysis.output}
          onClick={() => {
            downloadTextFile('formatted.json', analysis.output, 'application/json;charset=utf-8');
            showToast(t('toast.downloaded'));
          }}
        />
        <SecondaryButton onClick={() => setInput(SAMPLE_JSON)}>{t('action.sample')}</SecondaryButton>
        <ClearButton onClick={() => setInput('')} />
      </ActionRow>
    </div>
  );
}
