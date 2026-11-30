# ToolDesk

> **Quiet instruments for everyday work.**

[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/Anurag-Shankar-Maurya/ToolDesk/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4)](https://tailwindcss.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-5A0FC8)](https://web.dev/progressive-web-apps/)
[![Offline First](https://img.shields.io/badge/Offline-First-FF6B35)](https://web.dev/offline-cookbook/)

**ToolDesk** is a collection of 20 office, business, and developer utilities that run **entirely in your browser**. No sign-up, no server uploads, no tracking—just fast, private tools that work offline and install like a native app.

---

## ✨ Philosophy

| Principle | What it means |
|-----------|---------------|
| **Local-first** | All computation happens on your device via standard Web APIs (Web Crypto, localStorage, Service Workers) |
| **Privacy by design** | Zero analytics, zero trackers, zero third-party requests. Your data never leaves your browser |
| **Offline-capable** | Service worker caches the app shell—tools work without network after first visit |
| **Installable PWA** | Add to home screen on mobile/desktop for native-like experience |
| **Accessible** | Keyboard shortcuts, ARIA labels, focus management, reduced-motion support |

---

## 🛠️ Tools Catalog (20 Tools · 6 Categories)

### 📝 Text & Documents
| Tool | Description |
|------|-------------|
| **Word & Character Counter** | Live word, character, line, sentence, paragraph counts + reading time |
| **Case Converter** | Upper, lower, title, sentence, camelCase, snake_case, kebab-case simultaneously |
| **Text Compare (Diff)** | Side-by-side line-by-line diff with whitespace/case ignore options |

### 📊 Spreadsheets & Data
| Tool | Description |
|------|-------------|
| **CSV Viewer & Sorter** | Drag-drop CSV/TSV, sort columns, filter rows, clean data, export |

### 🧮 Calculators
| Tool | Description |
|------|-------------|
| **Loan & Mortgage Calculator** | Monthly payment, total interest, printable amortization schedule (CSV/PDF) |
| **Percentage, Discount & Markup** | 5 modes: % of, % change, discount, markup, margin—with formulas shown |
| **Date Difference Calculator** | Days/weeks/months between dates, or add/subtract days from a date |
| **Working-Days Calculator** | Business days between dates with custom weekends & holiday list (persisted) |
| **Time Zone Converter** | Convert across zones with 24h business-hours overlap grid & DST status |

### 📄 Business Documents
| Tool | Description |
|------|-------------|
| **Invoice Generator** | Itemized invoices with auto-totals, tax, discount, local draft saving, print-to-PDF |

### ⚡ Productivity
| Tool | Description |
|------|-------------|
| **Pomodoro Timer** | Configurable focus/break intervals, task labels, tab title countdown |
| **To-Do List** | Tasks with due dates, priorities, overdue highlighting, CSV export |
| **Password Generator** | Cryptographically random (crypto.getRandomValues), entropy display, no modulo bias |

### 👨‍💻 Developer & Technical
| Tool | Description |
|------|-------------|
| **JSON Formatter & Validator** | Validate, pretty-print (2/4 spaces/tabs), sort keys, minify, line errors |
| **Regex Tester** | Live match highlighting, capture groups, JS flags (g, i, m, s, u) |
| **Base64 Encode & Decode** | UTF-8 ↔ Base64, URL-safe mode for JWTs/filenames |
| **URL Encode & Decode** | Component vs full URI mode, auto query-string parsing |
| **Hash Generator** | SHA-1, SHA-256, SHA-384, SHA-512 via Web Crypto for text/files + checksum verify |
| **UUID & Random String Generator** | RFC 4122 v4 UUIDs (batches of 100) or custom-alphabet tokens |
| **Color Converter** | HEX/RGB/HSL sync, WCAG 2.1 contrast ratios with pass/fail badges |

---

## 🎯 Key Features

- **Global Command Palette** — Press `Ctrl/Cmd+K` or `/` anywhere to search tools instantly
- **Favorites & Recents** — Star tools for quick access; recent tools auto-tracked (persisted in localStorage)
- **Dark/Light Theme** — System preference detection + manual toggle, persisted
- **Print-to-PDF** — Clean print layouts for invoices, loan schedules, amortization tables
- **Custom Illustrations** — Unique architectural/atelier SVG artwork per category
- **Responsive Design** — Works beautifully on mobile, tablet, and desktop
- **Keyboard-First** — Full keyboard navigation, focus traps in modals, escape to close

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 15 (App Router) |
| **UI** | React 19 + TypeScript (strict) |
| **Styling** | Tailwind CSS 4 + CSS Variables for theming |
| **Animation** | Motion (Framer Motion) |
| **Icons** | Lucide React |
| **PWA** | Custom Service Worker + Web App Manifest |
| **State** | React Context + `useSyncExternalStore` for localStorage sync |
| **i18n** | Lightweight custom solution (English included, extensible) |
| **Build** | Turbopack (dev), standalone output (prod) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- npm / pnpm / yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Anurag-Shankar-Maurya/ToolDesk.git
cd ToolDesk

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Other Commands

```bash
npm run lint      # Run ESLint
npm run clean     # Clean Next.js cache
```

---

## 📁 Project Structure

```
ToolDesk/
├── app/                          # Next.js App Router
│   ├── [section]/[tool]/         # Dynamic tool routes (e.g., /text/word-counter)
│   ├── privacy/                  # Privacy policy page
│   ├── globals.css               # Global styles + CSS variables
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Home page
│   └── manifest.ts               # PWA manifest
├── components/
│   ├── tools/                    # 20 tool components (lazy-loaded)
│   │   ├── Base64Tool.tsx
│   │   ├── CaseConverterTool.tsx
│   │   ├── ColorConverterTool.tsx
│   │   ├── CsvViewerTool.tsx
│   │   ├── DateDiffCalculatorTool.tsx
│   │   ├── HashGeneratorTool.tsx
│   │   ├── InvoiceGeneratorTool.tsx
│   │   ├── JsonFormatterTool.tsx
│   │   ├── LoanCalculatorTool.tsx
│   │   ├── PasswordGeneratorTool.tsx
│   │   ├── PercentageCalculatorTool.tsx
│   │   ├── PomodoroTimerTool.tsx
│   │   ├── RegexTesterTool.tsx
│   │   ├── TextDiffTool.tsx
│   │   ├── TimeZoneConverterTool.tsx
│   │   ├── TodoListTool.tsx
│   │   ├── UrlCodecTool.tsx
│   │   ├── UuidGeneratorTool.tsx
│   │   ├── WordCounterTool.tsx
│   │   └── WorkingDaysCalculatorTool.tsx
│   ├── AppShell.tsx              # Layout: header, sidebar, search modal, theme toggle
│   ├── HomeView.tsx              # Home page: hero, search, categorized tool grid
│   ├── ToolkitContext.tsx        # Global state: theme, favorites, recents, toasts
│   ├── ToolRenderer.tsx          # Dynamic tool loader (code-split)
│   ├── Illustrations.tsx         # Custom SVG illustrations (hero + 6 categories)
│   ├── PrivacyView.tsx           # Privacy page content
│   ├── PWAInstallButton.tsx      # Install prompt (desktop + iOS guide)
│   ├── OfflineIndicator.tsx      # Offline banner
│   ├── ToolUI.tsx                # Shared UI: PanelCard, buttons, inputs
│   └── ServiceWorkerRegistrar.tsx
├── config/
│   └── site.ts                   # Site metadata, colors, version label
├── hooks/
│   ├── use-mobile.ts             # Mobile breakpoint hook
│   ├── useOnlineStatus.ts        # Online/offline detection
│   └── usePWAInstall.ts          # PWA install prompt logic
├── lib/
│   ├── i18n.ts                   # Translation system
│   ├── storage.ts                # localStorage utilities (type-safe)
│   ├── tools-registry.ts         # Tool metadata, categories, search helpers
│   └── utils.ts                  # Shared utilities
├── locales/
│   └── en.ts                     # English translations (all UI strings)
├── public/
│   ├── sw.js                     # Service worker (cache-first + network-first)
│   ├── icon.svg                  # App icon
│   ├── pwa-*.png                 # PWA icons (192, 512, maskable)
│   └── apple-touch-icon.png
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── metadata.json                 # App metadata for platforms
```

---

## 🧩 Adding a New Tool

1. **Register the tool** in `lib/tools-registry.ts`:
   ```typescript
   export const TOOLS: ToolMeta[] = [
     // ...existing tools
     {
       id: 'my-tool',
       slug: '/dev/my-tool',
       categoryId: 'developer-technical',
       titleKey: 'tool.my-tool.title',
       descriptionKey: 'tool.my-tool.desc',
       keywords: ['keyword1', 'keyword2'],
       helpItems: ['Help text 1', 'Help text 2'],
     },
   ];
   ```

2. **Create the component** at `components/tools/MyToolTool.tsx` (lazy-loaded, client-side only)

3. **Add translations** in `locales/en.ts`:
   ```typescript
   'tool.my-tool.title': 'My Tool',
   'tool.my-tool.desc': 'Description of what it does.',
   ```

4. **Register in ToolRenderer** (`components/ToolRenderer.tsx`):
   ```typescript
   'my-tool': dynamic(() => import('@/components/tools/MyToolTool'), {
     loading: LoadingFallback,
     ssr: false,
   }),
   ```

5. **Add icon** to `TOOL_ICONS` in `components/HomeView.tsx` (Lucide React icon)

---

## 🌐 Internationalization (i18n)

All user-facing strings live in `locales/en.ts` as a typed dictionary. To add a language:

1. Create `locales/<lang>.ts` mirroring the English structure
2. Update `lib/i18n.ts` to load the appropriate locale
3. Add language switcher UI (future enhancement)

---

## 📦 PWA & Offline Support

- **Service Worker** (`public/sw.js`): Network-first for HTML, cache-first for static assets
- **Manifest** (`app/manifest.ts`): Standalone display, theme colors, icons
- **Install Prompt**: Desktop browsers show native prompt; iOS shows guided instructions
- **Offline Banner**: Non-intrusive indicator when network unavailable

---

## ♿ Accessibility

- Semantic HTML5 landmarks (`<header>`, `<main>`, `<nav>`, `<aside>`, `<footer>`)
- ARIA labels on all icon-only buttons
- Focus-visible outlines on all interactive elements
- Keyboard shortcuts: `/` or `Ctrl/Cmd+K` (search), `Esc` (close modals/drawers)
- Reduced-motion respected via `prefers-reduced-motion`
- Color contrast meets WCAG 2.1 AA (verified in Color Converter tool itself)

---

## 🤝 Contributing

Contributions welcome! Please read our [Contributing Guide](CONTRIBUTING.md) (coming soon) for:

- Code style (ESLint + TypeScript strict)
- Tool addition checklist
- PR template
- Commit message conventions

### Quick Contribution Ideas
- 🌍 Add a new language translation
- 🛠️ Propose a new tool (open an issue first)
- 🐛 Fix a bug or improve a tool's UX
- 📱 Improve mobile layouts
- ♿ Enhance accessibility

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- **Web APIs**: Web Crypto, localStorage, Service Workers, Intl API
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animation**: [Motion](https://motion.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Framework**: [Next.js](https://nextjs.org/) & [React](https://react.dev/)
- **Illustrations**: Custom SVG atelier series (architectural drafting aesthetic)

---

## 📞 Feedback & Support

- **Issues**: [GitHub Issues](https://github.com/Anurag-Shankar-Maurya/ToolDesk/issues)
- **Email**: feedback@example.com (configured in `config/site.ts`)

---

<div align="center">
  <sub>Built with care for people who value privacy, speed, and craftsmanship.</sub>
</div>