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

function getJsonErrorDetails(input: string, err: unknown): {
  message: string;
  line: number | null;
  column: number | null;
  snippet: string | null;
} {
  const rawMessage = err instanceof Error ? err.message : 'Invalid JSON syntax';

  // Check if browser already included line & column (e.g. Firefox/modern V8)
  const lineColMatch = rawMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  let line: number | null = lineColMatch ? Number(lineColMatch[1]) : null;
  let column: number | null = lineColMatch ? Number(lineColMatch[2]) : null;

  // Extract character offset if reported as "at position N"
  const posMatch = rawMessage.match(/position\s+(\d+)/i);
  if ((line === null || column === null) && posMatch) {
    const pos = Math.min(input.length, Math.max(0, Number(posMatch[1])));
    const before = input.slice(0, pos);
    const lines = before.split(/\r\n|\r|\n/);
    line = lines.length;
    column = lines[lines.length - 1].length + 1;
  }

  // Fallback when runtime reports end-of-input without explicit position
  if (line === null || column === null) {
    const lines = input.split(/\r\n|\r|\n/);
    line = lines.length;
    column = (lines[lines.length - 1]?.length ?? 0) + 1;
  }

  const allLines = input.split(/\r\n|\r|\n/);
  const errLineText = line >= 1 && line <= allLines.length ? allLines[line - 1] : null;
  const snippet =
    errLineText !== null
      ? `${errLineText}\n${' '.repeat(Math.max(0, (column ?? 1) - 1))}^`
      : null;

  return { message: rawMessage, line, column, snippet };
}

export default function JsonFormatterTool() {
  const { showToast } = useToolkit();
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [sortKeys, setSortKeys] = useState(false);
  const [mode, setMode] = useState<'format' | 'minify'>('format');

  const analysis = useMemo(() => {
    if (!input.trim()) {
      return {
        valid: true,
        output: '',
        error: null,
        line: null as number | null,
        column: null as number | null,
        snippet: null as string | null,
        inBytes: 0,
        outBytes: 0,
      };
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
        line: null,
        column: null,
        snippet: null,
        inBytes: encoder.encode(input).length,
        outBytes: encoder.encode(output).length,
      };
    } catch (err) {
      const details = getJsonErrorDetails(input, err);
      return {
        valid: false,
        output: '',
        error: details.message,
        line: details.line,
        column: details.column,
        snippet: details.snippet,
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
        <div className="space-y-2">
          <StatusBanner
            tone="error"
            message={`Syntax error (Line ${analysis.line}, Column ${analysis.column}): ${analysis.error}`}
          />
          {analysis.snippet && (
            <pre className="overflow-x-auto rounded-lg border border-red-200 bg-red-50/70 p-3 font-mono text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
              {analysis.snippet}
            </pre>
          )}
        </div>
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
