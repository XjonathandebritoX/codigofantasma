import { describe, it, expect } from 'vitest';
import { normalize, scoreEntry, filterEntries, snippet, highlight, KIND_LABEL } from '../src/lib/search';
import type { SearchEntry, SearchFilters, LessonStatus } from '../src/lib/curriculum/types';

const mockEntries: SearchEntry[] = [
  {
    id: 'M00.U01.L01',
    kind: 'lesson',
    title: 'O que é computação',
    subtitle: 'Módulo 0 · 3h',
    text: 'computação dados informação processamento algoritmo programa hardware software',
    href: '/curso/python/modulos/m00/unidades/m00-u01/aulas/m00-u01-l01/',
    moduleId: 'M00',
    specializationId: null,
    technologies: ['Python', 'Linux'],
    hours: 3,
  },
  {
    id: 'M00.U01.L02',
    kind: 'lesson',
    title: 'Pensamento computacional',
    subtitle: 'Módulo 0 · 3h',
    text: 'decomposição abstração reconhecimento de padrões algoritmos',
    href: '/curso/python/modulos/m00/unidades/m00-u01/aulas/m00-u01-l02/',
    moduleId: 'M00',
    specializationId: null,
    technologies: ['Python'],
    hours: 3,
  },
  {
    id: 'M01',
    kind: 'module',
    title: 'Linux, Terminal, Ambiente de Desenvolvimento e Git',
    subtitle: 'Módulo 1 · 60h',
    text: 'Linux terminal ambiente desenvolvimento Git',
    href: '/curso/python/modulos/m01/',
    moduleId: 'M01',
    specializationId: null,
    technologies: ['Linux', 'Git', 'Bash'],
    hours: 60,
  },
  {
    id: 'E01',
    kind: 'specialization',
    title: 'Ciência de Dados e Computação Científica',
    subtitle: 'Especialização · 180h',
    text: 'NumPy Pandas visualização estatística SciPy',
    href: '/curso/python/especializacoes/e01/',
    moduleId: null,
    specializationId: 'E01',
    technologies: ['Python', 'NumPy', 'Pandas'],
    hours: 180,
  },
];

describe('Search', () => {
  describe('normalize', () => {
    it('should remove accents', () => {
      expect(normalize('computação')).toBe('computacao');
      expect(normalize('análise')).toBe('analise');
    });

    it('should convert to lowercase', () => {
      expect(normalize('COMPUTAÇÃO')).toBe('computacao');
    });

    it('should replace non-alphanumeric with spaces', () => {
      expect(normalize('hello-world')).toBe('hello world');
      expect(normalize('hello_world')).toBe('hello world');
    });

    it('should trim whitespace', () => {
      expect(normalize('  hello  ')).toBe('hello');
    });
  });

  describe('scoreEntry', () => {
    it('should return 0 for empty query', () => {
      expect(scoreEntry(mockEntries[0], '')).toBe(0);
    });

    it('should return 0 for non-matching query', () => {
      expect(scoreEntry(mockEntries[0], 'javascript')).toBe(0);
    });

    it('should score title matches higher', () => {
      const titleScore = scoreEntry(mockEntries[0], 'computação');
      const textScore = scoreEntry(mockEntries[1], 'computação');
      expect(titleScore).toBeGreaterThan(textScore);
    });

    it('should score exact title match highest', () => {
      const exactScore = scoreEntry(mockEntries[0], 'o que é computação');
      const partialScore = scoreEntry(mockEntries[0], 'computação');
      expect(exactScore).toBeGreaterThan(partialScore);
    });

    it('should score technology matches', () => {
      const techScore = scoreEntry(mockEntries[0], 'python');
      expect(techScore).toBeGreaterThan(0);
    });

    it('should require all tokens to match', () => {
      expect(scoreEntry(mockEntries[0], 'computação dados')).toBeGreaterThan(0);
      expect(scoreEntry(mockEntries[0], 'computação javascript')).toBe(0);
    });
  });

  describe('filterEntries', () => {
    it('should filter by query', () => {
      const results = filterEntries(mockEntries, { query: 'computação' });
      // Both M00.U01.L01 and M00.U01.L02 contain 'computação' in text
      expect(results.length).toBe(2);
      expect(results.some(r => r.entry.id === 'M00.U01.L01')).toBe(true);
    });

    it('should filter by moduleId', () => {
      const results = filterEntries(mockEntries, { moduleId: 'M00' });
      expect(results.length).toBe(2);
      expect(results.every(r => r.entry.moduleId === 'M00')).toBe(true);
    });

    it('should filter by specializationId', () => {
      const results = filterEntries(mockEntries, { specializationId: 'E01' });
      expect(results.length).toBe(1);
      expect(results[0].entry.specializationId).toBe('E01');
    });

    it('should filter by technology', () => {
      const results = filterEntries(mockEntries, { technology: 'Git' });
      expect(results.length).toBe(1);
      expect(results[0].entry.technologies).toContain('Git');
    });

    it('should sort by score descending', () => {
      const results = filterEntries(mockEntries, { query: 'computação' });
      expect(results.length).toBeGreaterThan(0);
      for (let i = 1; i < results.length; i++) {
        expect(results[i].score).toBeLessThanOrEqual(results[i - 1].score);
      }
    });

    it('should return empty for no matches', () => {
      const results = filterEntries(mockEntries, { query: 'nonexistent' });
      expect(results.length).toBe(0);
    });
  });

  describe('snippet', () => {
    it('should return truncated text for empty query', () => {
      const text = 'This is a long text that should be truncated';
      const result = snippet(text, '', 20);
      expect(result).toBe('This is a long text …');
    });

    it('should highlight query terms', () => {
      const text = 'computação e dados são importantes';
      const result = snippet(text, 'computação', 50);
      expect(result).toContain('computação');
    });

    it('should show context around match', () => {
      const text = 'a b c d e f g h i j k l m n o p q r s t u v w x y z';
      const result = snippet(text, 'm', 10);
      expect(result).toContain('m');
    });
  });

  describe('highlight', () => {
    it('should wrap matches in mark tags', () => {
      const text = 'computação e dados';
      const result = highlight(text, 'computação');
      expect(result).toBe('<mark>computação</mark> e dados');
    });

    it('should handle multiple tokens', () => {
      const text = 'computação e dados';
      const result = highlight(text, 'computação dados');
      expect(result).toBe('<mark>computação</mark> e <mark>dados</mark>');
    });

    it('should be case insensitive', () => {
      const text = 'computação e dados';
      const result = highlight(text, 'COMPUTAÇÃO');
      expect(result).toBe('<mark>computação</mark> e dados');
    });

    it('should return original text for empty query', () => {
      const text = 'computação e dados';
      const result = highlight(text, '');
      expect(result).toBe(text);
    });
  });

  describe('KIND_LABEL', () => {
    it('should have correct labels', () => {
      expect(KIND_LABEL.lesson).toBe('Aula');
      expect(KIND_LABEL.unit).toBe('Unidade');
      expect(KIND_LABEL.module).toBe('Módulo');
      expect(KIND_LABEL.project).toBe('Projeto integrador');
      expect(KIND_LABEL.specialization).toBe('Especialização');
    });
  });
});