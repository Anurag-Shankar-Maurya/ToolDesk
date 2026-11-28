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

type CalcMode = 'percent-of' | 'what-percent' | 'percent-change' | 'discount' | 'markup';

const MODES: { id: CalcMode; label: string }[] = [
  { id: 'percent-of', label: 'X% of Y' },
  { id: 'what-percent', label: 'X is what % of Y' },
  { id: 'percent-change', label: '% Change' },
  { id: 'discount', label: 'Discount' },
  { id: 'markup', label: 'Markup & Margin' },
];

export default function PercentageCalculatorTool() {
  const [mode, setMode] = useState<CalcMode>('percent-of');
  const [a, setA] = useState('15');
  const [b, setB] = useState('240');

  const result = useMemo(() => {
    const x = Number(a);
    const y = Number(b);
    if (Number.isNaN(x) || Number.isNaN(y)) {
      return { primary: '—', secondary: '', formula: 'Enter valid numbers.' };
    }

    switch (mode) {
      case 'percent-of': {
        const val = (x / 100) * y;
        return {
          primary: val.toLocaleString(undefined, { maximumFractionDigits: 4 }),
          secondary: `${x}% of ${y}`,
          formula: `(${x} / 100) × ${y} = ${val.toFixed(4).replace(/\.?0+$/, '')}`,
        };
      }
      case 'what-percent': {
        if (y === 0) return { primary: 'Undefined', secondary: '', formula: 'Cannot divide by zero.' };
        const pct = (x / y) * 100;
        return {
          primary: `${pct.toFixed(2)}%`,
          secondary: `${x} out of ${y}`,
          formula: `(${x} / ${y}) × 100 = ${pct.toFixed(4).replace(/\.?0+$/, '')}%`,
        };
      }
      case 'percent-change': {
        if (x === 0) return { primary: 'Undefined', secondary: '', formula: 'Initial value cannot be zero.' };
        const change = ((y - x) / x) * 100;
        const sign = change > 0 ? '+' : '';
        return {
          primary: `${sign}${change.toFixed(2)}%`,
          secondary: `From ${x} to ${y} (diff: ${(y - x).toLocaleString()})`,
          formula: `((${y} − ${x}) / ${x}) × 100 = ${sign}${change.toFixed(2)}%`,
        };
      }
      case 'discount': {
        const savings = (x * y) / 100;
        const finalPrice = x - savings;
        return {
          primary: finalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          secondary: `You save ${savings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          formula: `${x} − (${x} × ${y}%) = ${finalPrice.toFixed(2)}`,
        };
      }
      case 'markup': {
        const profit = (x * y) / 100;
        const sellingPrice = x + profit;
        const margin = sellingPrice === 0 ? 0 : (profit / sellingPrice) * 100;
        return {
          primary: sellingPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          secondary: `Profit: ${profit.toFixed(2)} · Gross margin: ${margin.toFixed(2)}%`,
          formula: `Selling = ${x} × (1 + ${y}/100) = ${sellingPrice.toFixed(2)}`,
        };
      }
    }
  }, [mode, a, b]);

  const labels = useMemo(() => {
    switch (mode) {
      case 'percent-of':
        return { first: 'Percentage (%)', second: 'Base value' };
      case 'what-percent':
        return { first: 'Part value (X)', second: 'Whole value (Y)' };
      case 'percent-change':
        return { first: 'Original value', second: 'New value' };
      case 'discount':
        return { first: 'Original price', second: 'Discount (%)' };
      case 'markup':
        return { first: 'Unit cost', second: 'Markup (%)' };
    }
  }, [mode]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Percentage calculation mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            aria-pressed={mode === m.id}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap ${
              mode === m.id
                ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <SplitPanels>
        <PanelCard title="Inputs">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="pct-a"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {labels.first}
              </label>
              <input
                id="pct-a"
                type="number"
                step="any"
                value={a}
                onChange={(e) => setA(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="pct-b"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                {labels.second}
              </label>
              <input
                id="pct-b"
                type="number"
                step="any"
                value={b}
                onChange={(e) => setB(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
          </div>
        </PanelCard>

        <PanelCard title="Result">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">Calculated value</div>
            <div className="mt-1 font-mono text-3xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {result.primary}
            </div>
            {result.secondary && (
              <div className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {result.secondary}
              </div>
            )}
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
            <span className="font-medium text-slate-800 dark:text-slate-200">Formula: </span>
            <span className="font-mono">{result.formula}</span>
          </div>
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={`${result.primary} (${result.formula})`} />
        <ClearButton
          onClick={() => {
            setA('');
            setB('');
          }}
        />
      </ActionRow>
    </div>
  );
}
