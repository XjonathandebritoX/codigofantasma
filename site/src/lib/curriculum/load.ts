import curriculumData from '../../../data/curriculum.generated.json';
import hoursData from '../../../data/progress.generated.json';
import searchIndexData from '../../../data/search-index.generated.json';
import type { Curriculum, CurriculumHours } from './types';

const curriculum: Curriculum = curriculumData as Curriculum;
const hours: CurriculumHours = hoursData as CurriculumHours;
const searchIndex = searchIndexData;

export function getCurriculum(): Curriculum {
  return curriculum;
}

export function getCurriculumHours(): CurriculumHours {
  return hours;
}

export function getSearchIndex() {
  return searchIndex;
}

export function getModule(moduleId: string) {
  return curriculum.modules.find(m => m.id === moduleId) ?? null;
}

export function getUnit(unitId: string) {
  for (const module of curriculum.modules) {
    const unit = module.units.find(u => u.id === unitId);
    if (unit) return unit;
  }
  for (const spec of curriculum.specializations) {
    const unit = spec.units.find(u => u.id === unitId);
    if (unit) return unit;
  }
  return null;
}

export function getLesson(lessonId: string) {
  for (const module of curriculum.modules) {
    const lesson = module.lessons.find(l => l.id === lessonId);
    if (lesson) return { lesson, module, specialization: null as const };
  }
  for (const spec of curriculum.specializations) {
    const lesson = spec.lessons.find(l => l.id === lessonId);
    if (lesson) return { lesson, module: null, specialization: spec };
  }
  return null;
}

export function getSpecialization(specId: string) {
  return curriculum.specializations.find(s => s.id === specId) ?? null;
}

export function getProject(projectId: string) {
  return curriculum.projects.find(p => p.id === projectId) ?? null;
}

export function getLessonsByModule(moduleId: string) {
  const module = curriculum.modules.find(m => m.id === moduleId);
  return module?.lessons ?? [];
}

export function getLessonsBySpecialization(specId: string) {
  const spec = curriculum.specializations.find(s => s.id === specId);
  return spec?.lessons ?? [];
}

export function getPreviousLesson(lessonId: string) {
  let found = false;
  let prev: typeof curriculum.modules[0].lessons[0] | null = null;
  
  for (const module of curriculum.modules) {
    for (const lesson of module.lessons) {
      if (lesson.id === lessonId) {
        return prev;
      }
      prev = lesson;
    }
  }
  
  for (const spec of curriculum.specializations) {
    for (const lesson of spec.lessons) {
      if (lesson.id === lessonId) {
        return prev;
      }
      prev = lesson;
    }
  }
  
  return null;
}

export function getNextLesson(lessonId: string) {
  let found = false;
  
  for (const module of curriculum.modules) {
    for (const lesson of module.lessons) {
      if (found) return lesson;
      if (lesson.id === lessonId) found = true;
    }
  }
  
  for (const spec of curriculum.specializations) {
    for (const lesson of spec.lessons) {
      if (found) return lesson;
      if (lesson.id === lessonId) found = true;
    }
  }
  
  return null;
}

export function formatHours(hours: number): string {
  return `${hours.toLocaleString('pt-BR')}h`;
}

export function formatHoursDecimal(hours: number): string {
  if (Number.isInteger(hours)) return `${hours}h`;
  return `${hours}h`;
}