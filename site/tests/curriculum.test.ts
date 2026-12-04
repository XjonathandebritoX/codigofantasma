import { describe, it, expect } from 'vitest';
import { getCurriculum, getModule, getUnit, getLesson, getSpecialization, getProject, getPreviousLesson, getNextLesson, formatHours } from '../src/lib/curriculum/load';

describe('Curriculum Loader', () => {
  const curriculum = getCurriculum();

  it('should load curriculum with correct meta', () => {
    expect(curriculum.meta.title).toBe('#CódigoFantasma — Python para todos');
    expect(curriculum.meta.moduleCount).toBe(17);
    expect(curriculum.meta.specializationCount).toBe(14);
    expect(curriculum.meta.lessonCount).toBe(820);
    expect(curriculum.meta.unitCount).toBe(207);
    expect(curriculum.meta.totalHours).toBe(3415);
  });

  it('should have 17 modules', () => {
    expect(curriculum.modules).toHaveLength(17);
  });

  it('should have 14 specializations', () => {
    expect(curriculum.specializations).toHaveLength(14);
  });

  it('should have correct module IDs', () => {
    const moduleIds = curriculum.modules.map(m => m.id);
    for (let i = 0; i < 17; i++) {
      expect(moduleIds).toContain(`M${i.toString().padStart(2, '0')}`);
    }
  });

  it('should have correct specialization IDs', () => {
    const specIds = curriculum.specializations.map(s => s.id);
    for (let i = 1; i <= 14; i++) {
      expect(specIds).toContain(`E${i.toString().padStart(2, '0')}`);
    }
  });

  it('should get module by ID', () => {
    const module = getModule('M00');
    expect(module).not.toBeNull();
    expect(module?.id).toBe('M00');
    expect(module?.name).toBe('Ciência da Computação, Lógica e Algoritmos');
  });

  it('should return null for invalid module ID', () => {
    const module = getModule('INVALID');
    expect(module).toBeNull();
  });

  it('should get unit by ID', () => {
    const unit = getUnit('M00.U01');
    expect(unit).not.toBeNull();
    expect(unit?.id).toBe('M00.U01');
  });

  it('should get lesson by ID', () => {
    const result = getLesson('M00.U01.L01');
    expect(result).not.toBeNull();
    expect(result?.lesson.id).toBe('M00.U01.L01');
    expect(result?.module?.id).toBe('M00');
  });

  it('should get specialization lesson by ID', () => {
    const result = getLesson('E01.U01.L01');
    expect(result).not.toBeNull();
    expect(result?.lesson.id).toBe('E01.U01.L01');
    expect(result?.specialization?.id).toBe('E01');
  });

  it('should return null for invalid lesson ID', () => {
    const result = getLesson('INVALID');
    expect(result).toBeNull();
  });

  it('should get specialization by ID', () => {
    const spec = getSpecialization('E01');
    expect(spec).not.toBeNull();
    expect(spec?.id).toBe('E01');
    expect(spec?.name).toBe('Ciência de Dados e Computação Científica');
  });

  it('should get project by ID', () => {
    const project = getProject('pi-00');
    expect(project).not.toBeNull();
    expect(project?.id).toBe('pi-00');
  });

  it('should get previous lesson', () => {
    const prev = getPreviousLesson('M00.U01.L02');
    expect(prev).not.toBeNull();
    expect(prev?.id).toBe('M00.U01.L01');
  });

  it('should return null for first lesson previous', () => {
    const prev = getPreviousLesson('M00.U01.L01');
    expect(prev).toBeNull();
  });

  it('should get next lesson', () => {
    const next = getNextLesson('M00.U01.L01');
    expect(next).not.toBeNull();
    expect(next?.id).toBe('M00.U01.L02');
  });

  it('should return null for last lesson next', () => {
    const next = getNextLesson('E14.U03.L04');
    expect(next).toBeNull();
  });

  it('should format hours correctly', () => {
    expect(formatHours(1)).toBe('1h');
    expect(formatHours(100)).toBe('100h');
    expect(formatHours(3415)).toBe('3.415h');
  });
});