'use client';

import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  ActionRow,
  CopyButton,
  PanelCard,
  PrimaryButton,
  SplitPanels,
  inputClass,
} from '@/components/ToolUI';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS = /[0O1lI]/g;

interface PasswordOpts {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  count: number;
}

function generateSecurePassword(length: number, opts: Omit<PasswordOpts, 'length' | 'count'>): string {
  let pool = '';
  if (opts.upper) pool += UPPER;
  if (opts.lower) pool += LOWER;
  if (opts.numbers) pool += NUMBERS;
  if (opts.symbols) pool += SYMBOLS;
  if (opts.excludeAmbiguous) pool = pool.replace(AMBIGUOUS, '');
  if (!pool) return '';

  const chars: string[] = [];
  const limit = Math.floor(256 / pool.length) * pool.length;
  const buf = new Uint8Array(1);
  while (chars.length < length) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) {
      chars.push(pool[buf[0] % pool.length]);
    }
  }
  return chars.join('');
}

function buildBatch(opts: PasswordOpts): string[] {
  const list: string[] = [];
  for (let i = 0; i < opts.count; i++) {
    list.push(generateSecurePassword(opts.length, opts));
  }
  return list;
}

export default function PasswordGeneratorTool() {
  const [opts, setOpts] = useState<PasswordOpts>({
    length: 16,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
    count: 1,
  });
  const [passwords, setPasswords] = useState<string[]>(() =>
    buildBatch({
      length: 16,
      upper: true,
      lower: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
      count: 1,
    })
  );

  const updateOpts = (patch: Partial<PasswordOpts>) => {
    setOpts((prev) => {
      const next = { ...prev, ...patch };
      setPasswords(buildBatch(next));
      return next;
    });
  };

  const regenerate = () => {
    setPasswords(buildBatch(opts));
  };

  const strength = useMemo(() => {
    let poolSize = 0;
    if (opts.upper) poolSize += opts.excludeAmbiguous ? 24 : 26;
    if (opts.lower) poolSize += opts.excludeAmbiguous ? 24 : 26;
    if (opts.numbers) poolSize += opts.excludeAmbiguous ? 8 : 10;
    if (opts.symbols) poolSize += SYMBOLS.length;
    if (poolSize === 0) return { bits: 0, label: 'None selected', color: 'bg-slate-300', width: '0%' };

    const bits = Math.round(opts.length * Math.log2(poolSize));
    if (bits < 45) return { bits, label: 'Weak', color: 'bg-red-600', width: '25%' };
    if (bits < 65) return { bits, label: 'Fair', color: 'bg-amber-500', width: '55%' };
    if (bits < 90) return { bits, label: 'Strong', color: 'bg-emerald-600', width: '80%' };
    return { bits, label: 'Very strong', color: 'bg-emerald-600', width: '100%' };
  }, [opts]);

  const outputText = passwords.filter(Boolean).join('\n');

  return (
    <div className="space-y-4">
      <SplitPanels>
        <PanelCard title="Password options">
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <label htmlFor="pw-length">Length</label>
                <span className="font-mono font-semibold tabular-nums">{opts.length} characters</span>
              </div>
              <input
                id="pw-length"
                type="range"
                min="8"
                max="64"
                value={opts.length}
                onChange={(e) => updateOpts({ length: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-sm">
              {(
                [
                  { key: 'upper', label: 'Uppercase (A–Z)' },
                  { key: 'lower', label: 'Lowercase (a–z)' },
                  { key: 'numbers', label: 'Numbers (0–9)' },
                  { key: 'symbols', label: 'Symbols (!@#$...)' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={opts[item.key]}
                    onChange={(e) => updateOpts({ [item.key]: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={opts.excludeAmbiguous}
                onChange={(e) => updateOpts({ excludeAmbiguous: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Exclude ambiguous characters (0, O, 1, l, I)</span>
            </label>

            <div>
              <label
                htmlFor="pw-count"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Number of passwords
              </label>
              <input
                id="pw-count"
                type="number"
                min="1"
                max="10"
                value={opts.count}
                onChange={(e) =>
                  updateOpts({ count: Math.min(10, Math.max(1, Number(e.target.value) || 1)) })
                }
                className={`${inputClass} w-28 font-mono tabular-nums`}
              />
            </div>
          </div>
        </PanelCard>

        <PanelCard title="Generated passwords">
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-sm break-all text-slate-900 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100">
              {outputText ? (
                <div className="space-y-1.5">
                  {passwords.map((pw, idx) => (
                    <div key={idx}>{pw}</div>
                  ))}
                </div>
              ) : (
                <span className="font-sans text-slate-500">
                  Select at least one character type.
                </span>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  Strength: <strong className="text-slate-900 dark:text-slate-100">{strength.label}</strong>
                </span>
                <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                  ~{strength.bits} bits entropy
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full transition-all ${strength.color}`}
                  style={{ width: strength.width }}
                />
              </div>
            </div>
          </div>
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <PrimaryButton
          onClick={regenerate}
          disabled={!opts.upper && !opts.lower && !opts.numbers && !opts.symbols}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Generate</span>
        </PrimaryButton>
        <CopyButton value={outputText} />
      </ActionRow>
    </div>
  );
}
