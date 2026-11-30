export interface SiteConfig {
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  accentColorDark: string;
  backgroundLight: string;
  backgroundDark: string;
  feedbackHref: string;
  versionLabel: string;
}

export const siteConfig: SiteConfig = {
  name: 'ToolDesk',
  shortName: 'ToolDesk',
  description:
    'Free, fast, local-first office, business, and technical utilities that run entirely in your browser.',
  accentColor: '#C25934',
  accentColorDark: '#E07A54',
  backgroundLight: '#FAF9F5',
  backgroundDark: '#111110',
  feedbackHref: 'mailto:feedback@example.com?subject=ToolDesk%20Feedback',
  versionLabel: 'Phase 1',
};
