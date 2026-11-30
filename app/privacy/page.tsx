import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import { PrivacyView } from '@/components/PrivacyView';

export const metadata: Metadata = {
  title: t('privacy.title'),
  description: t('privacy.subtitle'),
  alternates: {
    canonical: '/privacy',
  },
  openGraph: {
    title: `${t('privacy.title')} — ${siteConfig.name}`,
    description: t('privacy.subtitle'),
    url: `${siteConfig.url}/privacy`,
    siteName: siteConfig.name,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${t('privacy.title')} — ${siteConfig.name}`,
    description: t('privacy.subtitle'),
  },
};

export default function PrivacyPage() {
  return <PrivacyView />;
}
