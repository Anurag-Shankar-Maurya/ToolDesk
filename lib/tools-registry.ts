import type { TranslationKey } from '@/locales/en';

export type CategoryId =
  | 'text-documents'
  | 'spreadsheets-data'
  | 'calculators'
  | 'business-documents'
  | 'productivity'
  | 'developer-technical';

export type AudienceGroup = 'office' | 'productivity' | 'developer';

export interface CategoryMeta {
  id: CategoryId;
  audience: AudienceGroup;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
}

export interface ToolMeta {
  id: string;
  slug: `/${string}/${string}`;
  categoryId: CategoryId;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  keywords: string[];
  helpItems: string[];
  supportsPrint?: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'text-documents',
    audience: 'office',
    titleKey: 'category.text-documents',
    descriptionKey: 'category.text-documents.desc',
  },
  {
    id: 'spreadsheets-data',
    audience: 'office',
    titleKey: 'category.spreadsheets-data',
    descriptionKey: 'category.spreadsheets-data.desc',
  },
  {
    id: 'calculators',
    audience: 'office',
    titleKey: 'category.calculators',
    descriptionKey: 'category.calculators.desc',
  },
  {
    id: 'business-documents',
    audience: 'office',
    titleKey: 'category.business-documents',
    descriptionKey: 'category.business-documents.desc',
  },
  {
    id: 'productivity',
    audience: 'productivity',
    titleKey: 'category.productivity',
    descriptionKey: 'category.productivity.desc',
  },
  {
    id: 'developer-technical',
    audience: 'developer',
    titleKey: 'category.developer-technical',
    descriptionKey: 'category.developer-technical.desc',
  },
];

