import type { SearchEntry, SearchFilters, LessonStatus } from '../curriculum/types';

export type SearchKind = 'lesson' | 'unit' | 'module' | 'project' | 'specialization';

export const KIND_LABEL: Record<SearchKind, string> = {
  lesson: 'Aula',
  unit: 'Unidade',
  module: 'Módulo',
  project: 'Projeto integrador',
  specialization: 'Especialização',
};

export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function scoreEntry(entry: SearchEntry, query: string): number {
  if (!query) return 0;
  const normalizedQuery = normalize(query);
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return 0;

  const title = normalize(entry.title);
  const tech = normalize(entry.technologies.join(' '));
  const text = normalize(entry.text);
  const haystack = `${title} ${tech} ${text}`;

  if (!tokens.every((token) => haystack.includes(token))) return 0;

  let score = 1;
  for (const token of tokens) {
    if (title.includes(token)) score += 6;
    if (title.startsWith(token)) score += 4;
    if (tech.includes(token)) score += 2;
  }
  if (normalizedQuery.length > 2 && title === normalizedQuery) score += 10;
  return score;
}

export interface SearchResult {
  entry: SearchEntry;
  score: number;
}

export function filterEntries(
  entries: SearchEntry[],
  filters: SearchFilters,
  statusOf?: (entry: SearchEntry) => LessonStatus,
): SearchResult[] {
  const query = (filters.query ?? '').trim();
  const moduleId = filters.moduleId ?? null;
  const specializationId = filters.specializationId ?? null;
  const technology = filters.technology ?? null;
  const status = filters.status ?? 'all';

  const results: SearchResult[] = [];
  for (const entry of entries) {
    if (moduleId !== null && entry.moduleId !== moduleId) continue;
    if (specializationId !== null && entry.specializationId !== specializationId) continue;
    if (technology && !entry.technologies.includes(technology)) continue;
    if (status !== 'all' && statusOf) {
      const current = statusOf(entry);
      if (status === 'not-started' && current !== 'not-started') continue;
      if (status === 'in-progress' && current !== 'in-progress') continue;
      if (status === 'completed' && current !== 'completed') continue;
    }
    const score = scoreEntry(entry, query);
    if (query && score === 0) continue;
    results.push({ entry, score });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aPos = a.entry.kind === 'module' ? 0 : a.entry.kind === 'unit' ? 1 : a.entry.kind === 'lesson' ? 2 : 3;
    const bPos = b.entry.kind === 'module' ? 0 : b.entry.kind === 'unit' ? 1 : b.entry.kind === 'lesson' ? 2 : 3;
    if (aPos !== bPos) return aPos - bPos;
    return a.entry.title.localeCompare(b.entry.title, 'pt-BR');
  });

  return results;
}

export function snippet(text: string, query: string, length = 150): string {
  if (!query) return text.slice(0, length) + (text.length > length ? '…' : '');
  const plain = text.replace(/\s+/g, ' ');
  const normalized = normalize(plain);
  const firstToken = normalize(query).split(' ').filter(Boolean)[0] ?? '';
  const index = normalized.indexOf(firstToken);
  if (index === -1) return plain.slice(0, length) + (plain.length > length ? '…' : '');
  const start = Math.max(0, index - Math.floor(length / 3));
  const slice = plain.slice(start, start + length);
  return `${start > 0 ? '…' : ''}${slice}${start + length < plain.length ? '…' : ''}`;
}

export function highlight(text: string, query: string): string {
  if (!query) return text;
  const tokens = normalize(query).split(' ').filter(Boolean);
  let result = text;
  for (const token of tokens) {
    // Create a regex that matches the token case-insensitively and accent-insensitively
    // We need to escape special regex characters in the token
    const escapedToken = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Create a pattern that matches the token with any accents/case variations
    // We'll use a simple approach: replace each character with a character class that matches accented variants
    const accentInsensitivePattern = escapedToken
      .split('')
      .map(char => {
        const accents: Record<string, string> = {
          'a': '[aáàãâä]',
          'e': '[eéèêë]',
          'i': '[iíìîï]',
          'o': '[oóòõôö]',
          'u': '[uúùûü]',
          'c': '[cç]',
          'n': '[nñ]',
        };
        const lower = char.toLowerCase();
        return accents[lower] || char;
      })
      .join('');
    const regex = new RegExp(`(${accentInsensitivePattern})`, 'gi');
    result = result.replace(regex, '<mark>$1</mark>');
  }
  return result;
}