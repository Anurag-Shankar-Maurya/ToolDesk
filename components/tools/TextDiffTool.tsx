'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  SecondaryButton,
  SplitPanels,
  monoTextareaClass,
} from '@/components/ToolUI';
import { t } from '@/lib/i18n';

interface DiffLine {
  type: 'unchanged' | 'added' | 'removed';
  text: string;
  leftLine?: number;
  rightLine?: number;
}

function computeLineDiff(
  originalText: string,
  modifiedText: string,
  ignoreWhitespace: boolean,
  ignoreCase: boolean
): DiffLine[] {
  const a = originalText.split(/\r\n|\r|\n/);
  const b = modifiedText.split(/\r\n|\r|\n/);

  const norm = (line: string) => {
    let val = ignoreWhitespace ? line.trim().replace(/\s+/g, ' ') : line;
    if (ignoreCase) val = val.toLowerCase();
    return val;
  };

  const m = a.length;
  const n = b.length;
  // Cap DP table at safe size for browser responsiveness
  if (m * n > 250000) {
    const fallback: DiffLine[] = [];
    const maxLen = Math.max(m, n);
    for (let i = 0; i < maxLen; i++) {
      const l = a[i];
      const r = b[i];
      if (l !== undefined && r !== undefined && norm(l) === norm(r)) {
        fallback.push({ type: 'unchanged', text: r, leftLine: i + 1, rightLine: i + 1 });
      } else {
        if (l !== undefined) fallback.push({ type: 'removed', text: l, leftLine: i + 1 });
        if (r !== undefined) fallback.push({ type: 'added', text: r, rightLine: i + 1 });
      }
    }
    return fallback;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (norm(a[i]) === norm(b[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(a[i]) === norm(b[j])) {
      result.push({ type: 'unchanged', text: b[j], leftLine: i + 1, rightLine: j + 1 });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'removed', text: a[i], leftLine: i + 1 });
      i++;
    } else {
      result.push({ type: 'added', text: b[j], rightLine: j + 1 });
      j++;
    }
  }
  while (i < m) {
    result.push({ type: 'removed', text: a[i], leftLine: i + 1 });
    i++;
  }
  while (j < n) {
    result.push({ type: 'added', text: b[j], rightLine: j + 1 });
    j++;
  }
  return result;
}

export default function TextDiffTool() {
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const diffLines = useMemo(
    () =>
      original === '' && modified === ''
        ? []
        : computeLineDiff(original, modified, ignoreWhitespace, ignoreCase),
    [original, modified, ignoreWhitespace, ignoreCase]
  );

  const summary = useMemo(() => {
    let added = 0;
    let removed = 0;
    let unchanged = 0;
    for (const line of diffLines) {
      if (line.type === 'added') added++;
      else if (line.type === 'removed') removed++;
      else unchanged++;
    }
    return { added, removed, unchanged };
  }, [diffLines]);

  const diffReport = useMemo(
    () =>
      diffLines
        .map((d) => {
          const prefix = d.type === 'added' ? '+ ' : d.type === 'removed' ? '- ' : '  ';
          return `${prefix}${d.text}`;
        })
        .join('\n'),
    [diffLines]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={ignoreWhitespace}
            onChange={(e) => setIgnoreWhitespace(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>Ignore extra whitespace</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={ignoreCase}
            onChange={(e) => setIgnoreCase(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>Ignore case</span>
        </label>
      </div>

      <SplitPanels>
        <PanelCard title="Original text">
          <label htmlFor="diff-original" className="sr-only">
            Original text
          </label>
          <textarea
            id="diff-original"
            rows={10}
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            placeholder="Paste original text..."
            className={`${monoTextareaClass} min-h-[200px] resize-y`}
          />
        </PanelCard>

        <PanelCard title="Modified text">
          <label htmlFor="diff-modified" className="sr-only">
            Modified text
          </label>
          <textarea
            id="diff-modified"
            rows={10}
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            placeholder="Paste modified text..."
            className={`${monoTextareaClass} min-h-[200px] resize-y`}
          />
        </PanelCard>
      </SplitPanels>

      <PanelCard
        title="Comparison result"
        meta={
          diffLines.length > 0
            ? `${summary.added} added · ${summary.removed} removed · ${summary.unchanged} unchanged`
            : undefined
        }
      >
        {diffLines.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Enter text in both panels above to compare line by line.
          </p>
        ) : (
          <div className="max-h-96 overflow-auto rounded-lg border border-slate-200 font-mono text-xs dark:border-slate-700">
            {diffLines.map((line, index) => {
              const rowStyle =
                line.type === 'added'
                  ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : line.type === 'removed'
                    ? 'bg-red-50 text-red-950 dark:bg-red-950/40 dark:text-red-200'
                    : 'bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-200';
              const tag =
                line.type === 'added' ? 'Added +' : line.type === 'removed' ? 'Removed -' : 'Same';
              return (
                <div
                  key={index}
                  className={`flex items-start gap-3 border-b border-slate-100 px-3 py-1.5 last:border-b-0 dark:border-slate-800 ${rowStyle}`}
                >
                  <span className="w-10 shrink-0 text-right text-slate-400 tabular-nums select-none">
                    {line.leftLine ?? ''}
                  </span>
                  <span className="w-10 shrink-0 text-right text-slate-400 tabular-nums select-none">
                    {line.rightLine ?? ''}
                  </span>
                  <span className="w-20 shrink-0 font-semibold select-none">{tag}</span>
                  <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">
                    {line.text || ' '}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </PanelCard>

      <ActionRow>
        <CopyButton value={diffReport} label="Copy diff" />
        <SecondaryButton
          onClick={() => {
            setOriginal('Invoice #1042\nDue Date: 2026-11-15\nSubtotal: $1,200.00\nStatus: Draft');
            setModified('Invoice #1042\nDue Date: 2026-11-30\nSubtotal: $1,200.00\nTax (10%): $120.00\nStatus: Approved');
          }}
        >
          {t('action.sample')}
        </SecondaryButton>
        <ClearButton
          onClick={() => {
            setOriginal('');
            setModified('');
          }}
        />
      </ActionRow>
    </div>
  );
}
