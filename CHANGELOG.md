# Changelog

All notable changes to ToolDesk will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-11-30

### Added
- **20 Tools across 6 Categories**
  - Text & Documents: Word Counter, Case Converter, Text Diff
  - Spreadsheets & Data: CSV Viewer & Sorter
  - Calculators: Loan/Mortgage, Percentage, Date Difference, Working Days, Time Zone Converter
  - Business Documents: Invoice Generator
  - Productivity: Pomodoro Timer, To-Do List, Password Generator
  - Developer & Technical: JSON Formatter, Regex Tester, Base64, URL Codec, Hash Generator, UUID Generator, Color Converter

- **Core Features**
  - Global command palette (Ctrl/Cmd+K or /)
  - Favorites & recents with localStorage persistence
  - Dark/light theme with system preference detection
  - Print-to-PDF support for invoices and loan schedules
  - Custom SVG illustrations per category (architectural/atelier aesthetic)
  - Fully responsive design (mobile, tablet, desktop)
  - Keyboard-first navigation with focus management

- **PWA & Offline Support**
  - Service worker with network-first (HTML) + cache-first (assets) strategy
  - Web App Manifest for standalone installation
  - Desktop install prompt + iOS guided instructions
  - Offline indicator banner

- **Accessibility**
  - Semantic HTML5 landmarks
  - ARIA labels on all icon-only buttons
  - Focus-visible outlines
  - Reduced-motion support
  - WCAG 2.1 AA color contrast

- **Developer Experience**
  - TypeScript strict mode
  - ESLint + Prettier
  - Lazy-loaded tool components (code splitting)
  - React Context + useSyncExternalStore for localStorage sync
  - Lightweight i18n system (English included, extensible)

### Technical
- Next.js 15 (App Router) + React 19
- Tailwind CSS 4 with CSS Variables for theming
- Motion (Framer Motion) for animations
- Lucide React for icons
- Standalone output for production deployment
- Turbopack for development

---

## [Unreleased]

### Planned
- Additional language translations
- More tools (Markdown editor, JWT debugger, Cron expression parser, etc.)
- Unit/integration test suite
- CI/CD pipeline
- Performance benchmarks
- Bundle size optimization