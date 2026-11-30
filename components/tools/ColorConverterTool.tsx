'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import {
  ActionRow,
  CopyButton,
  PanelCard,
  SplitPanels,
  StatusBanner,
  inputClass,
} from '@/components/ToolUI';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hexToRgb(hex: string): RGB | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned[0] + cleaned[0], 16),
      g: parseInt(cleaned[1] + cleaned[1], 16),
      b: parseInt(cleaned[2] + cleaned[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
    };
  }
  return null;
}

function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

function relativeLuminance({ r, g, b }: RGB): number {
  const conv = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
}

function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

function WcagBadge({ ratio }: { ratio: number }) {
  if (ratio >= 7) {
    return (
      <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>Pass AAA (Normal & Large)</span>
      </div>
    );
  }
  if (ratio >= 4.5) {
    return (
      <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>Pass AA (Normal text)</span>
      </div>
    );
  }
  if (ratio >= 3) {
    return (
      <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        <span>Pass AA Large / Fail Normal</span>
      </div>
    );
  }
  return (
    <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-900 dark:bg-red-950/60 dark:text-red-300">
      <XCircle className="h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
      <span>Fail WCAG AA</span>
    </div>
  );
}

export default function ColorConverterTool() {
  const [rgb, setRgb] = useState<RGB>({ r: 37, g: 99, b: 235 });
  const [hexInput, setHexInput] = useState('#2563EB');
  const [rgbInput, setRgbInput] = useState('rgb(37, 99, 235)');
  const [hslInput, setHslInput] = useState('hsl(221, 83%, 53%)');
  const [customBgHex, setCustomBgHex] = useState('#F8FAFC');
  const [parseError, setParseError] = useState<string | null>(null);

  const syncFromRgb = (nextRgb: RGB) => {
    setParseError(null);
    setRgb(nextRgb);
    setHexInput(rgbToHex(nextRgb));
    setRgbInput(`rgb(${nextRgb.r}, ${nextRgb.g}, ${nextRgb.b})`);
    const hsl = rgbToHsl(nextRgb);
    setHslInput(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const parsed = hexToRgb(val);
    if (parsed) {
      setParseError(null);
      setRgb(parsed);
      setRgbInput(`rgb(${parsed.r}, ${parsed.g}, ${parsed.b})`);
      const hsl = rgbToHsl(parsed);
      setHslInput(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
    } else {
      setParseError('Enter a valid 3- or 6-digit HEX color (e.g. #2563EB).');
    }
  };

  const handleRgbChange = (val: string) => {
    setRgbInput(val);
    const m = val.match(/(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
    if (m) {
      const next = {
        r: clamp(Number(m[1]), 0, 255),
        g: clamp(Number(m[2]), 0, 255),
        b: clamp(Number(m[3]), 0, 255),
      };
      setParseError(null);
      setRgb(next);
      setHexInput(rgbToHex(next));
      const hsl = rgbToHsl(next);
      setHslInput(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`);
    } else {
      setParseError('Enter RGB values as rgb(r, g, b) or r, g, b.');
    }
  };

  const handleHslChange = (val: string) => {
    setHslInput(val);
    const m = val.match(/(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?/);
    if (m) {
      const nextRgb = hslToRgb({
        h: Number(m[1]),
        s: clamp(Number(m[2]), 0, 100),
        l: clamp(Number(m[3]), 0, 100),
      });
      setParseError(null);
      setRgb(nextRgb);
      setHexInput(rgbToHex(nextRgb));
      setRgbInput(`rgb(${nextRgb.r}, ${nextRgb.g}, ${nextRgb.b})`);
    } else {
      setParseError('Enter HSL values as hsl(h, s%, l%).');
    }
  };

  const validHex = rgbToHex(rgb);
  const contrastWhite = contrastRatio(rgb, { r: 255, g: 255, b: 255 });
  const contrastDark = contrastRatio(rgb, { r: 15, g: 23, b: 42 });
  const customBgRgb = hexToRgb(customBgHex) ?? { r: 248, g: 250, b: 252 };
  const contrastCustom = contrastRatio(rgb, customBgRgb);

  const copyAll = `${validHex}\n${rgbInput}\n${hslInput}`;

  return (
    <div className="space-y-4">
      {parseError && <StatusBanner tone="warning" message={parseError} />}

      <SplitPanels>
        <PanelCard title="Color values">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <label
                htmlFor="color-picker"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Pick color
              </label>
              <input
                id="color-picker"
                type="color"
                value={validHex}
                onChange={(e) => syncFromRgb(hexToRgb(e.target.value) ?? rgb)}
                className="h-10 w-16 cursor-pointer rounded border border-slate-300 bg-transparent p-0.5 dark:border-slate-700"
              />
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {validHex}
              </span>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="color-hex"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  HEX
                </label>
                <CopyButton value={validHex} compact label="Copy HEX" />
              </div>
              <input
                id="color-hex"
                type="text"
                value={hexInput}
                onChange={(e) => handleHexChange(e.target.value)}
                className={`${inputClass} font-mono`}
                spellCheck={false}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="color-rgb"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  RGB
                </label>
                <CopyButton value={rgbInput} compact label="Copy RGB" />
              </div>
              <input
                id="color-rgb"
                type="text"
                value={rgbInput}
                onChange={(e) => handleRgbChange(e.target.value)}
                className={`${inputClass} font-mono`}
                spellCheck={false}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="color-hsl"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  HSL
                </label>
                <CopyButton value={hslInput} compact label="Copy HSL" />
              </div>
              <input
                id="color-hsl"
                type="text"
                value={hslInput}
                onChange={(e) => handleHslChange(e.target.value)}
                className={`${inputClass} font-mono`}
                spellCheck={false}
              />
            </div>
          </div>
        </PanelCard>

        <PanelCard title="Preview & WCAG contrast">
          <div className="space-y-4">
            <div
              className="flex h-36 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"
              style={{ backgroundColor: validHex }}
            >
              <div className="flex gap-3 text-xs font-semibold">
                <span className="rounded bg-white/95 px-2.5 py-1 text-slate-900">
                  Dark label
                </span>
                <span className="rounded bg-slate-900/95 px-2.5 py-1 text-white">
                  Light label
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Contrast vs. White (#FFFFFF)
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {contrastWhite.toFixed(2)}:1
                </div>
                <WcagBadge ratio={contrastWhite} />
              </div>

              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Contrast vs. Slate (#0F172A)
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {contrastDark.toFixed(2)}:1
                </div>
                <WcagBadge ratio={contrastDark} />
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="custom-bg-picker"
                  className="text-xs text-slate-500 dark:text-slate-400"
                >
                  Contrast vs. Custom background ({rgbToHex(customBgRgb)})
                </label>
                <input
                  id="custom-bg-picker"
                  type="color"
                  value={rgbToHex(customBgRgb)}
                  onChange={(e) => setCustomBgHex(e.target.value.toUpperCase())}
                  className="h-7 w-12 cursor-pointer rounded border border-slate-300 bg-transparent p-0.5 dark:border-slate-700"
                />
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {contrastCustom.toFixed(2)}:1
                </span>
                <span
                  className="rounded border border-slate-200 px-2.5 py-1 text-xs font-semibold dark:border-slate-700"
                  style={{
                    backgroundColor: rgbToHex(customBgRgb),
                    color: validHex,
                  }}
                >
                  Sample Aa
                </span>
              </div>
              <WcagBadge ratio={contrastCustom} />
            </div>
          </div>
        </PanelCard>
      </SplitPanels>

      <ActionRow>
        <CopyButton value={copyAll} label="Copy all formats" />
      </ActionRow>
    </div>
  );
}
