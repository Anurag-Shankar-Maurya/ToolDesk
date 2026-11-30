'use client';

import React, { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Upload } from 'lucide-react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  DownloadButton,
  PanelCard,
  SecondaryButton,
  StatusBanner,
  downloadTextFile,
  inputClass,
  monoTextareaClass,
} from '@/components/ToolUI';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

const SAMPLE_CSV = `Employee,Department,Hours,Rate,Total
Alicia Chen,Operations,40,45,1800
Marcus Vance,Finance,38,52,1976
Priya Patel,Operations,42,48,2016
David Kim,Engineering,40,65,2600
Elena Rostova,Finance,36,50,1800`;

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB local safeguard

function detectDelimiter(sample: string): string {
  const firstLine = sample.split(/\r\n|\r|\n/)[0] ?? '';
  const candidates = [',', '\t', ';', '|'];
  let best = ',';
  let bestCount = 0;
  for (const d of candidates) {
    const count = firstLine.split(d).length - 1;
    if (count > bestCount) {
      bestCount = count;
      best = d;
    }
  }
  return best;
}

function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function serializeCsv(rows: string[][]): string {
  return rows
    .map((r) =>
      r
        .map((val) => {
          if (/[",\n\r]/.test(val)) {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        })
        .join(',')
    )
    .join('\n');
}

export default function CsvViewerTool() {
  const { showToast } = useToolkit();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawText, setRawText] = useState(SAMPLE_CSV);
  const [loadedFileName, setLoadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [removeEmptyRows, setRemoveEmptyRows] = useState(true);
  const [trimCells, setTrimCells] = useState(true);
  const [deduplicateRows, setDeduplicateRows] = useState(false);
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [fileError, setFileError] = useState<string | null>(null);

  const parsed = useMemo(() => {
    if (!rawText.trim()) return { headers: [] as string[], rows: [] as string[][] };
    const delimiter = detectDelimiter(rawText);
    const rawRows = parseCsv(rawText, delimiter);
    const allRows = trimCells
      ? rawRows.map((r) => r.map((c) => c.trim()))
      : rawRows;
    const filteredEmpty = removeEmptyRows
      ? allRows.filter((r) => r.some((cell) => cell.trim() !== ''))
      : allRows;
    if (filteredEmpty.length === 0) return { headers: [], rows: [] };
    const headers = filteredEmpty[0];
    let body = filteredEmpty.slice(1).map((r) => {
      if (r.length < headers.length) {
        return [...r, ...new Array<string>(headers.length - r.length).fill('')];
      }
      return r;
    });
    if (deduplicateRows) {
      const seen = new Set<string>();
      body = body.filter((r) => {
        const sig = JSON.stringify(r);
        if (seen.has(sig)) return false;
        seen.add(sig);
        return true;
      });
    }
    return { headers, rows: body };
  }, [rawText, removeEmptyRows, trimCells, deduplicateRows]);

  const filteredAndSortedRows = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    let rows = query
      ? parsed.rows.filter((r) => r.some((c) => c.toLowerCase().includes(query)))
      : [...parsed.rows];

    if (sortCol !== null) {
      rows.sort((a, b) => {
        const av = a[sortCol] ?? '';
        const bv = b[sortCol] ?? '';
        const an = Number(av.replace(/,/g, ''));
        const bn = Number(bv.replace(/,/g, ''));
        const cmp =
          av !== '' && bv !== '' && !Number.isNaN(an) && !Number.isNaN(bn)
            ? an - bn
            : av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' });
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  }, [parsed.rows, filterText, sortCol, sortDir]);

  const numericSummaries = useMemo(() => {
    return parsed.headers.map((header, idx) => {
      const nums: number[] = [];
      for (const row of filteredAndSortedRows) {
        const raw = (row[idx] ?? '').trim().replace(/,/g, '');
        if (raw !== '' && !Number.isNaN(Number(raw))) {
          nums.push(Number(raw));
        }
      }
      if (nums.length === 0) return null;
      const sum = nums.reduce((acc, v) => acc + v, 0);
      return {
        header,
        count: nums.length,
        sum,
        avg: sum / nums.length,
        min: Math.min(...nums),
        max: Math.max(...nums),
      };
    });
  }, [parsed.headers, filteredAndSortedRows]);

  const handleSort = (colIndex: number) => {
    if (sortCol === colIndex) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(colIndex);
      setSortDir('asc');
    }
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    setFileError(null);
    if (file.size > MAX_FILE_BYTES) {
      setFileError('File exceeds the 8 MB browser safety limit. Please trim the file and retry.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRawText(typeof reader.result === 'string' ? reader.result : '');
      setLoadedFileName(file.name);
      setSortCol(null);
      setFilterText('');
    };
    reader.onerror = () => setFileError('Could not read the selected file.');
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    handleFileUpload(dropped);
  };

  const cleanedCsv = useMemo(() => {
    if (parsed.headers.length === 0) return '';
    return serializeCsv([parsed.headers, ...filteredAndSortedRows]);
  }, [parsed.headers, filteredAndSortedRows]);

  return (
    <div className="space-y-4">
      {fileError && <StatusBanner tone="error" message={fileError} />}

      <PanelCard
        title="CSV / TSV source"
        meta={`${parsed.rows.length} rows · ${parsed.headers.length} columns${loadedFileName ? ` · ${loadedFileName}` : ''}`}
        headerRight={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.txt"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
              className="hidden"
            />
            <SecondaryButton onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Open file</span>
            </SecondaryButton>
          </>
        }
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragging) setIsDragging(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsDragging(false);
            }
          }}
          onDrop={handleDrop}
          className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed px-3.5 py-2.5 text-xs transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200'
              : 'border-slate-300 bg-slate-50/70 text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400'
          }`}
        >
          <div className="flex items-center gap-2">
            <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Drag and drop a <strong>.csv</strong> or <strong>.tsv</strong> file here, or{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                browse from your device
              </button>
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Processed locally (max 8 MB)
          </span>
        </div>

        <label htmlFor="csv-source" className="sr-only">
          CSV or TSV input
        </label>
        <textarea
          id="csv-source"
          rows={5}
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            setLoadedFileName(null);
            setSortCol(null);
          }}
          placeholder="Paste CSV or tab-separated data, or open a local file..."
          className={`${monoTextareaClass} resize-y`}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="w-full max-w-xs">
            <label htmlFor="csv-filter" className="sr-only">
              Filter rows
            </label>
            <input
              id="csv-filter"
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter rows..."
              className={inputClass}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={removeEmptyRows}
                onChange={(e) => setRemoveEmptyRows(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Remove empty rows</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={trimCells}
                onChange={(e) => setTrimCells(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Trim whitespace</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={deduplicateRows}
                onChange={(e) => setDeduplicateRows(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Remove duplicates</span>
            </label>
          </div>
        </div>
      </PanelCard>

      <PanelCard
        title="Table view"
        meta={`Showing ${filteredAndSortedRows.length} of ${parsed.rows.length} rows`}
      >
        {parsed.headers.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Paste CSV data or open a file above to inspect rows.
          </p>
        ) : (
          <div className="max-h-[420px] overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 text-xs font-semibold text-slate-700 shadow-xs dark:bg-slate-800 dark:text-slate-200">
                <tr>
                  {parsed.headers.map((header, idx) => (
                    <th
                      key={`${header}-${idx}`}
                      className="border-b border-slate-200 px-3 py-2.5 whitespace-nowrap dark:border-slate-700"
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(idx)}
                        className="inline-flex items-center gap-1.5 font-semibold hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:text-blue-400"
                      >
                        <span>{header || `Column ${idx + 1}`}</span>
                        {sortCol === idx &&
                          (sortDir === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          ))}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {filteredAndSortedRows.slice(0, 500).map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    {parsed.headers.map((_, cIdx) => {
                      const val = row[cIdx] ?? '';
                      const isNumeric = val !== '' && !Number.isNaN(Number(val.replace(/,/g, '')));
                      return (
                        <td
                          key={cIdx}
                          className={`px-3 py-2 text-slate-700 dark:text-slate-200 ${
                            isNumeric ? 'font-mono text-right tabular-nums' : ''
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {numericSummaries.some(Boolean) && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {numericSummaries.map(
              (sum, i) =>
                sum && (
                  <div
                    key={i}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-900/60"
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {sum.header}
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-slate-600 tabular-nums dark:text-slate-300">
                      <span>Count: {sum.count.toLocaleString()}</span>
                      <span>Sum: {sum.sum.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                      <span>Avg: {sum.avg.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                      <span>
                        Min/Max: {sum.min.toLocaleString(undefined, { maximumFractionDigits: 2 })} /{' '}
                        {sum.max.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                )
            )}
          </div>
        )}
      </PanelCard>

      <ActionRow>
        <CopyButton value={cleanedCsv} label="Copy CSV" />
        <DownloadButton
          disabled={!cleanedCsv}
          label="Download CSV"
          onClick={() => {
            downloadTextFile('cleaned-data.csv', cleanedCsv, 'text/csv;charset=utf-8');
            showToast(t('toast.downloaded'));
          }}
        />
        <SecondaryButton
          onClick={() => {
            setRawText(SAMPLE_CSV);
            setLoadedFileName(null);
            setFilterText('');
            setSortCol(null);
          }}
        >
          {t('action.sample')}
        </SecondaryButton>
        <ClearButton
          onClick={() => {
            setRawText('');
            setLoadedFileName(null);
            setFilterText('');
            setSortCol(null);
          }}
        />
      </ActionRow>
    </div>
  );
}
