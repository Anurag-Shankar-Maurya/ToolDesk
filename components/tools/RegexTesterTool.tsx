'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  SecondaryButton,
  SplitPanels,
  StatusBanner,
  inputClass,
  monoTextareaClass,
} from '@/components/ToolUI';
import { t } from '@/lib/i18n';

const PRESETS = [
  { label: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}' },
  { label: 'ISO Date', pattern: '\\d{4}-\\d{2}-\\d{2}' },
  { label: 'URL', pattern: 'https?://[^\\s]+' },
  { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b' },
];

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState('([A-Z]{3})-(\\d{4})');
  const [flags, setFlags] = useState<string[]>(['g']);
  const [testText, setTestText] = useState(
    'Order IDs: INV-2026, PO-1042, and INV-2099.\nLegacy code: abc-1234 (no match).'
  );

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const result = useMemo(() => {
    if (!pattern) {
      return {
        error: null,
        matches: [] as { match: string; index: number; groups: string[] }[],
        segments: [{ text: testText, isMatch: false }],
      };
    }

    try {
      const effectiveFlags = flags.includes('g') ? flags.join('') : `${flags.join('')}g`;
      const regex = new RegExp(pattern, effectiveFlags);
      const matches: { match: string; index: number; groups: string[] }[] = [];
      const segments: { text: string; isMatch: boolean }[] = [];

      let lastIndex = 0;
      let safety = 0;
      let m: RegExpExecArray | null;

      while ((m = regex.exec(testText)) !== null && safety < 500) {
        safety++;
        const start = m.index;
        const val = m[0];
        if (start > lastIndex) {
          segments.push({ text: testText.slice(lastIndex, start), isMatch: false });
        }
        segments.push({ text: val, isMatch: true });
        matches.push({
          match: val,
          index: start,
          groups: m.slice(1).map((g) => g ?? ''),
        });
        lastIndex = start + val.length;
        if (val.length === 0) {
          regex.lastIndex++;
        }
        if (!flags.includes('g')) break;
      }

      if (lastIndex < testText.length) {
        segments.push({ text: testText.slice(lastIndex), isMatch: false });
      }

      return { error: null, matches, segments };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid regular expression',
        matches: [],
        segments: [{ text: testText, isMatch: false }],
      };
    }
  }, [pattern, flags, testText]);

  const matchListText = result.matches.map((m) => m.match).join('\n');

  return (
    <div className="space-y-4">
      <PanelCard title="Pattern & flags">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[240px] flex-1">
            <label htmlFor="regex-pattern" className="sr-only">
              Regular expression pattern
            </label>
            <input
              id="regex-pattern"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Enter regular expression..."
              className={`${inputClass} font-mono`}
              spellCheck={false}
            />
          </div>
          <div className="flex items-center gap-1" role="group" aria-label="Regex flags">
            {['g', 'i', 'm', 's', 'u'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFlag(f)}
                aria-pressed={flags.includes(f)}
                className={`rounded-md border px-2.5 py-1.5 font-mono text-xs font-medium ${
                  flags.includes(f)
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPattern(p.pattern)}
              className="rounded border border-slate-200 px-2 py-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {p.label}
            </button>
          ))}
        </div>
      </PanelCard>

      {result.error && <StatusBanner tone="error" message={result.error} />}

      <SplitPanels>
        <PanelCard title="Test string">
          <label htmlFor="regex-test" className="sr-only">
            Test string
          </label>
          <textarea
            id="regex-test"
            rows={10}
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="Enter text to test against..."
            className={`${monoTextareaClass} min-h-[220px] resize-y`}
            spellCheck={false}
          />
        </PanelCard>

        <PanelCard
          title="Highlighted matches"
          meta={`${result.matches.length} match${result.matches.length === 1 ? '' : 'es'}`}
        >
          <div className="min-h-[220px] rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-slate-800 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
            {result.segments.map((seg, i) =>
              seg.isMatch ? (
                <mark
                  key={i}
                  className="rounded bg-blue-100 px-0.5 font-semibold text-blue-900 ring-1 ring-blue-300 dark:bg-blue-900/60 dark:text-blue-100 dark:ring-blue-700"
                >
                  {seg.text || '∅'}
                </mark>
              ) : (
                <React.Fragment key={i}>{seg.text}</React.Fragment>
              )
            )}
          </div>
        </PanelCard>
      </SplitPanels>

      {result.matches.length > 0 && (
        <PanelCard title="Match details">
          <div className="max-h-60 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead className="sticky top-0 bg-slate-100 font-sans font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">#</th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Index
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Match
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
                    Capture groups
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {result.matches.map((m, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2 tabular-nums text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2 tabular-nums text-slate-500">{m.index}</td>
                    <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                      {m.match}
                    </td>
                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                      {m.groups.length > 0 ? m.groups.join(' | ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PanelCard>
      )}

      <ActionRow>
        <CopyButton value={matchListText} label="Copy matches" />
        <SecondaryButton
          onClick={() => {
            setPattern('([A-Z]{3})-(\\d{4})');
            setTestText('Order IDs: INV-2026, PO-1042, and INV-2099.');
          }}
        >
          {t('action.sample')}
        </SecondaryButton>
        <ClearButton
          onClick={() => {
            setPattern('');
            setTestText('');
          }}
        />
      </ActionRow>
    </div>
  );
}
