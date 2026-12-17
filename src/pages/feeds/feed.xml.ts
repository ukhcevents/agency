import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const base = site?.toString().replace(/\/$/, '') ?? 'https://agencyhc.net';
  const [shows, releases] = await Promise.all([getCollection('shows'), getCollection('releases')]);

  const items = [
    ...releases.map(({ data }) => {
      const date = data.date.toISOString().slice(0, 10);
      return {
        date: data.date,
        xml: `  <item>
    <title>${escapeXml(`${data.title} - Released ${date}`)}</title>
    <link>${escapeXml(data.bandcamp ?? `${base}/releases/`)}</link>
    <guid>${escapeXml(`${base}/releases/#${data.title}-${date}`)}</guid>
    <pubDate>${data.date.toUTCString()}</pubDate>
    <description>${escapeXml(`${data.title} (${date})`)}</description>
  </item>`,
      };
    }),
    ...shows.map(({ data }) => {
      const date = data.date.toISOString().slice(0, 10);
      return {
        date: data.date,
        xml: `  <item>
    <title>${escapeXml(`${data.title} - ${date}`)}</title>
    <link>${escapeXml(`${base}/shows/`)}</link>
    <guid>${escapeXml(`${base}/shows/#${date}-${data.title}`)}</guid>
    <pubDate>${data.date.toUTCString()}</pubDate>
    <description>${escapeXml(`${data.title} (${date}) at ${data.venue}`)}</description>
  </item>`,
      };
    }),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .map((item) => item.xml)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>Agency</title>
  <link>${escapeXml(base)}</link>
  <description>RSS feed for Agency.</description>
${items}
</channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
