import type { APIRoute } from 'astro';
import { nav } from '../config';
import areas from '../content/topics.json';

export const GET: APIRoute = ({ site }) => {
  const paths = [...nav.map(item => item.link), ...areas.map(area => `/research/${area.id}/`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n')}
</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
