'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  PrintButton,
  SecondaryButton,
  inputClass,
  textareaClass,
} from '@/components/ToolUI';
import { STORAGE_KEYS, readStorage, writeStorage } from '@/lib/storage';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

interface InvoiceDraft {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  fromName: string;
  fromDetails: string;
  toName: string;
  toDetails: string;
  taxRate: number;
  discountRate: number;
  notes: string;
  items: LineItem[];
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  CAD: 'C$',
  AUD: 'A$',
};

function createEmptyDraft(): InvoiceDraft {
  const today = new Date();
  const due = new Date(today);
  due.setDate(due.getDate() + 14);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  return {
    invoiceNumber: 'INV-2026-001',
    issueDate: fmt(today),
    dueDate: fmt(due),
    currency: 'USD',
    fromName: 'Northstar Advisory LLC',
    fromDetails: '420 Market Street, Suite 300\nbilling@northstar.example',
    toName: 'Acme Operations Inc.',
    toDetails: '100 Harbor Way\nap@acme.example',
    taxRate: 10,
    discountRate: 0,
    notes: 'Payment due within 14 days via bank transfer.',
    items: [
      { id: 'item-1', description: 'Operations process audit', quantity: 10, rate: 120 },
      { id: 'item-2', description: 'Spreadsheet reporting template', quantity: 1, rate: 350 },
    ],
  };
}

