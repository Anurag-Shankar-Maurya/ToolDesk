import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#C25934',
              color: '#FAF9F5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              fontWeight: 700,
            }}
          >
            T
          </div>
          <span style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            {siteConfig.name}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ fontSize: '64px', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            {siteConfig.tagline}
          </div>
          <div style={{ fontSize: '28px', color: '#475569', lineHeight: 1.4, maxWidth: '980px' }}>
            20 free, local-first office, business, and developer utilities that run entirely in your browser.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '20px', color: '#C25934', fontWeight: 600 }}>
          <span>Zero Sign-up</span>
          <span>·</span>
          <span>No Server Uploads</span>
          <span>·</span>
          <span>Works Offline (PWA)</span>
        </div>
      </div>
    ),
    size
  );
}
