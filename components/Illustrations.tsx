import React from 'react';
import type { CategoryId } from '@/lib/tools-registry';

/**
 * Brand mark: An architect's 45° set-square interlocking with a folded sheet.
 * Designed for legibility down to a 20px floor.
 */
export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 4.5H17.5L22.5 9.5V23.5H5V4.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 4.5V9.5H22.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 20L19.5 9V20H8.5Z"
        fill="var(--toolkit-accent)"
      />
    </svg>
  );
}

/**
 * Hero editorial composition:
 * An archival ledger sheet, tilted graduated drafting rule, scribed compass arc,
 * and local cylinder keyhole — speaking document craft, calculation, and local-only privacy.
 */
export function HeroAtelierIllustration({ className = 'w-full max-w-[360px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 240"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle architectural baseline */}
      <line
        x1="24"
        y1="206"
        x2="336"
        y2="206"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1.25"
      />

      {/* Scribed compass meridian arc sweeping behind and through the composition */}
      <path
        d="M86 196C92 108 164 42 252 46C284 47.5 311 59 330 78"
        stroke="var(--toolkit-accent)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* Primary off-axis archival sheet with dog-eared corner */}
      <path
        d="M68 32H184L212 60V194H68V32Z"
        fill="currentColor"
        fillOpacity="0.035"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M184 32V60H212"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Measured typographic & tabular bars inside sheet */}
      <line x1="88" y1="64" x2="146" y2="64" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="88" y1="80" x2="178" y2="80" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="88" y1="94" x2="162" y2="94" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />

      {/* Tactile data blocks on sheet */}
      <rect x="88" y="114" width="24" height="28" rx="2" fill="var(--toolkit-accent)" fillOpacity="0.18" stroke="var(--toolkit-accent)" strokeWidth="1.4" />
      <rect x="120" y="106" width="24" height="36" rx="2" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.4" />
      <rect x="152" y="122" width="24" height="20" rx="2" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.4" />

      {/* Tilted graduated drafting rule slicing across the sheet */}
      <g transform="rotate(-14 190 166)">
        <rect
          x="52"
          y="154"
          width="248"
          height="24"
          rx="3"
          fill="var(--toolkit-surface-bg)"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <line x1="72" y1="154" x2="72" y2="163" stroke="currentColor" strokeWidth="1.3" />
        <line x1="92" y1="154" x2="92" y2="160" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
        <line x1="112" y1="154" x2="112" y2="163" stroke="currentColor" strokeWidth="1.3" />
        <line x1="132" y1="154" x2="132" y2="160" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
        <line x1="152" y1="154" x2="152" y2="163" stroke="currentColor" strokeWidth="1.3" />
        <line x1="172" y1="154" x2="172" y2="160" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
        <line x1="192" y1="154" x2="192" y2="163" stroke="currentColor" strokeWidth="1.3" />
        <line x1="212" y1="154" x2="212" y2="160" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
        <line x1="232" y1="154" x2="232" y2="163" stroke="currentColor" strokeWidth="1.3" />
        <line x1="252" y1="154" x2="252" y2="160" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
        <line x1="272" y1="154" x2="272" y2="163" stroke="currentColor" strokeWidth="1.3" />
      </g>

      {/* Drafting dividers / precision compass counter-balancing right */}
      <path
        d="M258 58L226 196"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M258 58L294 196"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <line
        x1="238"
        y1="142"
        x2="282"
        y2="142"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle
        cx="258"
        cy="54"
        r="7"
        fill="var(--toolkit-accent)"
      />
      <line x1="258" y1="38" x2="258" y2="47" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />

      {/* Solid local-vault seal / keyhole disc anchored at compass base */}
      <circle
        cx="296"
        cy="176"
        r="22"
        fill="var(--toolkit-surface-bg)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="296" cy="172" r="4" fill="var(--toolkit-accent)" />
      <path d="M294 175L292.5 184H299.5L298 175H294Z" fill="var(--toolkit-accent)" />
    </svg>
  );
}

/**
 * Six bespoke architectural illustrations — one per tool category.
 * Unified stroke weight (1.5px), negative-space interlocks, and single terracotta accent.
 */
