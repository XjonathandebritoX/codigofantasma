import { describe, it, expect, beforeEach } from 'vitest';
import { ProgressStore, sanitizeState, createEmptyState } from '../src/lib/progress/store';
import type { ProgressState, CurriculumHours, LessonStatus } from '../src/lib/curriculum/types';

describe('Progress Store', () => {
  let store: ProgressStore;
  const mockStorage: Storage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };

  beforeEach(() => {
    store = new ProgressStore(mockStorage);
  });

  it('should create empty state', () => {
    const state = createEmptyState();
    expect(state.version).toBe(1);
    expect(state.lessons).toEqual({});
    expect(state.projects).toEqual({});
    expect(state.specializations).toEqual({});
    expect(state.lastVisited).toBeNull();
    expect(state.recent).toEqual([]);
  });

  it('should sanitize valid state', () => {
    const input = {
      version: 1,
      lessons: {
        'M00.U01.L01': { status: 'completed' as LessonStatus, updatedAt: '2024-01-01T00:00:00.000Z' },
      },
      projects: {
        'pi-00': { status: 'in-progress' as LessonStatus, updatedAt: '2024-01-01T00:00:00.000Z' },
      },
      specializations: {},
      lastVisited: 'M00.U01.L01',
      recent: ['M00.U01.L01'],
    };

    const state = sanitizeState(input);
    expect(state.lessons['M00.U01.L01'].status).toBe('completed');
    expect(state.projects['pi-00'].status).toBe('in-progress');
  });

  it('should sanitize invalid state', () => {
    const input = {
      version: 1,
      lessons: {
        'invalid id': { status: 'completed', updatedAt: '2024-01-01T00:00:00.000Z' }, // space makes it invalid
        'M00.U01.L01': { status: 'invalid-status', updatedAt: '2024-01-01T00:00:00.000Z' },
      },
      projects: {},
      specializations: {},
    };

    const state = sanitizeState(input);
    expect(state.lessons).toEqual({});
    expect(state.projects).toEqual({});
  });

  it('should handle null input', () => {
    const state = sanitizeState(null);
    expect(state).toEqual(createEmptyState());
  });

  it('should set and get lesson status', () => {
    store.setStatus('lesson', 'M00.U01.L01', 'completed');
    expect(store.statusOf('lesson', 'M00.U01.L01')).toBe('completed');
  });

  it('should set and get project status', () => {
    store.setStatus('project', 'pi-00', 'in-progress');
    expect(store.statusOf('project', 'pi-00')).toBe('in-progress');
  });

  it('should set and get specialization status', () => {
    store.setStatus('specialization', 'E01', 'completed');
    expect(store.statusOf('specialization', 'E01')).toBe('completed');
  });

  it('should remove status when set to not-started', () => {
    store.setStatus('lesson', 'M00.U01.L01', 'completed');
    store.setStatus('lesson', 'M00.U01.L01', 'not-started');
    expect(store.statusOf('lesson', 'M00.U01.L01')).toBe('not-started');
  });

  it('should mark lesson as visited', () => {
    store.markVisited('M00.U01.L01');
    const state = store.snapshot();
    expect(state.lastVisited).toBe('M00.U01.L01');
    expect(state.recent).toContain('M00.U01.L01');
  });

  it('should limit recent to 8 items', () => {
    for (let i = 0; i < 10; i++) {
      store.markVisited(`lesson-${i}`);
    }
    const state = store.snapshot();
    expect(state.recent).toHaveLength(8);
    expect(state.recent[0]).toBe('lesson-9');
  });

  it('should export JSON', () => {
    store.setStatus('lesson', 'M00.U01.L01', 'completed');
    const json = store.exportJson();
    const parsed = JSON.parse(json);
    expect(parsed.app).toBe('codigofantasma');
    expect(parsed.kind).toBe('progress-backup');
    expect(parsed.progress.lessons['M00.U01.L01'].status).toBe('completed');
  });

  it('should import valid JSON', () => {
    const json = JSON.stringify({
      app: 'codigofantasma',
      kind: 'progress-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      progress: {
        version: 1,
        lessons: { 'M00.U01.L01': { status: 'completed', updatedAt: '2024-01-01T00:00:00.000Z' } },
        projects: {},
        specializations: {},
        lastVisited: null,
        recent: [],
      },
    });

    const result = store.importJson(json);
    expect(result.ok).toBe(true);
    expect(store.statusOf('lesson', 'M00.U01.L01')).toBe('completed');
  });

  it('should reject invalid JSON', () => {
    const result = store.importJson('invalid json');
    expect(result.ok).toBe(false);
  });

  it('should reject invalid backup structure', () => {
    const result = store.importJson('{}');
    expect(result.ok).toBe(false);
  });

  it('should calculate stats correctly', () => {
    const curriculum: CurriculumHours = {
      totalHours: 100,
      coreHours: 60,
      specializationHours: 40,
      lessons: [
        { id: 'M00.U01.L01', hours: 10, moduleId: 'M00', unitId: 'M00.U01' },
        { id: 'M00.U01.L02', hours: 10, moduleId: 'M00', unitId: 'M00.U01' },
        { id: 'E01.U01.L01', hours: 20, moduleId: 'E01', unitId: 'E01.U01', specializationId: 'E01' },
      ],
      projects: [
        { id: 'pi-00', hours: 10 },
      ],
    };

    store.setStatus('lesson', 'M00.U01.L01', 'completed');
    store.setStatus('lesson', 'M00.U01.L02', 'in-progress');
    store.setStatus('project', 'pi-00', 'completed');

    const stats = store.stats(curriculum);
    expect(stats.totalHours).toBe(100);
    expect(stats.completedHours).toBe(20); // 10 + 10
    expect(stats.percent).toBe(20);
    expect(stats.lessonsCompleted).toBe(1);
    expect(stats.lessonsInProgress).toBe(1);
    expect(stats.lessonsTotal).toBe(3);
    expect(stats.projectsCompleted).toBe(1);
    expect(stats.projectsTotal).toBe(1);
  });
});