export const TOOLS: ToolMeta[] = [
  // 1. Text & Documents (Office)
  {
    id: 'word-counter',
    slug: '/text/word-counter',
    categoryId: 'text-documents',
    titleKey: 'tool.word-counter.title',
    descriptionKey: 'tool.word-counter.desc',
    keywords: ['word', 'character', 'line', 'count', 'reading time', 'text'],
    helpItems: [
      'Paste or type text in the left panel to calculate live word, character, line, sentence, and paragraph counts.',
      'Reading time assumes 225 words per minute; top repeated words (3+ letters) update automatically.',
      'Use Copy summary in the action bar to copy a formatted breakdown to your clipboard.',
    ],
  },
  {
    id: 'case-converter',
    slug: '/text/case-converter',
    categoryId: 'text-documents',
    titleKey: 'tool.case-converter.title',
    descriptionKey: 'tool.case-converter.desc',
    keywords: ['case', 'uppercase', 'lowercase', 'title', 'sentence', 'camel', 'snake', 'kebab'],
    helpItems: [
      'Type or paste source text once to view UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case live.',
      'Click the copy button beside any individual format to copy just that conversion.',
      'Multi-line input preserves line breaks across code-friendly formats (camel, snake, and kebab).',
    ],
  },
  {
    id: 'text-diff',
    slug: '/text/diff',
    categoryId: 'text-documents',
    titleKey: 'tool.text-diff.title',
    descriptionKey: 'tool.text-diff.desc',
    keywords: ['diff', 'compare', 'difference', 'text', 'changes'],
    helpItems: [
      'Paste the baseline version into Original text and the updated version into Modified text.',
      'Added lines are highlighted with + and removed lines with −, along with left and right line numbers.',
      'Toggle Ignore extra whitespace or Ignore case when comparing reformatted documents.',
    ],
  },

  // 2. Spreadsheets & Data (Office)
  {
    id: 'csv-viewer',
    slug: '/data/csv-viewer',
    categoryId: 'spreadsheets-data',
    titleKey: 'tool.csv-viewer.title',
    descriptionKey: 'tool.csv-viewer.desc',
    keywords: ['csv', 'tsv', 'spreadsheet', 'excel', 'table', 'sort', 'filter', 'sum'],
    helpItems: [
      'Drag and drop a local .csv or .tsv file onto the drop zone, choose a file, or paste delimited text directly.',
      'Click any column header to sort ascending or descending, and use the filter box to narrow visible rows.',
      'Enable cleaning toggles to strip blank rows, trim whitespace, or deduplicate rows before exporting.',
    ],
  },

  // 3. Calculators (Office)
  {
    id: 'loan-calculator',
    slug: '/calc/loan',
    categoryId: 'calculators',
    titleKey: 'tool.loan-calculator.title',
    descriptionKey: 'tool.loan-calculator.desc',
    keywords: ['loan', 'mortgage', 'amortization', 'interest', 'payment', 'finance'],
    helpItems: [
      'Enter principal amount, annual interest rate, loan term in years, and optional extra monthly principal payment.',
      'Switch between Yearly and Monthly amortization views to inspect principal vs. interest payoff over time.',
      'Use Download CSV for spreadsheet analysis or Print / PDF for a clean printable schedule.',
    ],
    supportsPrint: true,
  },
  {
    id: 'percentage-calculator',
    slug: '/calc/percentage',
    categoryId: 'calculators',
    titleKey: 'tool.percentage-calculator.title',
    descriptionKey: 'tool.percentage-calculator.desc',
    keywords: ['percent', 'percentage', 'discount', 'markup', 'margin', 'tax'],
    helpItems: [
      'Select a calculation mode above the panels: X% of Y, X is what % of Y, % Change, Discount, or Markup & Margin.',
      'Every result displays the exact mathematical formula used so you can verify or paste the calculation.',
    ],
  },
  {
    id: 'date-difference',
    slug: '/calc/date-difference',
    categoryId: 'calculators',
    titleKey: 'tool.date-difference.title',
    descriptionKey: 'tool.date-difference.desc',
    keywords: ['date', 'days', 'weeks', 'months', 'duration', 'calendar'],
    helpItems: [
      'Use Days between dates to get exact calendar days, weeks + days, and year/month/day spans.',
      'Switch to Add / subtract from date to project deadlines forward or backward by days, weeks, or months.',
    ],
  },
  {
    id: 'working-days',
    slug: '/calc/working-days',
    categoryId: 'calculators',
    titleKey: 'tool.working-days.title',
    descriptionKey: 'tool.working-days.desc',
    keywords: ['business days', 'working days', 'weekdays', 'holidays', 'schedule'],
    helpItems: [
      'Pick a start and end date and customize which days of the week count as non-working weekend days.',
      'Add company or public holidays to your holiday list—saved automatically in browser localStorage for future visits.',
      'Holidays falling on non-working weekend days are not double-counted.',
    ],
  },
  {
    id: 'timezone-converter',
    slug: '/calc/timezone',
    categoryId: 'calculators',
    titleKey: 'tool.timezone-converter.title',
    descriptionKey: 'tool.timezone-converter.desc',
    keywords: ['timezone', 'time zone', 'utc', 'meeting', 'world clock', 'dst', 'overlap'],
    helpItems: [
      'Choose a reference date, time, and source zone to convert across all selected global time zones.',
      'Check the 24-hour Business-Hours Overlap grid below to spot shared 09:00–17:00 working windows; click any hour column to set that time.',
      'Each zone shows its active UTC offset and Daylight Saving Time (DST) status for the selected date.',
    ],
  },

  // 4. Business Documents (Office)
  {
    id: 'invoice-generator',
    slug: '/business/invoice',
    categoryId: 'business-documents',
    titleKey: 'tool.invoice-generator.title',
    descriptionKey: 'tool.invoice-generator.desc',
    keywords: ['invoice', 'billing', 'pdf', 'print', 'receipt', 'quote'],
    helpItems: [
      'Fill in seller/client details, itemized quantities and rates, optional discount, and tax percentage.',
      'Your draft saves automatically in localStorage as you edit—nothing is uploaded to any server.',
      'Click Print / Save PDF to print only the formatted invoice sheet cleanly without app chrome.',
    ],
    supportsPrint: true,
  },

  // 5. Productivity
  {
    id: 'pomodoro-timer',
    slug: '/productivity/pomodoro',
    categoryId: 'productivity',
    titleKey: 'tool.pomodoro-timer.title',
    descriptionKey: 'tool.pomodoro-timer.desc',
    keywords: ['pomodoro', 'timer', 'focus', 'countdown', 'break'],
    helpItems: [
      'Customize Focus, Short break, and Long break durations and attach an optional task label.',
      'While running, the live countdown and phase appear in the browser tab title so you can track time from other tabs.',
      'Every 4 completed focus intervals automatically queues a long break.',
    ],
  },
  {
    id: 'todo-list',
    slug: '/productivity/todo',
    categoryId: 'productivity',
    titleKey: 'tool.todo-list.title',
    descriptionKey: 'tool.todo-list.desc',
    keywords: ['todo', 'tasks', 'checklist', 'due date', 'planner'],
    helpItems: [
      'Add tasks with optional due dates and Low, Medium, or High priority; items persist in browser localStorage.',
      'Past-due incomplete tasks are automatically highlighted and accessible from the Overdue filter.',
      'Export your task list to CSV at any time from the bottom action bar.',
    ],
  },
  {
    id: 'password-generator',
    slug: '/productivity/password',
    categoryId: 'productivity',
    titleKey: 'tool.password-generator.title',
    descriptionKey: 'tool.password-generator.desc',
    keywords: ['password', 'security', 'random', 'entropy', 'strength'],
    helpItems: [
      'Passwords are generated locally using crypto.getRandomValues with rejection sampling to eliminate modulo bias.',
      'Toggle character sets and length to see calculated Shannon pool entropy (in bits) update live.',
    ],
  },

  // 6. Developer & Technical
  {
    id: 'json-formatter',
    slug: '/dev/json',
    categoryId: 'developer-technical',
    titleKey: 'tool.json-formatter.title',
    descriptionKey: 'tool.json-formatter.desc',
    keywords: ['json', 'format', 'validate', 'minify', 'pretty', 'lint'],
    helpItems: [
      'Paste JSON to validate syntax immediately; invalid payloads pinpoint the exact line and column number.',
      'Choose 2 spaces, 4 spaces, or Tab indentation, enable Sort keys A–Z, or minify to a compact single line.',
    ],
  },
  {
    id: 'regex-tester',
    slug: '/dev/regex',
    categoryId: 'developer-technical',
    titleKey: 'tool.regex-tester.title',
    descriptionKey: 'tool.regex-tester.desc',
    keywords: ['regex', 'regular expression', 'pattern', 'match', 'groups'],
    helpItems: [
      'Enter a JavaScript regular expression pattern (without surrounding slashes) and toggle g, i, m, s, or u flags.',
      'Matches highlight live in the test string while full match indices and capture groups populate the table below.',
    ],
  },
  {
    id: 'base64',
    slug: '/dev/base64',
    categoryId: 'developer-technical',
    titleKey: 'tool.base64.title',
    descriptionKey: 'tool.base64.desc',
    keywords: ['base64', 'encode', 'decode', 'utf8', 'url-safe', 'base64url'],
    helpItems: [
      'Encode UTF-8 text to Base64 or decode Base64 strings back to UTF-8 in real time.',
      'Toggle URL-safe mode (- and _ without = padding) in either direction for JWTs, URLs, and filenames.',
    ],
  },
  {
    id: 'url-codec',
    slug: '/dev/url',
    categoryId: 'developer-technical',
    titleKey: 'tool.url-codec.title',
    descriptionKey: 'tool.url-codec.desc',
    keywords: ['url', 'encode', 'decode', 'query', 'percent encoding'],
    helpItems: [
      'Switch between Component mode (encodeURIComponent) for query values and Full URI mode (encodeURI) for complete links.',
      'When the URL contains a query string (?key=value), all parameters are parsed into a table automatically.',
    ],
  },
  {
    id: 'hash-generator',
    slug: '/dev/hash',
    categoryId: 'developer-technical',
    titleKey: 'tool.hash-generator.title',
    descriptionKey: 'tool.hash-generator.desc',
    keywords: ['hash', 'sha256', 'sha384', 'sha512', 'sha1', 'checksum', 'digest', 'verify'],
    helpItems: [
      'Computes SHA-1, SHA-256, SHA-384, and SHA-512 digests simultaneously via Web Crypto for text or local files.',
      'Paste an expected checksum into the Compare hash field to verify integrity and highlight the matching algorithm.',
    ],
  },
  {
    id: 'uuid-generator',
    slug: '/dev/uuid',
    categoryId: 'developer-technical',
    titleKey: 'tool.uuid-generator.title',
    descriptionKey: 'tool.uuid-generator.desc',
    keywords: ['uuid', 'guid', 'random string', 'id', 'token'],
    helpItems: [
      'Generate batches of up to 100 RFC 4122 version 4 UUIDs with optional uppercase or hyphen-free formatting.',
      'Switch to Random String mode to generate tokens of custom length using your own allowed alphabet.',
    ],
  },
  {
    id: 'color-converter',
    slug: '/dev/color',
    categoryId: 'developer-technical',
    titleKey: 'tool.color-converter.title',
    descriptionKey: 'tool.color-converter.desc',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast', 'wcag'],
    helpItems: [
      'Edit HEX, RGB, HSL, or the native color picker—all color formats stay synchronized live.',
      'Check WCAG 2.1 contrast ratios against white, dark slate, or any custom background with explicit pass/fail badges and icons.',
    ],
  },
];

export const SECTION_SLUGS: Record<CategoryId, string> = {
  'text-documents': '/text',
  'spreadsheets-data': '/data',
  calculators: '/calc',
  'business-documents': '/business',
  productivity: '/productivity',
  'developer-technical': '/dev',
};

export function getSectionSlug(categoryId: CategoryId): string {
  return SECTION_SLUGS[categoryId];
}

export function getCategoryBySectionSlug(section: string): CategoryMeta | undefined {
  const normalized = section.startsWith('/') ? section : `/${section}`;
  const entry = Object.entries(SECTION_SLUGS).find(([, slug]) => slug === normalized);
  if (!entry) return undefined;
  return getCategoryById(entry[0] as CategoryId);
}

export function getToolById(id: string): ToolMeta | undefined {
  return TOOLS.find((tool) => tool.id === id);
}

export function getToolBySlug(slug: string): ToolMeta | undefined {
  const normalized = slug.endsWith('/') && slug.length > 1 ? slug.slice(0, -1) : slug;
  return TOOLS.find((tool) => tool.slug === normalized);
}

export function getCategoryById(id: CategoryId): CategoryMeta | undefined {
  return CATEGORIES.find((cat) => cat.id === id);
}
