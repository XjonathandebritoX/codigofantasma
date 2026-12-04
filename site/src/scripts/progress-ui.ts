/**
 * UI de Progresso — #CódigoFantasma
 * Controles de marcação de aula, unidade, módulo como concluída.
 */

import { progressStore, curriculumHours } from '../lib/progress/browser';
import { getLesson, getModule, getUnit, getNextLesson, getPreviousLesson } from '../lib/curriculum/load';

interface LessonProgressElements {
  statusGroup: HTMLElement | null;
  prevLink: HTMLAnchorElement | null;
  nextLink: HTMLAnchorElement | null;
  progressBar: HTMLElement | null;
  progressText: HTMLElement | null;
}

function findProgressElements(): LessonProgressElements {
  return {
    statusGroup: document.querySelector('[data-lesson-status]'),
    prevLink: document.querySelector('[data-nav-prev]'),
    nextLink: document.querySelector('[data-nav-next]'),
    progressBar: document.querySelector('[data-progress-bar]'),
    progressText: document.querySelector('[data-progress-text]'),
  };
}

function updateProgressUI(lessonId: string): void {
  const store = progressStore();
  const curriculum = curriculumHours();
  const lessonData = getLesson(lessonId);
  
  if (!lessonData) return;
  
  const { lesson } = lessonData;
  const elements = findProgressElements();
  const status = store.statusOf('lesson', lesson.id);
  
  // Update status group
  if (elements.statusGroup) {
    const inputs = elements.statusGroup.querySelectorAll<HTMLInputElement>('input[name="lesson-status"]');
    inputs.forEach((input) => {
      input.checked = input.value === status;
    });
  }
  
  // Update progress bar for module
  if (elements.progressBar && elements.progressText) {
    const moduleLessons = curriculum.lessons.filter(l => l.moduleId === lesson.moduleId);
    const completed = moduleLessons.filter(l => store.statusOf('lesson', l.id) === 'completed').length;
    const total = moduleLessons.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    elements.progressBar.style.width = `${percent}%`;
    elements.progressText.textContent = `${completed} de ${total} aulas (${percent}%)`;
  }
  
  // Update prev/next links with status indicators
  const prev = getPreviousLesson(lesson.id);
  const next = getNextLesson(lesson.id);
  
  if (elements.prevLink && prev) {
    const prevStatus = store.statusOf('lesson', prev.id);
    elements.prevLink.href = prev.lesson.href;
    const statusEl = elements.prevLink.querySelector('[data-status]');
    if (statusEl) statusEl.textContent = prevStatus === 'completed' ? '✓' : '';
  }
  
  if (elements.nextLink && next) {
    const nextStatus = store.statusOf('lesson', next.id);
    elements.nextLink.href = next.lesson.href;
    const statusEl = elements.nextLink.querySelector('[data-status]');
    if (statusEl) statusEl.textContent = nextStatus === 'completed' ? '✓' : '';
  }
}

function bindStatusControls(lessonId: string): void {
  const store = progressStore();
  const statusGroup = document.querySelector('[data-lesson-status]');
  
  if (!statusGroup) return;
  
  const inputs = statusGroup.querySelectorAll<HTMLInputElement>('input[name="lesson-status"]');
  inputs.forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) {
        store.setStatus('lesson', lessonId, input.value as any);
        updateProgressUI(lessonId);
        announceProgressChange(lessonId, input.value);
      }
    });
  });
}

function announceProgressChange(lessonId: string, status: string): void {
  const announce = (window as any).announce;
  if (announce) {
    const messages: Record<string, string> = {
      'not-started': 'Aula marcada como não iniciada',
      'in-progress': 'Aula marcada como em andamento',
      'completed': 'Aula marcada como concluída',
    };
    announce(messages[status] || `Status da aula alterado para ${status}`);
  }
}

export function initProgressUI(): void {
  // Find lesson ID from page
  const lessonIdElement = document.querySelector('[data-lesson-id]');
  if (!lessonIdElement) return;
  
  const lessonId = lessonIdElement.getAttribute('data-lesson-id');
  if (!lessonId) return;
  
  // Mark as visited
  const store = progressStore();
  store.markVisited(lessonId);
  
  // Initial UI update
  updateProgressUI(lessonId);
  bindStatusControls(lessonId);
  
  // Listen for storage changes (other tabs)
  store.subscribe(() => {
    updateProgressUI(lessonId);
  });
}