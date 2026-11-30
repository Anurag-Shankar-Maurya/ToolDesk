import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: siteConfig.backgroundLight,
    theme_color: siteConfig.accentColor,
    categories: ['utilities', 'productivity', 'developer', 'finance'],
    shortcuts: [
      {
        name: 'JSON Formatter',
        short_name: 'JSON',
        description: 'Validate, format, and minify JSON locally',
        url: '/dev/json',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Word Counter',
        short_name: 'Words',
        description: 'Count words, characters, and reading time',
        url: '/text/word-counter',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Loan Calculator',
        short_name: 'Loan',
        description: 'Calculate monthly payments and amortization',
        url: '/calc/loan',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Invoice Generator',
        short_name: 'Invoice',
        description: 'Create print-ready PDF invoices locally',
        url: '/business/invoice',
        icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
