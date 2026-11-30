import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import { PrivacyView } from '@/components/PrivacyView';

export const metadata: Metadata = {
  title: `${t('privacy.title')} — ${siteConfig.name}`,
  description: t('privacy.subtitle'),
};

export default function PrivacyPage() {
  return <PrivacyView />;
}
