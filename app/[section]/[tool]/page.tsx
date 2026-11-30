import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import { TOOLS, getToolBySlug } from '@/lib/tools-registry';
import { getToolFaqs, getToolJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ToolPageClient } from '@/components/ToolPageClient';
import { ToolSeoGuide } from '@/components/ToolSeoGuide';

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

  const title = t(matched.titleKey);
  const description = `${t(matched.descriptionKey)} Free, local-first, offline-ready browser tool.`;

  return {
    title,
    description,
    keywords: [...matched.keywords, 'free online tool', 'offline browser tool', siteConfig.name],
    alternates: {
      canonical: matched.slug,
    },
    openGraph: {
      title: `${title} — ${siteConfig.name}`,
      description,
      url: `${siteConfig.url}${matched.slug}`,
      siteName: siteConfig.name,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — ${siteConfig.name}`,
      description,
    },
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

  const faqs = getToolFaqs(matched);

  return (
    <>
      <JsonLd data={getToolJsonLd(matched, faqs)} />
      <ToolPageClient toolId={matched.id} />
      <ToolSeoGuide tool={matched} faqs={faqs} />
    </>
  );
}
