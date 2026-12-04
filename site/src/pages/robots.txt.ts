import type { APIRoute } from 'astro';
import { getCurriculum } from '../lib/curriculum/load';

export const GET: APIRoute = ({ site }) => {
  const curriculum = getCurriculum();
  const base = site?.toString().replace(/\/$/, '') ?? 'https://codigofantasma.dev';
  
  const sitemapEntries = [
    '/',
    '/cursos/',
    '/curso/python/',
    '/curso/python/modulos/',
    '/curso/python/especializacoes/',
    '/progresso/',
    '/busca/',
    '/sobre/',
    '/documentacao/',
    '/contribuindo/',
    '/licenca/',
    '/privacidade/',
  ];

  // Add module pages
  for (const module of curriculum.modules) {
    sitemapEntries.push(module.href);
    for (const unit of module.units) {
      sitemapEntries.push(unit.href);
      for (const lesson of unit.lessons) {
        sitemapEntries.push(lesson.href);
      }
    }
  }

  // Add specialization pages
  for (const spec of curriculum.specializations) {
    sitemapEntries.push(spec.href);
    for (const unit of spec.units) {
      sitemapEntries.push(unit.href);
      for (const lesson of unit.lessons) {
        sitemapEntries.push(lesson.href);
      }
    }
  }

  const robots = `# robots.txt for #CódigoFantasma
# Generated automatically at build time

User-agent: *
Allow: /

# Sitemap
Sitemap: ${base}/sitemap-index.xml

# Crawl-delay (respeitoso)
Crawl-delay: 10

# Disallow private/admin areas (none in static site)
# Disallow: /api/
# Disallow: /_astro/

# Host
Host: ${new URL(base).host}
`;

  return new Response(robots, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};