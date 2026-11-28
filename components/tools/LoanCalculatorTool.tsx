'use client';

import React, { useMemo, useState } from 'react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  DownloadButton,
  PanelCard,
  PrintButton,
  SplitPanels,
  downloadTextFile,
  inputClass,
} from '@/components/ToolUI';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

interface AmortRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

function fmtMoney(n: number): string {
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function LoanCalculatorTool() {
  const { showToast } = useToolkit();
  const [principal, setPrincipal] = useState('250000');
  const [annualRate, setAnnualRate] = useState('6.25');
  const [years, setYears] = useState('30');
  const [extraMonthly, setExtraMonthly] = useState('0');
  const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('yearly');

  const calc = useMemo(() => {
    const P = Math.max(0, Number(principal) || 0);
    const rAnnual = Math.max(0, Number(annualRate) || 0);
    const totalMonths = Math.min(600, Math.max(1, Math.round((Number(years) || 0) * 12)));
    const extra = Math.max(0, Number(extraMonthly) || 0);

    if (P <= 0) {
      return {
        monthlyPayment: 0,
        totalInterest: 0,
        totalPaid: 0,
        actualMonths: 0,
        schedule: [] as AmortRow[],
      };
    }

    const r = rAnnual / 100 / 12;
    const monthlyPayment =
      r === 0
        ? P / totalMonths
        : (P * r * Math.pow(1 + r, totalMonths)) / (Math.pow(1 + r, totalMonths) - 1);

    const schedule: AmortRow[] = [];
    let balance = P;
    let totalInterest = 0;
    let totalPaid = 0;

    for (let m = 1; m <= totalMonths && balance > 0.005; m++) {
      const interest = balance * r;
      const plannedPayment = monthlyPayment + extra;
      const actualPayment = Math.min(balance + interest, plannedPayment);
      const principalPaid = actualPayment - interest;
      balance = Math.max(0, balance - principalPaid);
      totalInterest += interest;
      totalPaid += actualPayment;
      schedule.push({
        month: m,
        payment: actualPayment,
        principal: principalPaid,
        interest,
        balance,
      });
    }

    return {
      monthlyPayment,
      totalInterest,
      totalPaid,
      actualMonths: schedule.length,
      schedule,
    };
  }, [principal, annualRate, years, extraMonthly]);

  const yearlySchedule = useMemo(() => {
    const grouped: {
      year: number;
      payment: number;
      principal: number;
      interest: number;
      balance: number;
    }[] = [];
    for (let i = 0; i < calc.schedule.length; i += 12) {
      const slice = calc.schedule.slice(i, i + 12);
      grouped.push({
        year: Math.floor(i / 12) + 1,
        payment: slice.reduce((a, b) => a + b.payment, 0),
        principal: slice.reduce((a, b) => a + b.principal, 0),
        interest: slice.reduce((a, b) => a + b.interest, 0),
        balance: slice[slice.length - 1].balance,
      });
    }
    return grouped;
  }, [calc.schedule]);

  const csvSchedule = useMemo(() => {
    const header = 'Month,Payment,Principal,Interest,Remaining Balance';
    const lines = calc.schedule.map(
      (r) =>
        `${r.month},${r.payment.toFixed(2)},${r.principal.toFixed(2)},${r.interest.toFixed(2)},${r.balance.toFixed(2)}`
    );
    return [header, ...lines].join('\n');
  }, [calc.schedule]);

  const summaryText = `Monthly Payment: ${fmtMoney(calc.monthlyPayment)}\nTotal Interest: ${fmtMoney(calc.totalInterest)}\nTotal Paid: ${fmtMoney(calc.totalPaid)}\nPayoff Duration: ${calc.actualMonths} months`;

  return (
    <div className="space-y-4">
      <SplitPanels>
        <PanelCard title="Loan parameters" className="no-print">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="loan-principal"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Loan amount
              </label>
              <input
                id="loan-principal"
                type="number"
                min="0"
                step="1000"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="loan-rate"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Annual interest rate (%)
              </label>
              <input
                id="loan-rate"
                type="number"
                min="0"
                step="0.05"
                value={annualRate}
                onChange={(e) => setAnnualRate(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="loan-years"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Term (years)
              </label>
              <input
                id="loan-years"
                type="number"
                min="1"
                max="50"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label
                htmlFor="loan-extra"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Extra monthly payment
              </label>
              <input
                id="loan-extra"
                type="number"
                min="0"
                step="50"
                value={extraMonthly}
                onChange={(e) => setExtraMonthly(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
            Formula: M = P × [r(1 + r)ⁿ] / [(1 + r)ⁿ − 1], where r is the monthly rate and n is
            months. Estimates exclude property taxes, insurance, or lender fees.
          </p>
        </PanelCard>

        <PanelCard title="Payment summary">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">Base monthly payment</div>
              <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {fmtMoney(calc.monthlyPayment)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total interest</div>
              <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {fmtMoney(calc.totalInterest)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total amount paid</div>
              <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {fmtMoney(calc.totalPaid)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">Payoff duration</div>
              <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {calc.actualMonths} mo ({(calc.actualMonths / 12).toFixed(1)} yr)
              </div>
            </div>
          </div>
        </PanelCard>
      </SplitPanels>

      <PanelCard
        title="Amortization schedule"
        className="print-container"
        headerRight={
          <div className="no-print inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('yearly')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                viewMode === 'yearly'
                  ? 'bg-blue-600 text-white dark:bg-blue-500'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Yearly
            </button>
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                viewMode === 'monthly'
                  ? 'bg-blue-600 text-white dark:bg-blue-500'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Monthly
            </button>
          </div>
        }
      >
        {calc.schedule.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Enter a positive loan amount to generate the schedule.
          </p>
        ) : (
          <div className="max-h-96 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-right font-mono text-xs tabular-nums">
              <thead className="sticky top-0 z-10 bg-slate-100 font-sans text-xs font-semibold text-slate-700 shadow-xs dark:bg-slate-800 dark:text-slate-200">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2.5 text-left dark:border-slate-700">
                    {viewMode === 'yearly' ? 'Year' : 'Month'}
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 dark:border-slate-700">
                    Payment
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 dark:border-slate-700">
                    Principal
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 dark:border-slate-700">
                    Interest
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 dark:border-slate-700">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {viewMode === 'yearly'
                  ? yearlySchedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-3 py-2 text-left text-slate-700 dark:text-slate-200">
                          Year {row.year}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                          {fmtMoney(row.payment)}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                          {fmtMoney(row.principal)}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                          {fmtMoney(row.interest)}
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                          {fmtMoney(row.balance)}
                        </td>
                      </tr>
                    ))
                  : calc.schedule.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-3 py-2 text-left text-slate-700 dark:text-slate-200">
                          {row.month}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                          {fmtMoney(row.payment)}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                          {fmtMoney(row.principal)}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-200">
                          {fmtMoney(row.interest)}
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                          {fmtMoney(row.balance)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelCard>

      <ActionRow>
        <CopyButton value={summaryText} label="Copy summary" />
        <DownloadButton
          disabled={calc.schedule.length === 0}
          label="Download CSV"
          onClick={() => {
            downloadTextFile('amortization-schedule.csv', csvSchedule, 'text/csv;charset=utf-8');
            showToast(t('toast.downloaded'));
          }}
        />
        <PrintButton />
        <ClearButton
          label={t('action.reset')}
          onClick={() => {
            setPrincipal('250000');
            setAnnualRate('6.25');
            setYears('30');
            setExtraMonthly('0');
          }}
        />
      </ActionRow>
    </div>
  );
}
