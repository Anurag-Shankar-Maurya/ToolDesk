'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const LoadingFallback = () => (
  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
    Loading tool workspace...
  </div>
);

const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  'word-counter': dynamic(() => import('@/components/tools/WordCounterTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'case-converter': dynamic(() => import('@/components/tools/CaseConverterTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'text-diff': dynamic(() => import('@/components/tools/TextDiffTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'csv-viewer': dynamic(() => import('@/components/tools/CsvViewerTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'loan-calculator': dynamic(() => import('@/components/tools/LoanCalculatorTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'percentage-calculator': dynamic(
    () => import('@/components/tools/PercentageCalculatorTool'),
    { loading: LoadingFallback, ssr: false }
  ),
  'date-difference': dynamic(() => import('@/components/tools/DateDiffCalculatorTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'working-days': dynamic(() => import('@/components/tools/WorkingDaysCalculatorTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'timezone-converter': dynamic(() => import('@/components/tools/TimeZoneConverterTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'invoice-generator': dynamic(() => import('@/components/tools/InvoiceGeneratorTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'pomodoro-timer': dynamic(() => import('@/components/tools/PomodoroTimerTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'todo-list': dynamic(() => import('@/components/tools/TodoListTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'password-generator': dynamic(() => import('@/components/tools/PasswordGeneratorTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'json-formatter': dynamic(() => import('@/components/tools/JsonFormatterTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'regex-tester': dynamic(() => import('@/components/tools/RegexTesterTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  base64: dynamic(() => import('@/components/tools/Base64Tool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'url-codec': dynamic(() => import('@/components/tools/UrlCodecTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'hash-generator': dynamic(() => import('@/components/tools/HashGeneratorTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'uuid-generator': dynamic(() => import('@/components/tools/UuidGeneratorTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
  'color-converter': dynamic(() => import('@/components/tools/ColorConverterTool'), {
    loading: LoadingFallback,
    ssr: false,
  }),
};

export function ToolRenderer({ toolId }: { toolId: string }) {
  const Component = TOOL_COMPONENTS[toolId];
  if (!Component) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
        Tool not found.
      </div>
    );
  }
  return <Component />;
}
