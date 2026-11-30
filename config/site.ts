export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  url: string;
  repoUrl: string;
  author: {
    name: string;
    url: string;
    github: string;
  };
  keywords: string[];
  accentColor: string;
  accentColorDark: string;
  backgroundLight: string;
  backgroundDark: string;
  feedbackHref: string;
  versionLabel: string;
}

const DEFAULT_SITE_URL = 'https://tooldesk.anuragshankarmaurya.in';

export const siteConfig: SiteConfig = {
  name: 'ToolDesk',
  shortName: 'ToolDesk',
  tagline: 'Quiet instruments for everyday work.',
  description:
    'Free, fast, local-first office, business, and technical utilities that run entirely in your browser. Zero sign-up, no server uploads, works offline.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, ''),
  repoUrl: 'https://github.com/Anurag-Shankar-Maurya/ToolDesk',
  author: {
    name: 'Anurag Shankar Maurya',
    url: 'https://anuragshankarmaurya.in',
    github: 'https://github.com/Anurag-Shankar-Maurya',
  },
  keywords: [
    'ToolDesk',
    'online tools',
    'free web utilities',
    'local-first tools',
    'offline web tools',
    'privacy-first utilities',
    'office tools',
    'developer tools',
    'PWA utilities',
    'browser tools',
  ],
  accentColor: '#C25934',
  accentColorDark: '#E07A54',
  backgroundLight: '#FAF9F5',
  backgroundDark: '#111110',
  feedbackHref: 'https://github.com/Anurag-Shankar-Maurya/ToolDesk/issues',
  versionLabel: 'Phase 1',
};
