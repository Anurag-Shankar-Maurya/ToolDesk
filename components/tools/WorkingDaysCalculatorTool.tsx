'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  PrimaryButton,
  SplitPanels,
  inputClass,
} from '@/components/ToolUI';
import { STORAGE_KEYS, readStorage, writeStorage } from '@/lib/storage';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface HolidayEntry {
  date: string;
  label: string;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function WorkingDaysCalculatorTool() {
  const { showToast } = useToolkit();
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [endDate, setEndDate] = useState(() => toIsoDate(new Date()));
  const [weekendDays, setWeekendDays] = useState<number[]>([0, 6]);
  const [holidays, setHolidays] = useState<HolidayEntry[]>(() =>
    readStorage<HolidayEntry[]>(STORAGE_KEYS.holidays, [])
  );
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayLabel, setNewHolidayLabel] = useState('');
  const [includeEnd, setIncludeEnd] = useState(true);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.holidays, holidays);
  }, [holidays]);

  const toggleWeekendDay = (dayIdx: number) => {
    setWeekendDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const addHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newHolidayDate)) return;
    setHolidays((prev) => {
      const filtered = prev.filter((h) => h.date !== newHolidayDate);
      const next = [
        ...filtered,
        { date: newHolidayDate, label: newHolidayLabel.trim() || 'Holiday' },
      ].sort((a, b) => a.date.localeCompare(b.date));
      return next;
    });
    setNewHolidayDate('');
    setNewHolidayLabel('');
    showToast(t('toast.saved'));
  };

  const removeHoliday = (date: string) => {
    setHolidays((prev) => prev.filter((h) => h.date !== date));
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

    const holidayMap = new Map(holidays.map((h) => [h.date, h.label]));

    let totalDays = 0;
    let workingDays = 0;
    let weekends = 0;
    let holidaysSkipped = 0;
    const matchedHolidays: HolidayEntry[] = [];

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
      } else if (holidayMap.has(iso)) {
        holidaysSkipped++;
        matchedHolidays.push({ date: iso, label: holidayMap.get(iso)! });
      } else {
        workingDays++;
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    return { totalDays, workingDays, weekends, holidaysSkipped, matchedHolidays };
  }, [startDate, endDate, weekendDays, holidays, includeEnd]);

  const summary = result
    ? `Working days: ${result.workingDays} | Total days: ${result.totalDays} | Weekends: ${result.weekends} | Holidays excluded: ${result.holidaysSkipped}`
    : '';

  return (
    <div className="space-y-4">
      <SplitPanels>
        <PanelCard title="Date range & saved holidays" meta="Holidays saved locally">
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
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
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

            <div className="border-t border-slate-200 pt-3.5 dark:border-slate-700">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Saved holiday list ({holidays.length})
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Stored in browser
                </span>
              </div>

              <form onSubmit={addHoliday} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label htmlFor="wd-holiday-date" className="sr-only">
                    Holiday date
                  </label>
                  <input
                    id="wd-holiday-date"
                    type="date"
                    value={newHolidayDate}
                    onChange={(e) => setNewHolidayDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-5">
                  <label htmlFor="wd-holiday-name" className="sr-only">
                    Holiday name
                  </label>
                  <input
                    id="wd-holiday-name"
                    type="text"
                    value={newHolidayLabel}
                    onChange={(e) => setNewHolidayLabel(e.target.value)}
                    placeholder="Name (optional)"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <PrimaryButton
                    type="submit"
                    disabled={!newHolidayDate}
                    className="w-full px-2.5"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span className="sm:sr-only">Add</span>
                  </PrimaryButton>
                </div>
              </form>

              {holidays.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                  No saved holidays yet. Add dates above to exclude them automatically.
                </p>
              ) : (
                <ul className="mt-2.5 max-h-40 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
                  {holidays.map((item) => (
                    <li
                      key={item.date}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                          {item.date}
                        </span>
                        <span className="ml-2 text-slate-600 dark:text-slate-400">
                          {item.label}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeHoliday(item.date)}
                        aria-label={`Remove holiday ${item.date}`}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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

              {result.matchedHolidays.length > 0 && (
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-700 dark:bg-slate-900/50">
                  <div className="font-semibold text-slate-700 dark:text-slate-300">
                    Weekday holidays excluded in this range
                  </div>
                  <ul className="mt-1.5 space-y-1 text-slate-600 dark:text-slate-400">
                    {result.matchedHolidays.map((h) => (
                      <li key={h.date}>
                        <span className="font-mono tabular-nums">{h.date}</span> — {h.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Select valid start and end dates.</p>
          )}
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={summary} label="Copy summary" />
        <ClearButton
          onClick={() => setHolidays([])}
          label="Clear saved holidays"
        />
      </ActionRow>
    </div>
  );
}
