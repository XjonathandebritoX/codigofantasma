export const SITE = {
  name: '#CódigoFantasma',
  subtitle: 'Python para todos',
  description: 'Plataforma educacional open-source de alta qualidade. Curso abrangente de Python: do zero à engenharia avançada.',
  author: 'Jonathan de Brito',
  repo: 'https://github.com/XjonathandebritoX/codigofantasma',
  license: 'MIT',
  language: 'pt-BR',
};

export function url(path: string): string {
  const base = import.meta.env.BASE_URL ?? '/';
  // Use string concatenation instead of URL constructor for static generation safety
  if (path.startsWith('http')) return path;
  if (base.endsWith('/') && path.startsWith('/')) return base.slice(0, -1) + path;
  if (!base.endsWith('/') && !path.startsWith('/')) return base + '/' + path;
  return base + path;
}

export function absoluteUrl(path: string): string {
  const site = import.meta.env.SITE_URL ?? 'https://codigofantasma.dev';
  // Use string concatenation instead of URL constructor for static generation safety
  if (path.startsWith('http')) return path;
  if (site.endsWith('/') && path.startsWith('/')) return site.slice(0, -1) + path;
  if (!site.endsWith('/') && !path.startsWith('/')) return site + '/' + path;
  return site + path;
}