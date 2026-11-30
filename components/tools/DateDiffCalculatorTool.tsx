'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  SplitPanels,
  inputClass,
} from '@/components/ToolUI';

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalDate(iso: string): Date | null {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

export default function DateDiffCalculatorTool() {
  const today = useMemo(() => toIsoDate(new Date()), []);
  const [mode, setMode] = useState<'diff' | 'offset'>('diff');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return toIsoDate(d);
  });
  const [includeEnd, setIncludeEnd] = useState(false);

  const [baseDate, setBaseDate] = useState(today);
  const [offsetOp, setOffsetOp] = useState<'add' | 'sub'>('add');
  const [offsetAmount, setOffsetAmount] = useState('14');
  const [offsetUnit, setOffsetUnit] = useState<'days' | 'weeks' | 'months'>('days');

  const diffResult = useMemo(() => {
    const s = parseLocalDate(startDate);
    const e = parseLocalDate(endDate);
    if (!s || !e) return null;

    const msPerDay = 86400000;
    const rawDays = Math.round((e.getTime() - s.getTime()) / msPerDay);
    const absDays = Math.abs(rawDays) + (includeEnd ? 1 : 0);
    const weeks = Math.floor(absDays / 7);
    const remDays = absDays % 7;

    const earlier = s <= e ? s : e;
    const later = s <= e ? e : s;
    let years = later.getFullYear() - earlier.getFullYear();
    let months = later.getMonth() - earlier.getMonth();
    let days = later.getDate() - earlier.getDate();

    if (days < 0) {
      months--;
      const prevMonthDays = new Date(later.getFullYear(), later.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    return {
      totalDays: absDays,
      direction: rawDays < 0 ? 'End date is earlier than start date' : 'Forward range',
      weeksText: `${weeks} wk, ${remDays} day${remDays === 1 ? '' : 's'}`,
      ymdText: `${years}y ${months}m ${days}d`,
      hours: absDays * 24,
    };
  }, [startDate, endDate, includeEnd]);

  const offsetResult = useMemo(() => {
    const base = parseLocalDate(baseDate);
    const amt = Math.max(0, Math.round(Number(offsetAmount) || 0));
    if (!base) return null;
    const sign = offsetOp === 'add' ? 1 : -1;
    const out = new Date(base);
    if (offsetUnit === 'days') {
      out.setDate(out.getDate() + sign * amt);
    } else if (offsetUnit === 'weeks') {
      out.setDate(out.getDate() + sign * amt * 7);
    } else {
      out.setMonth(out.getMonth() + sign * amt);
    }
    return {
      iso: toIsoDate(out),
      formatted: out.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };
  }, [baseDate, offsetOp, offsetAmount, offsetUnit]);

  const copyVal =
    mode === 'diff'
      ? diffResult
        ? `${diffResult.totalDays} days (${diffResult.weeksText})`
        : ''
      : offsetResult
        ? `${offsetResult.formatted} (${offsetResult.iso})`
        : '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Date calculation mode">
        <button
          type="button"
          onClick={() => setMode('diff')}
          aria-pressed={mode === 'diff'}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            mode === 'diff'
              ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          Days between dates
        </button>
        <button
          type="button"
          onClick={() => setMode('offset')}
          aria-pressed={mode === 'offset'}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            mode === 'offset'
              ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          Add / subtract from date
        </button>
      </div>

      <SplitPanels>
        <PanelCard title="Date inputs">
          {mode === 'diff' ? (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="diff-start-date"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Start date
                </label>
                <input
                  id="diff-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="diff-end-date"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  End date
                </label>
                <input
                  id="diff-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={includeEnd}
                  onChange={(e) => setIncludeEnd(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Include end date (+1 day)</span>
              </label>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="offset-base-date"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Starting date
                </label>
                <input
                  id="offset-base-date"
                  type="date"
                  value={baseDate}
                  onChange={(e) => setBaseDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label
                    htmlFor="offset-op"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Operation
                  </label>
                  <select
                    id="offset-op"
                    value={offsetOp}
                    onChange={(e) => setOffsetOp(e.target.value as 'add' | 'sub')}
                    className={inputClass}
                  >
                    <option value="add">Add</option>
                    <option value="sub">Subtract</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="offset-amt"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Amount
                  </label>
                  <input
                    id="offset-amt"
                    type="number"
                    min="0"
                    value={offsetAmount}
                    onChange={(e) => setOffsetAmount(e.target.value)}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="offset-unit"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Unit
                  </label>
                  <select
                    id="offset-unit"
                    value={offsetUnit}
                    onChange={(e) =>
                      setOffsetUnit(e.target.value as 'days' | 'weeks' | 'months')
                    }
                    className={inputClass}
                  >
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </PanelCard>

        <PanelCard title="Result">
          {mode === 'diff' ? (
            diffResult ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Total calendar days</div>
                  <div className="mt-1 font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {diffResult.totalDays.toLocaleString()}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-700">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Weeks & days</div>
                    <div className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                      {diffResult.weeksText}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3 py-2.5 dark:border-slate-700">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Years / mos / days</div>
                    <div className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                      {diffResult.ymdText}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {diffResult.direction} · {diffResult.hours.toLocaleString()} hours
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Select valid start and end dates.</p>
            )
          ) : offsetResult ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">Resulting date</div>
              <div className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">
                {offsetResult.formatted}
              </div>
              <div className="mt-1 font-mono text-sm text-slate-600 tabular-nums dark:text-slate-300">
                ISO: {offsetResult.iso}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Select a valid base date.</p>
          )}
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={copyVal} />
        <ClearButton
          label="Reset to today"
          onClick={() => {
            setStartDate(today);
            setEndDate(today);
            setBaseDate(today);
            setOffsetAmount('14');
          }}
        />
      </ActionRow>
    </div>
  );
}
