import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';
import { getCategoryById, getToolBySlug } from '@/lib/tools-registry';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function ToolOpenGraphImage({
  params,
}: {
  params: Promise<{ section: string; tool: string }>;
}) {
  const { section, tool } = await params;
  const matched = getToolBySlug(`/${section}/${tool}`);
  const title = matched ? t(matched.titleKey) : siteConfig.name;
  const desc = matched ? t(matched.descriptionKey) : siteConfig.description;
  const category = matched ? getCategoryById(matched.categoryId) : undefined;
  const categoryLabel = category ? t(category.titleKey) : 'Browser Utility';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF9F5',
          color: '#0F172A',
          padding: '64px',
          fontFamily: 'sans-serif',
          border: '12px solid #C25934',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#C25934',
                color: '#FAF9F5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: 700,
              }}
            >
              T
            </div>
            <span style={{ fontSize: '26px', fontWeight: 700 }}>{siteConfig.name}</span>
          </div>
          <div
            style={{
              fontSize: '20px',
              fontWeight: 600,
              color: '#C25934',
              backgroundColor: '#F3ECE4',
              padding: '10px 20px',
              borderRadius: '999px',
            }}
          >
            {categoryLabel}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ fontSize: '62px', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            {title}
          </div>
          <div style={{ fontSize: '28px', color: '#475569', lineHeight: 1.4, maxWidth: '980px' }}>
            {desc}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '20px', color: '#475569', fontWeight: 600 }}>
          <span>100% Local-First</span>
          <span>·</span>
          <span>Zero Tracking</span>
          <span>·</span>
          <span>Works Offline</span>
        </div>
      </div>
    ),
    size
  );
}
