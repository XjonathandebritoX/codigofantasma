import type { LessonStatus, ProgressState, CurriculumHours } from '../curriculum/types';

export const STORAGE_KEY = 'codigofantasma.progress.v1';
export const STORAGE_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ProgressStats {
  totalHours: number;
  completedHours: number;
  percent: number;
  lessonsCompleted: number;
  lessonsInProgress: number;
  lessonsTotal: number;
  projectsCompleted: number;
  projectsTotal: number;
  modules: {
    id: string;
    name: string;
    completed: number;
    inProgress: number;
    total: number;
    hoursCompleted: number;
    percent: number;
  }[];
  specializations: {
    id: string;
    name: string;
    completed: number;
    inProgress: number;
    total: number;
    hoursCompleted: number;
    percent: number;
  }[];
}

const VALID_STATUS: LessonStatus[] = ['not-started', 'in-progress', 'completed'];

export function createEmptyState(): ProgressState {
  return {
    version: STORAGE_VERSION,
    lessons: {},
    projects: {},
    specializations: {},
    lastVisited: null,
    recent: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sanitizeState(input: unknown): ProgressState {
  const state = createEmptyState();
  if (!isRecord(input)) return state;

  const readEntries = (value: unknown): Record<string, { status: LessonStatus; updatedAt: string }> => {
    const entries: Record<string, { status: LessonStatus; updatedAt: string }> = {};
    if (!isRecord(value)) return entries;
    for (const [id, entry] of Object.entries(value)) {
      if (!/^[a-zA-Z0-9_.-]{2,100}$/.test(id)) continue;
      if (!isRecord(entry)) continue;
      const status = entry.status;
      if (typeof status !== 'string' || !VALID_STATUS.includes(status as LessonStatus)) continue;
      const updatedAt =
        typeof entry.updatedAt === 'string' && !Number.isNaN(Date.parse(entry.updatedAt))
          ? entry.updatedAt
          : new Date(0).toISOString();
      entries[id] = { status: status as LessonStatus, updatedAt };
    }
    return entries;
  };

  state.lessons = readEntries(input.lessons);
  state.projects = readEntries(input.projects);
  state.specializations = readEntries(input.specializations);
  state.lastVisited = typeof input.lastVisited === 'string' ? input.lastVisited : null;
  state.recent = Array.isArray(input.recent)
    ? input.recent.filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9_.-]{2,100}$/.test(id)).slice(0, 8)
    : [];

  return state;
}

function clone(state: ProgressState): ProgressState {
  return {
    version: STORAGE_VERSION,
    lessons: { ...state.lessons },
    projects: { ...state.projects },
    specializations: { ...state.specializations },
    lastVisited: state.lastVisited,
    recent: [...state.recent],
  };
}

type Listener = (state: ProgressState) => void;

export class ProgressStore {
  private state: ProgressState;
  private listeners = new Set<Listener>();

  constructor(
    private readonly storage: StorageLike,
    private readonly now: () => string = () => new Date().toISOString(),
  ) {
    this.state = this.load();
  }

