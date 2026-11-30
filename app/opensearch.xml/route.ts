import { siteConfig } from '@/config/site';

export const dynamic = 'force-static';

export function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">
  <ShortName>${siteConfig.shortName}</ShortName>
  <Description>${siteConfig.description}</Description>
  <InputEncoding>UTF-8</InputEncoding>
  <Image width="192" height="192" type="image/png">${siteConfig.url}/pwa-192x192.png</Image>
  <Url type="text/html" method="get" template="${siteConfig.url}/?q={searchTerms}" />
  <Developer>${siteConfig.author.name}</Developer>
  <Attribution>${siteConfig.url}</Attribution>
</OpenSearchDescription>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/opensearchdescription+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
