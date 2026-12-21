import type { APIRoute } from 'astro';
import { getPosts } from '../lib/blog';

/** Every page search engines should index. `/merci/` is left out on purpose. */
export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const entries = [
    { path: '/' },
    { path: '/diagnostic-flash/' },
    { path: '/blog/' },
    ...posts.map((p) => ({ path: `/blog/${p.id}/`, lastmod: p.data.date.toISOString().slice(0, 10) })),
    { path: '/mentions-legales/' },
  ];
  const urls = entries.map(({ path, lastmod }: { path: string; lastmod?: string }) =>
    `  <url><loc>${new URL(path, site)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
