import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import { TOOLS, getToolBySlug } from '@/lib/tools-registry';
import { ToolPageClient } from '@/components/ToolPageClient';

export function generateStaticParams() {
  return TOOLS.map((item) => {
    const [, section, tool] = item.slug.split('/');
    return { section, tool };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; tool: string }>;
}): Promise<Metadata> {
  const { section, tool } = await params;
  const matched = getToolBySlug(`/${section}/${tool}`);
  if (!matched) {
    return { title: siteConfig.name };
  }
  return {
    title: `${t(matched.titleKey)} — ${siteConfig.name}`,
    description: t(matched.descriptionKey),
  };
}

export default async function NestedToolPage({
  params,
}: {
  params: Promise<{ section: string; tool: string }>;
}) {
  const { section, tool } = await params;
  const matched = getToolBySlug(`/${section}/${tool}`);
  if (!matched) {
    notFound();
  }

  return <ToolPageClient toolId={matched.id} />;
}
