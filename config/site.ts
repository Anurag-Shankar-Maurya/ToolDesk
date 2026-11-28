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
  name: 'Office & Tech Toolkit',
  shortName: 'Toolkit',
  description:
    'Free, fast, local-first office, business, and technical utilities that run entirely in your browser.',
  accentColor: '#2563EB',
  accentColorDark: '#3B82F6',
  backgroundLight: '#F8FAFC',
  backgroundDark: '#0F172A',
  feedbackHref: 'mailto:feedback@example.com?subject=Toolkit%20Feedback',
  versionLabel: 'Phase 1',
};
