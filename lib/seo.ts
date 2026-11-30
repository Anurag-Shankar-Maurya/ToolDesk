import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import {
  getCategoryById,
  getSectionSlug,
  type CategoryMeta,
  type ToolMeta,
} from '@/lib/tools-registry';

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export function getToolFaqs(tool: ToolMeta): ToolFaqItem[] {
  const title = t(tool.titleKey);
  const desc = t(tool.descriptionKey);
  const cat = getCategoryById(tool.categoryId);
  const catName = cat ? t(cat.titleKey) : 'Utilities';

  return [
    {
      question: `What does the ${title} do?`,
      answer: `${desc} ${tool.helpItems[0] ?? ''}`.trim(),
    },
    {
      question: `Is my data private when using ${title}?`,
      answer: `Yes. ${title} runs 100% locally in your browser using standard Web APIs. No text, files, or calculations are ever uploaded to a server, and ToolDesk includes zero third-party analytics or trackers.`,
    },
    {
      question: `Does ${title} work offline and without an account?`,
      answer: `Yes. ToolDesk is an installable Progressive Web App (PWA) with zero sign-up required. After your first visit, ${title} and all other ${catName.toLowerCase()} tools remain available offline.`,
    },
  ];
}

export function getWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteConfig.url}/#website`,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.description,
        inLanguage: 'en-US',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteConfig.url}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
        publisher: {
          '@id': `${siteConfig.url}/#author`,
        },
      },
      {
        '@type': 'Person',
        '@id': `${siteConfig.url}/#author`,
        name: siteConfig.author.name,
        url: siteConfig.author.url,
        sameAs: [siteConfig.author.github, siteConfig.repoUrl],
      },
    ],
  };
}

export function getCategoryJsonLd(category: CategoryMeta, tools: ToolMeta[]) {
  const catTitle = t(category.titleKey);
  const catDesc = t(category.descriptionKey);
  const catUrl = `${siteConfig.url}${getSectionSlug(category.id)}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${catUrl}#collection`,
        name: `${catTitle} — ${siteConfig.name}`,
        description: catDesc,
        url: catUrl,
        isPartOf: { '@id': `${siteConfig.url}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: tools.length,
          itemListElement: tools.map((tool, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: t(tool.titleKey),
            url: `${siteConfig.url}${tool.slug}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteConfig.url,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: catTitle,
            item: catUrl,
          },
        ],
      },
    ],
  };
}

export function getToolJsonLd(tool: ToolMeta, faqs: ToolFaqItem[]) {
  const title = t(tool.titleKey);
  const desc = t(tool.descriptionKey);
  const toolUrl = `${siteConfig.url}${tool.slug}`;
  const cat = getCategoryById(tool.categoryId);
  const catTitle = cat ? t(cat.titleKey) : 'Tools';
  const catUrl = cat ? `${siteConfig.url}${getSectionSlug(cat.id)}` : siteConfig.url;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${toolUrl}#app`,
        name: title,
        url: toolUrl,
        description: desc,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: tool.helpItems,
        keywords: tool.keywords.join(', '),
        author: { '@id': `${siteConfig.url}/#author` },
        isPartOf: { '@id': `${siteConfig.url}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteConfig.url,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: catTitle,
            item: catUrl,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: title,
            item: toolUrl,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
