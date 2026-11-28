'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  SplitPanels,
  inputClass,
  monoTextareaClass,
} from '@/components/ToolUI';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function WorkingDaysCalculatorTool() {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [endDate, setEndDate] = useState(() => toIsoDate(new Date()));
  const [weekendDays, setWeekendDays] = useState<number[]>([0, 6]);
  const [holidaysRaw, setHolidaysRaw] = useState('');
  const [includeEnd, setIncludeEnd] = useState(true);

  const toggleWeekendDay = (dayIdx: number) => {
    setWeekendDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const result = useMemo(() => {
    const sp = startDate.split('-').map(Number);
    const ep = endDate.split('-').map(Number);
    if (sp.length !== 3 || ep.length !== 3 || sp.some(Number.isNaN) || ep.some(Number.isNaN)) {
      return null;
    }

    const start = new Date(sp[0], sp[1] - 1, sp[2]);
    const end = new Date(ep[0], ep[1] - 1, ep[2]);
    const from = start <= end ? start : end;
    const to = start <= end ? end : start;

    const holidaySet = new Set(
      holidaysRaw
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s))
    );

    let totalDays = 0;
    let workingDays = 0;
    let weekends = 0;
    let holidaysSkipped = 0;

    const cursor = new Date(from);
    const limit = 36500; // 100-year guard
    let iter = 0;

    while ((includeEnd ? cursor <= to : cursor < to) && iter < limit) {
      iter++;
      totalDays++;
      const dayOfWeek = cursor.getDay();
      const iso = toIsoDate(cursor);
      if (weekendDays.includes(dayOfWeek)) {
        weekends++;
      } else if (holidaySet.has(iso)) {
        holidaysSkipped++;
      } else {
        workingDays++;
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    return { totalDays, workingDays, weekends, holidaysSkipped };
  }, [startDate, endDate, weekendDays, holidaysRaw, includeEnd]);

  const summary = result
    ? `Working days: ${result.workingDays} | Total days: ${result.totalDays} | Weekends: ${result.weekends} | Holidays excluded: ${result.holidaysSkipped}`
    : '';

  return (
    <div className="space-y-4">
      <SplitPanels>
        <PanelCard title="Date range & calendar rules">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="wd-start"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Start date
                </label>
                <input
                  id="wd-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="wd-end"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  End date
                </label>
                <input
                  id="wd-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                Weekend days (non-working)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DAY_LABELS.map((label, idx) => {
                  const active = weekendDays.includes(idx);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleWeekendDay(idx)}
                      aria-pressed={active}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={includeEnd}
                onChange={(e) => setIncludeEnd(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Include both start and end dates</span>
            </label>

            <div>
              <label
                htmlFor="wd-holidays"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Excluded holidays (YYYY-MM-DD, one per line)
              </label>
              <textarea
                id="wd-holidays"
                rows={4}
                value={holidaysRaw}
                onChange={(e) => setHolidaysRaw(e.target.value)}
                placeholder="2026-12-25&#10;2027-01-01"
                className={monoTextareaClass}
              />
            </div>
          </div>
        </PanelCard>

        <PanelCard title="Business days breakdown">
          {result ? (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Working days</div>
                <div className="mt-1 font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {result.workingDays.toLocaleString()}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-sm">
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Calendar days</div>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {result.totalDays}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Weekends</div>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {result.weekends}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Holidays</div>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {result.holidaysSkipped}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Select valid start and end dates.</p>
          )}
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={summary} label="Copy summary" />
        <ClearButton onClick={() => setHolidaysRaw('')} label="Clear holidays" />
      </ActionRow>
    </div>
  );
}
