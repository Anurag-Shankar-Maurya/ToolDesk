import { siteConfig } from '@/config/site';
import { CATEGORIES, TOOLS, getSectionSlug } from '@/lib/tools-registry';
import { t } from '@/lib/i18n';

export const dynamic = 'force-static';

export function GET() {
  const lines: string[] = [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.tagline} ${siteConfig.description}`,
    '',
    `- URL: ${siteConfig.url}`,
    `- Author: ${siteConfig.author.name} (${siteConfig.author.url})`,
    `- Source: ${siteConfig.repoUrl}`,
    `- Privacy: 100% client-side execution; zero sign-up, zero analytics, zero server uploads.`,
    `- Offline: Installable PWA with Service Worker offline support.`,
    '',
    '## Categories',
    '',
    ...CATEGORIES.map(
      (cat) =>
        `- [${t(cat.titleKey)}](${siteConfig.url}${getSectionSlug(cat.id)}): ${t(cat.descriptionKey)}`
    ),
    '',
    '## Tools',
    '',
  ];

  for (const cat of CATEGORIES) {
    lines.push(`### ${t(cat.titleKey)}`);
    lines.push('');
    const catTools = TOOLS.filter((tool) => tool.categoryId === cat.id);
    for (const tool of catTools) {
      lines.push(
        `- [${t(tool.titleKey)}](${siteConfig.url}${tool.slug}): ${t(tool.descriptionKey)}`
      );
    }
    lines.push('');
  }

  lines.push('## Extended Documentation');
  lines.push('');
  lines.push(`- [Full tool capabilities & guides](${siteConfig.url}/llms-full.txt)`);
  lines.push(`- [Privacy architecture](${siteConfig.url}/privacy)`);
  lines.push(`- [XML Sitemap](${siteConfig.url}/sitemap.xml)`);

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
