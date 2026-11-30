#!/usr/bin/env node
/**
 * Submit all ToolDesk URLs to IndexNow (Bing, DuckDuckGo, Yandex, Copilot).
 * Usage:
 *   INDEXNOW_KEY=your_key NEXT_PUBLIC_SITE_URL=https://yourdomain.com node scripts/indexnow.mjs
 * Make sure public/<INDEXNOW_KEY>.txt exists and contains <INDEXNOW_KEY> before running.
 */

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tooldesk.anuragshankarmaurya.in').replace(/\/$/, '');
const key = process.env.INDEXNOW_KEY;

if (!key) {
  console.error('Missing INDEXNOW_KEY environment variable.');
  process.exit(1);
}

const host = new URL(siteUrl).host;

const paths = [
  '/',
  '/privacy',
  '/text',
  '/data',
  '/calc',
  '/business',
  '/productivity',
  '/dev',
  '/text/word-counter',
  '/text/case-converter',
  '/text/diff',
  '/data/csv-viewer',
  '/calc/loan',
  '/calc/percentage',
  '/calc/date-difference',
  '/calc/working-days',
  '/calc/timezone',
  '/business/invoice',
  '/productivity/pomodoro',
  '/productivity/todo',
  '/productivity/password',
  '/dev/json',
  '/dev/regex',
  '/dev/base64',
  '/dev/url',
  '/dev/hash',
  '/dev/uuid',
  '/dev/color',
];

const payload = {
  host,
  key,
  keyLocation: `${siteUrl}/${key}.txt`,
  urlList: paths.map((p) => `${siteUrl}${p}`),
};

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow response: ${res.status} ${res.statusText}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
