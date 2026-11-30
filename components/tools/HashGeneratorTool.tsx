'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Upload, XCircle } from 'lucide-react';
import {
  ActionRow,
  ClearButton,
  CopyButton,
  PanelCard,
  SecondaryButton,
  SplitPanels,
  StatusBanner,
  inputClass,
  monoTextareaClass,
} from '@/components/ToolUI';

type Algo = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';
const ALGOS: Algo[] = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

function bufferToHex(buf: ArrayBuffer, uppercase: boolean): string {
  const bytes = new Uint8Array(buf);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return uppercase ? hex.toUpperCase() : hex;
}

export default function HashGeneratorTool() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('hello world');
  const [fileBytes, setFileBytes] = useState<{ name: string; buffer: ArrayBuffer } | null>(null);
  const [uppercase, setUppercase] = useState(false);
  const [compareHash, setCompareHash] = useState('');
  const [hashes, setHashes] = useState<Record<Algo, string>>({
    'SHA-1': '',
    'SHA-256': '',
    'SHA-384': '',
    'SHA-512': '',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function compute() {
      if (typeof crypto === 'undefined' || !crypto.subtle) {
        setError('Web Crypto API is unavailable in this browser context.');
        return;
      }
      setError(null);
      const data = fileBytes
        ? fileBytes.buffer
        : new TextEncoder().encode(text).buffer;

      try {
        const entries = await Promise.all(
          ALGOS.map(async (algo) => {
            const digest = await crypto.subtle.digest(algo, data);
            return [algo, bufferToHex(digest, uppercase)] as const;
          })
        );
        if (!cancelled) {
          setHashes(Object.fromEntries(entries) as Record<Algo, string>);
        }
      } catch {
        if (!cancelled) setError('Could not compute cryptographic digests.');
      }
    }
    compute();
    return () => {
      cancelled = true;
    };
  }, [text, fileBytes, uppercase]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setError('File exceeds 50 MB limit for in-browser hashing.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        setFileBytes({ name: file.name, buffer: reader.result });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const allHashesText = ALGOS.map((a) => `${a}: ${hashes[a]}`).join('\n');

  const compareResult = useMemo(() => {
    const expected = compareHash.trim().toLowerCase();
    if (!expected) return null;
    const matchedAlgo = ALGOS.find(
      (algo) => hashes[algo] && hashes[algo].toLowerCase() === expected
    );
    return {
      matched: Boolean(matchedAlgo),
      algo: matchedAlgo ?? null,
    };
  }, [compareHash, hashes]);

  return (
    <div className="space-y-4">
      {error && <StatusBanner tone="error" message={error} />}

      <SplitPanels>
        <PanelCard
          title="Input source"
          meta={fileBytes ? `File: ${fileBytes.name}` : `${text.length} chars`}
          headerRight={
            <>
              <input
                ref={fileRef}
                type="file"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="hidden"
              />
              <SecondaryButton onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Hash file</span>
              </SecondaryButton>
            </>
          }
        >
          {fileBytes ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="text-sm text-slate-800 dark:text-slate-200">
                Hashing local file: <strong>{fileBytes.name}</strong> (
                {(fileBytes.buffer.byteLength / 1024).toFixed(1)} KB)
              </div>
              <SecondaryButton onClick={() => setFileBytes(null)}>
                Switch back to text input
              </SecondaryButton>
            </div>
          ) : (
            <>
              <label htmlFor="hash-input" className="sr-only">
                Text to hash
              </label>
              <textarea
                id="hash-input"
                rows={10}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to hash, or choose a local file..."
                className={`${monoTextareaClass} min-h-[220px] resize-y`}
                spellCheck={false}
              />
            </>
          )}

          <div className="mt-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Uppercase hex output</span>
            </label>
          </div>

          <div className="mt-4 border-t border-slate-200 pt-3.5 dark:border-slate-700">
            <label
              htmlFor="hash-compare"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Compare with expected hash
            </label>
            <input
              id="hash-compare"
              type="text"
              value={compareHash}
              onChange={(e) => setCompareHash(e.target.value)}
              placeholder="Paste expected SHA-1, SHA-256, SHA-384, or SHA-512 digest..."
              className={`${inputClass} font-mono text-xs`}
              spellCheck={false}
            />
            {compareResult && (
              <div
                role="status"
                className={`mt-2 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                  compareResult.matched
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200'
                }`}
              >
                {compareResult.matched ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>Matches {compareResult.algo} checksum</span>
                  </>
                ) : (
                  <>
                    <XCircle
                      className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                      aria-hidden="true"
                    />
                    <span>Does not match any computed SHA digest</span>
                  </>
                )}
              </div>
            )}
          </div>
        </PanelCard>

        <PanelCard title="Cryptographic digests">
          <div className="space-y-3">
            {ALGOS.map((algo) => {
              const isMatch = compareResult?.algo === algo;
              return (
                <div
                  key={algo}
                  className={`rounded-lg border p-3 transition-colors ${
                    isMatch
                      ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/40'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {algo}
                      </span>
                      {isMatch && (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Match
                        </span>
                      )}
                    </div>
                    <CopyButton value={hashes[algo]} compact label={`Copy ${algo}`} />
                  </div>
                  <div className="font-mono text-xs break-all text-slate-900 dark:text-slate-100">
                    {hashes[algo] || '—'}
                  </div>
                </div>
              );
            })}
          </div>
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={allHashesText} label="Copy all digests" />
        <ClearButton
          onClick={() => {
            setFileBytes(null);
            setText('');
            setCompareHash('');
          }}
        />
      </ActionRow>
    </div>
  );
}