export function CategoryIllustration({
  categoryId,
  className = 'h-12 w-20',
}: {
  categoryId: CategoryId;
  className?: string;
}) {
  switch (categoryId) {
    case 'text-documents':
      // Manuscript galley pages & angled fountain nib
      return (
        <svg viewBox="0 0 88 56" fill="none" aria-hidden="true" className={className}>
          <rect
            x="14"
            y="8"
            width="36"
            height="42"
            rx="2"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line x1="21" y1="18" x2="41" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="21" y1="25" x2="37" y2="25" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="21" y1="32" x2="34" y2="32" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          {/* Fountain nib interlocking right */}
          <path
            d="M62 10L73 28L66 46H58L51 28L62 10Z"
            fill="var(--toolkit-accent)"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="62" y1="10" x2="62" y2="27" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="62" cy="29" r="2.2" fill="var(--toolkit-accent)" />
        </svg>
      );

    case 'spreadsheets-data':
      // Ruled tabular matrix stepping into ascending calibrated columns
      return (
        <svg viewBox="0 0 88 56" fill="none" aria-hidden="true" className={className}>
          <rect
            x="10"
            y="10"
            width="40"
            height="36"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line x1="10" y1="19" x2="50" y2="19" stroke="currentColor" strokeWidth="1.4" />
          <line x1="24" y1="10" x2="24" y2="46" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.3" />
          <line x1="37" y1="10" x2="37" y2="46" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.3" />
          {/* Rising sorted data bars interlocking right edge */}
          <rect x="46" y="30" width="8" height="16" rx="1" fill="var(--toolkit-surface-bg)" stroke="currentColor" strokeWidth="1.5" />
          <rect x="58" y="21" width="8" height="25" rx="1" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="70" y="12" width="8" height="34" rx="1" fill="var(--toolkit-accent)" />
        </svg>
      );

    case 'calculators':
      // Abacus wires with asymmetric beads & meridian arc
      return (
        <svg viewBox="0 0 88 56" fill="none" aria-hidden="true" className={className}>
          <path
            d="M54 8C68 12 77 24 77 39C77 42.5 76.3 45.8 75 48.8"
            stroke="var(--toolkit-accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line x1="12" y1="17" x2="66" y2="17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="12" y1="29" x2="66" y2="29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="12" y1="41" x2="66" y2="41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="25" cy="17" r="4.5" fill="var(--toolkit-surface-bg)" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="37" cy="17" r="4.5" fill="var(--toolkit-accent)" />
          <circle cx="51" cy="29" r="4.5" fill="var(--toolkit-surface-bg)" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="29" cy="41" r="4.5" fill="currentColor" />
        </svg>
      );

    case 'business-documents':
      // Folded invoice statement & embossed seal
      return (
        <svg viewBox="0 0 88 56" fill="none" aria-hidden="true" className={className}>
          <path
            d="M18 7H50L60 17V49H18V7Z"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M50 7V17H60" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="25" y1="23" x2="47" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25" y1="30" x2="43" y2="30" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25" y1="38" x2="39" y2="38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          {/* Overlapping circular approval seal */}
          <circle
            cx="61"
            cy="39"
            r="10"
            fill="var(--toolkit-accent)"
          />
          <path
            d="M57.5 39.2L60 41.7L65 36.5"
            stroke="#FAF9F5"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'productivity':
      // Sculptural metronome with mid-swing pendulum weight
      return (
        <svg viewBox="0 0 88 56" fill="none" aria-hidden="true" className={className}>
          <path
            d="M33 9H47L57 48H23L33 9Z"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line x1="26" y1="40" x2="54" y2="40" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.4" />
          {/* Swinging pendulum rod & counterweight */}
          <line x1="40" y1="44" x2="61" y2="13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="54" cy="23" r="4.5" fill="var(--toolkit-accent)" />
        </svg>
      );

    case 'developer-technical':
      // Sculpted curly brace refracting input into three clean vectors
      return (
        <svg viewBox="0 0 88 56" fill="none" aria-hidden="true" className={className}>
          <line x1="12" y1="28" x2="26" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M38 10C33 10 31 12.5 31 17V23C31 26 28.5 28 25 28C28.5 28 31 30 31 33V39C31 43.5 33 46 38 46"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="46" y1="18" x2="74" y2="18" stroke="var(--toolkit-accent)" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="46" y1="28" x2="70" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="46" y1="38" x2="64" y2="38" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="74" cy="18" r="2.5" fill="var(--toolkit-accent)" />
        </svg>
      );
  }
}

/**
 * Privacy page illustration: Browser window sealed as a physical combination vault.
 */
export function PrivacyVaultIllustration({ className = 'w-52' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 136" fill="none" aria-hidden="true" className={className}>
      <rect
        x="20"
        y="14"
        width="180"
        height="108"
        rx="8"
        fill="currentColor"
        fillOpacity="0.035"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <line x1="20" y1="34" x2="200" y2="34" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="33" cy="24" r="2.2" fill="currentColor" fillOpacity="0.5" />
      <circle cx="42" cy="24" r="2.2" fill="currentColor" fillOpacity="0.5" />
      <circle cx="51" cy="24" r="2.2" fill="var(--toolkit-accent)" />

      {/* Combination vault dial inside browser frame */}
      <circle
        cx="110"
        cy="78"
        r="28"
        fill="var(--toolkit-surface-bg)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle
        cx="110"
        cy="78"
        r="19"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      <circle cx="110" cy="78" r="6" fill="var(--toolkit-accent)" />
      <line x1="110" y1="50" x2="110" y2="57" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="138" y1="78" x2="148" y2="78" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Empty search state illustration: Drafting loupe resting over an unruled card.
 */
export function EmptySearchIllustration({ className = 'h-20 w-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 84" fill="none" aria-hidden="true" className={className}>
      <rect
        x="22"
        y="14"
        width="56"
        height="56"
        rx="4"
        fill="currentColor"
        fillOpacity="0.04"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="72"
        cy="42"
        r="18"
        fill="var(--toolkit-surface-bg)"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="72" cy="42" r="5" fill="var(--toolkit-accent)" fillOpacity="0.25" />
      <line x1="85" y1="55" x2="102" y2="72" stroke="var(--toolkit-accent)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 404 illustration: Open caliper across an unmapped coordinate gap.
 */
export function NotFoundIllustration({ className = 'h-20 w-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 84" fill="none" aria-hidden="true" className={className}>
      <line x1="16" y1="42" x2="46" y2="42" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="82" y1="42" x2="112" y2="42" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M46 26V58" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M82 26V58" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="64" cy="42" r="5" fill="var(--toolkit-accent)" />
    </svg>
  );
}
