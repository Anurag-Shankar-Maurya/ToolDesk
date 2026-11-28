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
  categoryId: CategoryId;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  keywords: string[];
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
    categoryId: 'text-documents',
    titleKey: 'tool.word-counter.title',
    descriptionKey: 'tool.word-counter.desc',
    keywords: ['word', 'character', 'line', 'count', 'reading time', 'text'],
  },
  {
    id: 'case-converter',
    categoryId: 'text-documents',
    titleKey: 'tool.case-converter.title',
    descriptionKey: 'tool.case-converter.desc',
    keywords: ['case', 'uppercase', 'lowercase', 'title', 'sentence', 'camel', 'snake'],
  },
  {
    id: 'text-diff',
    categoryId: 'text-documents',
    titleKey: 'tool.text-diff.title',
    descriptionKey: 'tool.text-diff.desc',
    keywords: ['diff', 'compare', 'difference', 'text', 'changes'],
  },

  // 2. Spreadsheets & Data (Office)
  {
    id: 'csv-viewer',
    categoryId: 'spreadsheets-data',
    titleKey: 'tool.csv-viewer.title',
    descriptionKey: 'tool.csv-viewer.desc',
    keywords: ['csv', 'tsv', 'spreadsheet', 'excel', 'table', 'sort', 'filter', 'sum'],
  },

  // 3. Calculators (Office)
  {
    id: 'loan-calculator',
    categoryId: 'calculators',
    titleKey: 'tool.loan-calculator.title',
    descriptionKey: 'tool.loan-calculator.desc',
    keywords: ['loan', 'mortgage', 'amortization', 'interest', 'payment', 'finance'],
    supportsPrint: true,
  },
  {
    id: 'percentage-calculator',
    categoryId: 'calculators',
    titleKey: 'tool.percentage-calculator.title',
    descriptionKey: 'tool.percentage-calculator.desc',
    keywords: ['percent', 'percentage', 'discount', 'markup', 'margin', 'tax'],
  },
  {
    id: 'date-difference',
    categoryId: 'calculators',
    titleKey: 'tool.date-difference.title',
    descriptionKey: 'tool.date-difference.desc',
    keywords: ['date', 'days', 'weeks', 'months', 'duration', 'calendar'],
  },
  {
    id: 'working-days',
    categoryId: 'calculators',
    titleKey: 'tool.working-days.title',
    descriptionKey: 'tool.working-days.desc',
    keywords: ['business days', 'working days', 'weekdays', 'holidays', 'schedule'],
  },
  {
    id: 'timezone-converter',
    categoryId: 'calculators',
    titleKey: 'tool.timezone-converter.title',
    descriptionKey: 'tool.timezone-converter.desc',
    keywords: ['timezone', 'time zone', 'utc', 'meeting', 'world clock'],
  },

  // 4. Business Documents (Office)
  {
    id: 'invoice-generator',
    categoryId: 'business-documents',
    titleKey: 'tool.invoice-generator.title',
    descriptionKey: 'tool.invoice-generator.desc',
    keywords: ['invoice', 'billing', 'pdf', 'print', 'receipt', 'quote'],
    supportsPrint: true,
  },

  // 5. Productivity
  {
    id: 'pomodoro-timer',
    categoryId: 'productivity',
    titleKey: 'tool.pomodoro-timer.title',
    descriptionKey: 'tool.pomodoro-timer.desc',
    keywords: ['pomodoro', 'timer', 'focus', 'countdown', 'break'],
  },
  {
    id: 'todo-list',
    categoryId: 'productivity',
    titleKey: 'tool.todo-list.title',
    descriptionKey: 'tool.todo-list.desc',
    keywords: ['todo', 'tasks', 'checklist', 'due date', 'planner'],
  },
  {
    id: 'password-generator',
    categoryId: 'productivity',
    titleKey: 'tool.password-generator.title',
    descriptionKey: 'tool.password-generator.desc',
    keywords: ['password', 'security', 'random', 'entropy', 'strength'],
  },

  // 6. Developer & Technical
  {
    id: 'json-formatter',
    categoryId: 'developer-technical',
    titleKey: 'tool.json-formatter.title',
    descriptionKey: 'tool.json-formatter.desc',
    keywords: ['json', 'format', 'validate', 'minify', 'pretty', 'lint'],
  },
  {
    id: 'regex-tester',
    categoryId: 'developer-technical',
    titleKey: 'tool.regex-tester.title',
    descriptionKey: 'tool.regex-tester.desc',
    keywords: ['regex', 'regular expression', 'pattern', 'match', 'groups'],
  },
  {
    id: 'base64',
    categoryId: 'developer-technical',
    titleKey: 'tool.base64.title',
    descriptionKey: 'tool.base64.desc',
    keywords: ['base64', 'encode', 'decode', 'utf8'],
  },
  {
    id: 'url-codec',
    categoryId: 'developer-technical',
    titleKey: 'tool.url-codec.title',
    descriptionKey: 'tool.url-codec.desc',
    keywords: ['url', 'encode', 'decode', 'query', 'percent encoding'],
  },
  {
    id: 'hash-generator',
    categoryId: 'developer-technical',
    titleKey: 'tool.hash-generator.title',
    descriptionKey: 'tool.hash-generator.desc',
    keywords: ['hash', 'sha256', 'sha512', 'sha1', 'checksum', 'digest'],
  },
  {
    id: 'uuid-generator',
    categoryId: 'developer-technical',
    titleKey: 'tool.uuid-generator.title',
    descriptionKey: 'tool.uuid-generator.desc',
    keywords: ['uuid', 'guid', 'random string', 'id', 'token'],
  },
  {
    id: 'color-converter',
    categoryId: 'developer-technical',
    titleKey: 'tool.color-converter.title',
    descriptionKey: 'tool.color-converter.desc',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast', 'wcag'],
  },
];

export function getToolById(id: string): ToolMeta | undefined {
  return TOOLS.find((tool) => tool.id === id);
}

export function getCategoryById(id: CategoryId): CategoryMeta | undefined {
  return CATEGORIES.find((cat) => cat.id === id);
}