  private load(): ProgressState {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      return sanitizeState(JSON.parse(raw));
    } catch {
      return createEmptyState();
    }
  }

  private persist(): void {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      /* armazenamento indisponível (modo privado, cota) */
    }
  }

  private emit(): void {
    const snapshot = this.snapshot();
    for (const listener of this.listeners) listener(snapshot);
  }

  snapshot(): ProgressState {
    return clone(this.state);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  refresh(): void {
    this.state = this.load();
    this.emit();
  }

  statusOf(kind: 'lesson' | 'project' | 'specialization', id: string): LessonStatus {
    const collection = kind === 'lesson' ? this.state.lessons : kind === 'project' ? this.state.projects : this.state.specializations;
    return collection[id]?.status ?? 'not-started';
  }

  setStatus(kind: 'lesson' | 'project' | 'specialization', id: string, status: LessonStatus): void {
    if (!VALID_STATUS.includes(status)) return;
    const collection = kind === 'lesson' ? this.state.lessons : kind === 'project' ? this.state.projects : this.state.specializations;
    if (status === 'not-started') {
      delete collection[id];
    } else {
      collection[id] = { status, updatedAt: this.now() };
    }
    this.persist();
    this.emit();
  }

  markVisited(id: string): void {
    this.state.lastVisited = id;
    this.state.recent = [id, ...this.state.recent.filter((item) => item !== id)].slice(0, 8);
    this.persist();
    this.emit();
  }

  clear(): void {
    this.state = createEmptyState();
    try {
      this.storage.removeItem(STORAGE_KEY);
    } catch {
      /* ignora */
    }
    this.emit();
  }

  exportJson(): string {
    const payload = {
      app: 'codigofantasma',
      kind: 'progress-backup',
      version: STORAGE_VERSION,
      exportedAt: this.now(),
      progress: this.state,
    };
    return `${JSON.stringify(payload, null, 2)}\n`;
  }

  importJson(text: string): { ok: true; state: ProgressState } | { ok: false; error: string } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, error: 'O arquivo não é um JSON válido.' };
    }
    if (!isRecord(parsed)) return { ok: false, error: 'Estrutura de backup inválida.' };
    const candidate = isRecord(parsed.progress) ? parsed.progress : parsed;
    if (!isRecord(candidate) || (!('lessons' in candidate) && !('projects' in candidate) && !('specializations' in candidate))) {
      return { ok: false, error: 'O arquivo não parece ser um backup de progresso do #CódigoFantasma.' };
    }
    const state = sanitizeState(candidate);
    const knownEntries = Object.keys(state.lessons).length + Object.keys(state.projects).length + Object.keys(state.specializations).length;
    if (knownEntries === 0 && !state.lastVisited) {
      return { ok: false, error: 'O backup não contém nenhum progresso registrado.' };
    }
    this.state = state;
    this.persist();
    this.emit();
    return { ok: true, state: this.snapshot() };
  }

  stats(curriculum: CurriculumHours): ProgressStats {
    const lessonsCompleted = curriculum.lessons.filter(
      (lesson) => this.statusOf('lesson', lesson.id) === 'completed',
    );
    const lessonsInProgress = curriculum.lessons.filter(
      (lesson) => this.statusOf('lesson', lesson.id) === 'in-progress',
    );
    const projectsCompleted = curriculum.projects.filter(
      (project) => this.statusOf('project', project.id) === 'completed',
    );

    const completedHours =
      lessonsCompleted.reduce((total, lesson) => total + lesson.hours, 0) +
      projectsCompleted.reduce((total, project) => total + project.hours, 0);

    // Module stats
    const moduleMap = new Map<string, { name: string; lessons: typeof curriculum.lessons; projects: typeof curriculum.projects }>();
    for (const lesson of curriculum.lessons) {
      const existing = moduleMap.get(lesson.moduleId) ?? { name: lesson.moduleId, lessons: [], projects: [] };
      existing.lessons.push(lesson);
      moduleMap.set(lesson.moduleId, existing);
    }
    for (const project of curriculum.projects) {
      // Projects don't have moduleId in current structure, skip for now
    }

    const modules = Array.from(moduleMap.entries()).map(([id, data]) => {
      const completed = data.lessons.filter((lesson) => this.statusOf('lesson', lesson.id) === 'completed');
      const inProgress = data.lessons.filter((lesson) => this.statusOf('lesson', lesson.id) === 'in-progress');
      const hoursCompleted = completed.reduce((total, lesson) => total + lesson.hours, 0);
      const moduleHours = data.lessons.reduce((total, lesson) => total + lesson.hours, 0);
      return {
        id,
        name: data.name,
        completed: completed.length,
        inProgress: inProgress.length,
        total: data.lessons.length,
        hoursCompleted,
        percent: moduleHours === 0 ? 0 : Math.round((hoursCompleted / moduleHours) * 100),
      };
    });

    // Specialization stats
    const specMap = new Map<string, { name: string; lessons: typeof curriculum.lessons }>();
    for (const lesson of curriculum.lessons) {
      if (lesson.specializationId) {
        const existing = specMap.get(lesson.specializationId) ?? { name: lesson.specializationId, lessons: [] };
        existing.lessons.push(lesson);
        specMap.set(lesson.specializationId, existing);
      }
    }

    const specializations = Array.from(specMap.entries()).map(([id, data]) => {
      const completed = data.lessons.filter((lesson) => this.statusOf('lesson', lesson.id) === 'completed');
      const inProgress = data.lessons.filter((lesson) => this.statusOf('lesson', lesson.id) === 'in-progress');
      const hoursCompleted = completed.reduce((total, lesson) => total + lesson.hours, 0);
      const specHours = data.lessons.reduce((total, lesson) => total + lesson.hours, 0);
      return {
        id,
        name: data.name,
        completed: completed.length,
        inProgress: inProgress.length,
        total: data.lessons.length,
        hoursCompleted,
        percent: specHours === 0 ? 0 : Math.round((hoursCompleted / specHours) * 100),
      };
    });

    return {
      totalHours: curriculum.totalHours,
      completedHours,
      percent: curriculum.totalHours === 0 ? 0 : Math.min(100, Math.round((completedHours / curriculum.totalHours) * 100)),
      lessonsCompleted: lessonsCompleted.length,
      lessonsInProgress: lessonsInProgress.length,
      lessonsTotal: curriculum.lessons.length,
      projectsCompleted: projectsCompleted.length,
      projectsTotal: curriculum.projects.length,
      modules,
      specializations,
    };
  }
}