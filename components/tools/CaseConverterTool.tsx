'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  DownloadButton,
  PanelCard,
  SecondaryButton,
  SplitPanels,
  downloadTextFile,
  textareaClass,
} from '@/components/ToolUI';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

type CaseMode =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'camel'
  | 'snake'
  | 'kebab';

const CASE_MODES: { id: CaseMode; label: string }[] = [
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'lower', label: 'lowercase' },
  { id: 'title', label: 'Title Case' },
  { id: 'sentence', label: 'Sentence case' },
  { id: 'camel', label: 'camelCase' },
  { id: 'snake', label: 'snake_case' },
  { id: 'kebab', label: 'kebab-case' },
];

const MINOR_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'if',
  'in',
  'nor',
  'of',
  'on',
  'or',
  'so',
  'the',
  'to',
  'up',
  'yet',
]);

function convertCase(input: string, mode: CaseMode): string {
  if (!input) return '';
  switch (mode) {
    case 'upper':
      return input.toUpperCase();
    case 'lower':
      return input.toLowerCase();
    case 'title':
      return input
        .split(/(\r\n|\r|\n)/)
        .map((segment) => {
          if (segment === '\n' || segment === '\r' || segment === '\r\n') return segment;
          const words = segment.split(/\s+/);
          return words
            .map((word, idx) => {
              const lower = word.toLowerCase();
              if (idx !== 0 && idx !== words.length - 1 && MINOR_WORDS.has(lower)) {
                return lower;
              }
              return lower.charAt(0).toUpperCase() + lower.slice(1);
            })
            .join(' ');
        })
        .join('');
    case 'sentence':
      return input
        .toLowerCase()
        .replace(/(^\s*[a-z])|([.!?]\s+[a-z])|(\n\s*[a-z])/g, (match) =>
          match.toUpperCase()
        );
    case 'camel':
      return input
        .split(/\r\n|\r|\n/)
        .map((line) => {
          const words = line
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
          return words
            .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
            .join('');
        })
        .join('\n');
    case 'snake':
      return input
        .split(/\r\n|\r|\n/)
        .map((line) =>
          line
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean)
            .join('_')
        )
        .join('\n');
    case 'kebab':
      return input
        .split(/\r\n|\r|\n/)
        .map((line) =>
          line
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean)
            .join('-')
        )
        .join('\n');
  }
}

export default function CaseConverterTool() {
  const { showToast } = useToolkit();
  const [input, setInput] = useState('');

  const conversions = useMemo(
    () =>
      CASE_MODES.map((item) => ({
        ...item,
        value: convertCase(input, item.id),
      })),
    [input]
  );

  const allFormatsText = useMemo(() => {
    if (!input) return '';
    return conversions.map((c) => `${c.label}:\n${c.value}`).join('\n\n');
  }, [input, conversions]);

  return (
    <div className="space-y-4">
      <SplitPanels>
        <PanelCard title="Input text" meta={`${input.length} chars`}>
          <label htmlFor="case-input" className="sr-only">
            Input text
          </label>
          <textarea
            id="case-input"
            rows={16}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text to convert..."
            className={`${textareaClass} min-h-[380px] resize-y`}
          />
        </PanelCard>

        <PanelCard title="Converted formats" meta="7 formats">
          <div className="space-y-2.5">
            {conversions.map((item) => {
              const isCodeCase =
                item.id === 'camel' || item.id === 'snake' || item.id === 'kebab';
              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {item.label}
                    </span>
                    <CopyButton
                      value={item.value}
                      compact
                      label={`Copy ${item.label}`}
                    />
                  </div>
                  <div
                    className={`max-h-24 overflow-y-auto text-xs whitespace-pre-wrap break-words ${
                      item.value
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-500'
                    } ${isCodeCase ? 'font-mono' : ''}`}
                  >
                    {item.value || 'Result appears here...'}
                  </div>
                </div>
              );
            })}
          </div>
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={allFormatsText} label="Copy all formats" />
        <DownloadButton
          disabled={!allFormatsText}
          onClick={() => {
            downloadTextFile('converted-cases.txt', allFormatsText);
            showToast(t('toast.downloaded'));
          }}
        />
        <SecondaryButton
          onClick={() =>
            setInput('annual financial report and quarterly budget summary\nproject_alpha_release_notes')
          }
        >
          {t('action.sample')}
        </SecondaryButton>
        <ClearButton onClick={() => setInput('')} />
      </ActionRow>
    </div>
  );
}
