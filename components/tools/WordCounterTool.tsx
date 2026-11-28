'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  SecondaryButton,
  SplitPanels,
  textareaClass,
} from '@/components/ToolUI';
import { t } from '@/lib/i18n';

const SAMPLE_TEXT = `Quarterly Operations Summary

Our regional teams completed 14 process improvements during Q3, reducing document turnaround time by 28%.
All client spreadsheets and invoices are now verified locally before archiving.

Next steps:
- Finalize vendor payment schedule by Friday.
- Review updated onboarding checklist with team leads.`;

export default function WordCounterTool() {
  const [text, setText] = useState('');

  const stats = useMemo(() => {
    const charsWithSpaces = text.length;
    const charsWithoutSpaces = text.replace(/\s/g, '').length;
    const trimmed = text.trim();
    const wordsArray = trimmed ? trimmed.split(/\s+/) : [];
    const words = wordsArray.length;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+(?=\s|$)/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 225));

    const freqMap = new Map<string, number>();
    for (const raw of wordsArray) {
      const cleaned = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
      if (cleaned.length >= 3) {
        freqMap.set(cleaned, (freqMap.get(cleaned) ?? 0) + 1);
      }
    }
    const topWords = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      words,
      charsWithSpaces,
      charsWithoutSpaces,
      lines,
      sentences,
      paragraphs,
      readingMinutes,
      topWords,
    };
  }, [text]);

  const summaryText = `Words: ${stats.words}\nCharacters (with spaces): ${stats.charsWithSpaces}\nCharacters (no spaces): ${stats.charsWithoutSpaces}\nLines: ${stats.lines}\nSentences: ${stats.sentences}\nParagraphs: ${stats.paragraphs}\nEstimated reading time: ${stats.readingMinutes} min`;

  return (
    <div className="space-y-4">
      <SplitPanels>
        <PanelCard title="Input text" meta={`${stats.words} words`}>
          <label htmlFor="word-counter-input" className="sr-only">
            Input text
          </label>
          <textarea
            id="word-counter-input"
            rows={13}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your document text here..."
            className={`${textareaClass} min-h-[280px] resize-y`}
          />
        </PanelCard>

        <PanelCard title="Counts & summary">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: 'Words', value: stats.words },
              { label: 'Characters', value: stats.charsWithSpaces },
              { label: 'No spaces', value: stats.charsWithoutSpaces },
              { label: 'Lines', value: stats.lines },
              { label: 'Sentences', value: stats.sentences },
              { label: 'Paragraphs', value: stats.paragraphs },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900/60"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {item.value.toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-sm dark:border-slate-700">
            <span className="text-slate-600 dark:text-slate-400">Estimated reading time</span>
            <span className="font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
              {stats.readingMinutes} min (at 225 wpm)
            </span>
          </div>

          <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Most frequent words (3+ chars)
            </h3>
            {stats.topWords.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Enter text to view word frequency.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {stats.topWords.map(([word, count]) => (
                  <div
                    key={word}
                    className="flex items-center justify-between rounded border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700"
                  >
                    <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                      {word}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={summaryText} label="Copy summary" />
        <SecondaryButton onClick={() => setText(SAMPLE_TEXT)}>{t('action.sample')}</SecondaryButton>
        <ClearButton onClick={() => setText('')} />
      </ActionRow>
    </div>
  );
}
