import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { siteConfig } from '@/config/site';
import { ToolkitProvider } from '@/components/ToolkitContext';
import { ServiceWorkerRegistrar } from '@/components/ServiceWorkerRegistrar';
import { AppShell } from '@/components/AppShell';
import { JsonLd } from '@/components/JsonLd';
import { getWebsiteJsonLd } from '@/lib/seo';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: siteConfig.backgroundLight },
    { media: '(prefers-color-scheme: dark)', color: siteConfig.backgroundDark },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  publisher: siteConfig.author.name,
  keywords: siteConfig.keywords,
  category: 'utilities',
  alternates: {
    canonical: '/',
    types: {
      'application/opensearchdescription+xml': '/opensearch.xml',
    },
  },
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: siteConfig.shortName,
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-[#FAF9F5] text-slate-900 antialiased selection:bg-amber-200/70 selection:text-slate-900 dark:bg-[#111110] dark:text-slate-100 dark:selection:bg-amber-500/30 dark:selection:text-slate-100"
        suppressHydrationWarning
      >
        <JsonLd data={getWebsiteJsonLd()} />
        <ToolkitProvider>
          <ServiceWorkerRegistrar />
          <AppShell>{children}</AppShell>
        </ToolkitProvider>
      </body>
    </html>
  );
}
