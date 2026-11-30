import { siteConfig } from '@/config/site';
import { CATEGORIES, TOOLS, getCategoryById, getSectionSlug } from '@/lib/tools-registry';
import { t } from '@/lib/i18n';

export const dynamic = 'force-static';

export function GET() {
  const lines: string[] = [
    `# ${siteConfig.name} — Complete Reference`,
    '',
    `> ${siteConfig.tagline} ${siteConfig.description}`,
    '',
    `- Canonical URL: ${siteConfig.url}`,
    `- Developer: ${siteConfig.author.name} (${siteConfig.author.url})`,
    `- GitHub Repository: ${siteConfig.repoUrl}`,
    `- Architecture: Next.js local-first web app & installable PWA. All data processing runs locally in the user's browser using standard Web APIs (Web Crypto, localStorage, Canvas/Print).`,
    '',
    '## Categories',
    '',
    ...CATEGORIES.map(
      (cat) =>
        `- **${t(cat.titleKey)}** (${siteConfig.url}${getSectionSlug(cat.id)}): ${t(cat.descriptionKey)}`
    ),
    '',
    '## All 20 Tools',
    '',
  ];

  for (const tool of TOOLS) {
    const cat = getCategoryById(tool.categoryId);
    lines.push(`### ${t(tool.titleKey)}`);
    lines.push(`- URL: ${siteConfig.url}${tool.slug}`);
    if (cat) {
      lines.push(`- Category: ${t(cat.titleKey)} (${siteConfig.url}${getSectionSlug(cat.id)})`);
    }
    lines.push(`- Summary: ${t(tool.descriptionKey)}`);
    lines.push(`- Keywords: ${tool.keywords.join(', ')}`);
    lines.push('- How it works:');
    for (const item of tool.helpItems) {
      lines.push(`  - ${item}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
