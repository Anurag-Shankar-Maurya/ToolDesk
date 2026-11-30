# Contributing to ToolDesk

Thank you for your interest in contributing! ToolDesk is a privacy-first, local-only toolkit, and we welcome contributions that align with this philosophy.

## 🎯 Ways to Contribute

- **Add a new tool** — Propose via issue first, then implement
- **Improve existing tools** — Bug fixes, UX enhancements, edge cases
- **Add translations** — New language files in `locales/`
- **Improve accessibility** — ARIA, keyboard nav, contrast, reduced motion
- **Enhance mobile experience** — Touch interactions, responsive layouts
- **Documentation** — README, code comments, tool help text
- **Performance** — Bundle size, lazy loading, caching strategies

## 🛠️ Development Setup

```bash
# Fork and clone
git clone https://github.com/Anurag-Shankar-Maurya/ToolDesk.git
cd ToolDesk

# Install dependencies
npm install

# Start dev server
npm run dev
```

## 📝 Code Style

- **TypeScript strict mode** — No `any`, explicit return types for exported functions
- **ESLint** — Run `npm run lint` before committing
- **Prettier** — Format on save (configured via editor)
- **Conventional Commits** — `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`

## 🧩 Adding a New Tool

### 1. Propose First
Open an issue with:
- Tool name & category
- Use case & target audience
- Key features & UI sketch (optional)

### 2. Implementation Checklist

- [ ] **Register in `lib/tools-registry.ts`**
  ```typescript
  {
    id: 'my-tool',
    slug: '/dev/my-tool',           // or /text/, /calc/, /business/, /productivity/
    categoryId: 'developer-technical',
    titleKey: 'tool.my-tool.title',
    descriptionKey: 'tool.my-tool.desc',
    keywords: ['search', 'keywords'],
    helpItems: ['Help text 1', 'Help text 2'],
    supportsPrint?: true,           // if print-to-PDF needed
  }
  ```

- [ ] **Create component** at `components/tools/MyToolTool.tsx`
  - Use `'use client'` directive
  - Lazy-loaded via `ToolRenderer.tsx` (no SSR)
  - Follow existing patterns for state, toasts, accessibility

- [ ] **Add translations** in `locales/en.ts`
  ```typescript
  'tool.my-tool.title': 'My Tool',
  'tool.my-tool.desc': 'Clear, concise description.',
  ```

- [ ] **Register in `components/ToolRenderer.tsx`**
  ```typescript
  'my-tool': dynamic(() => import('@/components/tools/MyToolTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  ```

- [ ] **Add icon** to `TOOL_ICONS` in `components/HomeView.tsx` (Lucide React)

- [ ] **Test thoroughly**
  - Desktop + mobile layouts
  - Dark/light themes
  - Keyboard navigation
  - Offline (disable network in DevTools)
  - Print layout (if `supportsPrint`)

### 3. Tool Design Guidelines

| Principle | Guidance |
|-----------|----------|
| **Local-only** | No fetch/XHR to external APIs for core functionality |
| **Privacy** | No analytics, no tracking, no user identification |
| **Performance** | Lazy-load heavy libs (e.g., PDF generation) only when needed |
| **Accessibility** | Semantic HTML, ARIA labels, focus management, color contrast |
| **Responsive** | Mobile-first, works at 320px width |
| **Error handling** | Graceful degradation, user-friendly toasts |
| **Persistence** | Use `localStorage` via `lib/storage.ts` utilities |

## 🌐 Adding a Translation

1. Copy `locales/en.ts` to `locales/<lang>.ts` (e.g., `es.ts`, `fr.ts`)
2. Translate all string values (keep keys identical)
3. Update `lib/i18n.ts` to detect/load the new locale
4. Add language to the site config if adding a switcher UI

## 🧪 Testing

```bash
# Lint
npm run lint

# Type check
npx tsc --noEmit

# Build verification
npm run build
```

## 📦 Pull Request Process

1. **Branch** from `main` with descriptive name: `feat/invoice-generator`, `fix/csv-viewer-sort`
2. **Commit** with conventional messages
3. **PR Template** — Fill out all sections
4. **Review** — Address feedback, keep PR focused
5. **Merge** — Squash and merge after approval

### PR Title Format
```
feat: add invoice generator tool
fix: csv viewer sort regression on mobile
docs: update README with PWA install instructions
```

## 🏷️ Release Process

Maintainers handle releases:
1. Update version in `package.json`
2. Generate changelog
3. Tag release
4. Deploy (Vercel/Netlify/standalone)

## 🤝 Code of Conduct

Be respectful, inclusive, and constructive. This project follows the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/).

## 📞 Questions?

Open a [Discussion](https://github.com/Anurag-Shankar-Maurya/ToolDesk/discussions) or [Issue](https://github.com/Anurag-Shankar-Maurya/ToolDesk/issues).

---

**Thank you for making ToolDesk better!** 🛠️