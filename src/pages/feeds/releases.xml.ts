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
  const releases = (await getCollection('releases')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  const items = releases
    .map(({ data }) => {
      const date = data.date.toISOString().slice(0, 10);
      const title = `${data.title} - Released ${date}`;
      const link = data.bandcamp ?? `${base}/releases/`;
      return `  <item>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <guid>${escapeXml(`${base}/releases/#${data.title}-${date}`)}</guid>
    <pubDate>${data.date.toUTCString()}</pubDate>
    <description>${escapeXml(`${data.title} (${date})`)}</description>
  </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>Agency - Releases</title>
  <link>${escapeXml(base)}</link>
  <description>Agency releases.</description>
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
