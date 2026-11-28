'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ActionRow,
  CopyButton,
  PanelCard,
  SecondaryButton,
  inputClass,
} from '@/components/ToolUI';

const COMMON_ZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Zurich',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney',
  'Pacific/Auckland',
];

function getLocalDateTimeValue(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
}

function getZoneOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const asUtc = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    map.hour === 24 ? 0 : map.hour,
    map.minute,
    map.second
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

function parseDateTimeInZone(localInput: string, sourceZone: string): Date | null {
  const match = localInput.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match.map(Number);
  const utcGuess = new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
  const offset = getZoneOffsetMinutes(utcGuess, sourceZone);
  return new Date(utcGuess.getTime() - offset * 60000);
}

export default function TimeZoneConverterTool() {
  const localZone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }, []);

  const allZones = useMemo(() => {
    const set = new Set([localZone, ...COMMON_ZONES]);
    return Array.from(set);
  }, [localZone]);

  const [sourceDateTime, setSourceDateTime] = useState(getLocalDateTimeValue);
  const [sourceZone, setSourceZone] = useState(localZone);
  const [targetZones, setTargetZones] = useState<string[]>([
    'UTC',
    'America/New_York',
    'Europe/London',
    'Asia/Kolkata',
    'Asia/Tokyo',
  ]);
  const [newZone, setNewZone] = useState('America/Los_Angeles');

  const instant = useMemo(
    () => parseDateTimeInZone(sourceDateTime, sourceZone),
    [sourceDateTime, sourceZone]
  );

  const rows = useMemo(() => {
    if (!instant) return [];
    return targetZones.map((tz) => {
      const formatted = new Intl.DateTimeFormat(undefined, {
        timeZone: tz,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(instant);

      const hourStr = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: 'numeric',
        hour12: false,
      }).format(instant);
      const hour = Number(hourStr);
      const inBusinessHours = hour >= 9 && hour < 17;

      const offsetMin = getZoneOffsetMinutes(instant, tz);
      const sign = offsetMin >= 0 ? '+' : '-';
      const abs = Math.abs(offsetMin);
      const offsetLabel = `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(
        abs % 60
      ).padStart(2, '0')}`;

      return {
        tz,
        formatted,
        offsetLabel,
        inBusinessHours,
      };
    });
  }, [instant, targetZones]);

  const copySummary = rows.map((r) => `${r.tz} (${r.offsetLabel}): ${r.formatted}`).join('\n');

  const addZone = () => {
    if (!targetZones.includes(newZone)) {
      setTargetZones((prev) => [...prev, newZone]);
    }
  };

  return (
    <div className="space-y-4">
      <PanelCard title="Reference date, time & zone">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tz-datetime"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Date & time
            </label>
            <input
              id="tz-datetime"
              type="datetime-local"
              value={sourceDateTime}
              onChange={(e) => setSourceDateTime(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="tz-source"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Source time zone
            </label>
            <select
              id="tz-source"
              value={sourceZone}
              onChange={(e) => setSourceZone(e.target.value)}
              className={inputClass}
            >
              {allZones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>
      </PanelCard>

      <PanelCard
        title="Converted time zones"
        headerRight={
          <div className="flex items-center gap-2">
            <select
              aria-label="Add time zone"
              value={newZone}
              onChange={(e) => setNewZone(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {allZones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
            <SecondaryButton onClick={addZone}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </SecondaryButton>
          </div>
        }
      >
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500">Select a valid date and time above.</p>
        ) : (
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
            {rows.map((row) => (
              <div
                key={row.tz}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {row.tz}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">{row.offsetLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        row.inBusinessHours
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }
                    >
                      {row.inBusinessHours ? 'Business hours (9–5)' : 'Off hours'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium text-slate-900 tabular-nums dark:text-slate-100">
                    {row.formatted}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setTargetZones((prev) => prev.filter((z) => z !== row.tz))
                    }
                    aria-label={`Remove ${row.tz}`}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </PanelCard>

      <ActionRow>
        <CopyButton value={copySummary} label="Copy schedule" />
        <SecondaryButton onClick={() => setSourceDateTime(getLocalDateTimeValue())}>
          Set to now
        </SecondaryButton>
      </ActionRow>
    </div>
  );
}