export default function InvoiceGeneratorTool() {
  const { showToast } = useToolkit();
  const [draft, setDraft] = useState<InvoiceDraft>(() =>
    readStorage<InvoiceDraft>(STORAGE_KEYS.invoice, createEmptyDraft())
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.invoice, draft);
  }, [draft]);

  const symbol = CURRENCY_SYMBOLS[draft.currency] ?? '$';

  const totals = useMemo(() => {
    const subtotal = draft.items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
      0
    );
    const discountAmount = subtotal * ((Number(draft.discountRate) || 0) / 100);
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = taxable * ((Number(draft.taxRate) || 0) / 100);
    const total = taxable + taxAmount;
    return { subtotal, discountAmount, taxAmount, total };
  }, [draft]);

  const fmt = (val: number) =>
    `${symbol}${val.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: `item-${Date.now()}`, description: '', quantity: 1, rate: 0 },
      ],
    }));
  };

  const removeItem = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const plainSummary = `Invoice ${draft.invoiceNumber}\nFrom: ${draft.fromName}\nBill To: ${draft.toName}\nIssue Date: ${draft.issueDate}\nDue Date: ${draft.dueDate}\nTotal Due: ${fmt(totals.total)}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Editor Panel (hidden during print) */}
        <PanelCard
          title="Invoice details"
          meta="Auto-saved locally"
          className="no-print"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="col-span-2 sm:col-span-1">
                <label
                  htmlFor="inv-num"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Invoice #
                </label>
                <input
                  id="inv-num"
                  type="text"
                  value={draft.invoiceNumber}
                  onChange={(e) => setDraft({ ...draft, invoiceNumber: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="inv-curr"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Currency
                </label>
                <select
                  id="inv-curr"
                  value={draft.currency}
                  onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                  className={inputClass}
                >
                  {Object.keys(CURRENCY_SYMBOLS).map((c) => (
                    <option key={c} value={c}>
                      {c} ({CURRENCY_SYMBOLS[c]})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="inv-issue"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Issue date
                </label>
                <input
                  id="inv-issue"
                  type="date"
                  value={draft.issueDate}
                  onChange={(e) => setDraft({ ...draft, issueDate: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="inv-due"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Due date
                </label>
                <input
                  id="inv-due"
                  type="date"
                  value={draft.dueDate}
                  onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="inv-from"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  From (Seller)
                </label>
                <input
                  id="inv-from"
                  type="text"
                  placeholder="Business name"
                  value={draft.fromName}
                  onChange={(e) => setDraft({ ...draft, fromName: e.target.value })}
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  aria-label="Seller address or email"
                  placeholder="Address, tax ID, or email"
                  value={draft.fromDetails}
                  onChange={(e) => setDraft({ ...draft, fromDetails: e.target.value })}
                  className={textareaClass}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="inv-to"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Bill to (Client)
                </label>
                <input
                  id="inv-to"
                  type="text"
                  placeholder="Client name"
                  value={draft.toName}
                  onChange={(e) => setDraft({ ...draft, toName: e.target.value })}
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  aria-label="Client address or email"
                  placeholder="Client address or email"
                  value={draft.toDetails}
                  onChange={(e) => setDraft({ ...draft, toDetails: e.target.value })}
                  className={textareaClass}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Line items
                </span>
                <SecondaryButton onClick={addItem}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add item</span>
                </SecondaryButton>
              </div>
              <div className="space-y-2">
                {draft.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 items-center gap-2"
                  >
                    <input
                      type="text"
                      aria-label="Item description"
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      className={`${inputClass} col-span-6`}
                    />
                    <input
                      type="number"
                      aria-label="Quantity"
                      min="0"
                      step="any"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, { quantity: Number(e.target.value) })
                      }
                      className={`${inputClass} col-span-2 font-mono tabular-nums`}
                    />
                    <input
                      type="number"
                      aria-label="Rate"
                      min="0"
                      step="any"
                      value={item.rate}
                      onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) })}
                      className={`${inputClass} col-span-3 font-mono tabular-nums`}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove line item"
                      className="col-span-1 flex items-center justify-center rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="inv-discount"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Discount (%)
                </label>
                <input
                  id="inv-discount"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={draft.discountRate}
                  onChange={(e) => setDraft({ ...draft, discountRate: Number(e.target.value) })}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label
                  htmlFor="inv-tax"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Tax rate (%)
                </label>
                <input
                  id="inv-tax"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={draft.taxRate}
                  onChange={(e) => setDraft({ ...draft, taxRate: Number(e.target.value) })}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inv-notes"
                className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Notes & payment terms
              </label>
              <textarea
                id="inv-notes"
                rows={2}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                className={textareaClass}
              />
            </div>
          </div>
        </PanelCard>

        {/* Right Printable Preview Panel */}
        <div className="print-container rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="text-xl font-bold tracking-tight text-slate-900">INVOICE</div>
              <div className="mt-1 font-mono text-sm text-slate-600">{draft.invoiceNumber}</div>
            </div>
            <div className="text-right text-xs text-slate-600">
              <div>
                <span className="font-medium text-slate-800">Issue Date: </span>
                <span className="font-mono tabular-nums">{draft.issueDate}</span>
              </div>
              <div className="mt-0.5">
                <span className="font-medium text-slate-800">Due Date: </span>
                <span className="font-mono tabular-nums">{draft.dueDate}</span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-6 text-xs">
            <div>
              <div className="font-semibold text-slate-500">From</div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{draft.fromName}</div>
              <div className="mt-1 whitespace-pre-line text-slate-600">{draft.fromDetails}</div>
            </div>
            <div>
              <div className="font-semibold text-slate-500">Bill to</div>
              <div className="mt-1 text-sm font-semibold text-slate-900">{draft.toName}</div>
              <div className="mt-1 whitespace-pre-line text-slate-600">{draft.toDetails}</div>
            </div>
          </div>

          <table className="mt-6 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-slate-600">
                <th className="py-2 font-semibold">Description</th>
                <th className="py-2 text-right font-semibold">Qty</th>
                <th className="py-2 text-right font-semibold">Rate</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {draft.items.map((item) => {
                const amount = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
                return (
                  <tr key={item.id}>
                    <td className="py-2.5 text-slate-800">
                      {item.description || 'Untitled item'}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                      {fmt(Number(item.rate) || 0)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-medium tabular-nums text-slate-900">
                      {fmt(amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="mt-5 flex justify-end border-t border-slate-200 pt-4">
            <div className="w-full max-w-xs space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{fmt(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Discount ({draft.discountRate}%)</span>
                  <span className="font-mono tabular-nums">−{fmt(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Tax ({draft.taxRate}%)</span>
                <span className="font-mono tabular-nums">{fmt(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-bold text-slate-900">
                <span>Total Due</span>
                <span className="font-mono tabular-nums">{fmt(totals.total)}</span>
              </div>
            </div>
          </div>

          {draft.notes && (
            <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-600">
              <div className="font-semibold text-slate-700">Notes</div>
              <p className="mt-1 whitespace-pre-line">{draft.notes}</p>
            </div>
          )}
        </div>
      </div>

      <ActionRow>
        <PrintButton label="Print / Save PDF" />
        <CopyButton value={plainSummary} label="Copy summary" />
        <SecondaryButton
          onClick={() => {
            setDraft(createEmptyDraft());
            showToast(t('toast.saved'));
          }}
        >
          {t('action.sample')}
        </SecondaryButton>
        <ClearButton
          label={t('action.reset')}
          onClick={() => {
            setDraft({
              ...createEmptyDraft(),
              fromName: '',
              fromDetails: '',
              toName: '',
              toDetails: '',
              notes: '',
              items: [{ id: 'item-1', description: '', quantity: 1, rate: 0 }],
            });
          }}
        />
      </ActionRow>
    </div>
  );
}
