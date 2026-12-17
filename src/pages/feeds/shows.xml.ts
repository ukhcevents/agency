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
  const shows = (await getCollection('shows')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  const items = shows
    .map(({ data }) => {
      const date = data.date.toISOString().slice(0, 10);
      const title = `${data.title} - ${date}`;
      const link = `${base}/shows/`;
      const description = `${data.title} (${date}) at ${data.venue}`;
      return `  <item>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <guid>${escapeXml(`${link}#${date}-${data.title}`)}</guid>
    <pubDate>${data.date.toUTCString()}</pubDate>
    <description>${escapeXml(description)}</description>
  </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>Agency - Shows</title>
  <link>${escapeXml(base)}</link>
  <description>Agency show dates.</description>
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
