/**
 * Tipos de dados curriculares do #CódigoFantasma — Python para todos.
 *
 * Gerado a partir do PYTHON_ATLAS_Formacao_Integral.docx.
 * Este arquivo descreve o formato estruturado produzido pelo parser e consumido pela plataforma.
 * Nunca edite os arquivos gerados em `src/data/*.generated.json` à mão.
 */

export type ResourceKind =
  | 'playlist'
  | 'video'
  | 'course'
  | 'docs'
  | 'book'
  | 'repo'
  | 'tool'
  | 'community'
  | 'practice';

export interface Resource {
  /** Rótulo editorial exibido na interface. */
  label: string;
  /** URL absoluta. */
  url: string;
  /** Identificador da referência no bloco de links. */
  ref?: string;
  /** Tipo do recurso, usado para ícones e filtros. */
  kind: ResourceKind;
  /** Domínio legível (ex.: python.org). */
  domain: string;
}

export type LessonStatus = 'not-started' | 'in-progress' | 'completed';

export interface Lesson {
  /** Identificador estável usado em URLs e no progresso local. */
  id: string;
  /** Código do módulo (ex.: M00). */
  moduleId: string;
  /** Código da unidade (ex.: M00.U01). */
  unitId: string;
  /** Número da aula dentro da unidade. */
  number: number;
  /** Título original da aula. */
  title: string;
  /** Slug para URLs. */
  slug: string;
  /** Carga horária estimada em horas. */
  hours: number;
  /** Objetivo de aprendizagem. */
  objective: string;
  /** Pré-requisitos. */
  prerequisites: string;
  /** Tecnologias e ferramentas. */
  technologies: string[];
  /** Tópicos abordados. */
  topics: string[];
  /** Conteúdo teórico completo (Markdown). */
  content: string;
  /** Exemplos de código. */
  examples: CodeExample[];
  /** Exercícios e laboratórios. */
  exercises: Exercise[];
  /** Referências técnicas. */
  references: Resource[];
  /** Glossário. */
  glossary: GlossaryEntry[];
  /** Resumo técnico. */
  summary: string;
  /** Posição curricular absoluta (1-820). */
  position: number;
  /** Caminho relativo da página da aula. */
  href: string;
}

export interface CodeExample {
  title: string;
  language: string;
  code: string;
  explanation: string;
  expectedOutput?: string;
}

export interface Exercise {
  id: string;
  title: string;
  description: string;
  difficulty: 'basic' | 'intermediate' | 'advanced';
  type: 'guided' | 'independent' | 'challenge';
  starterCode?: string;
  solution?: string;
  tests?: string[];
}

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export interface Unit {
  /** Identificador estável (ex.: M00.U01). */
  id: string;
  /** Código do módulo pai. */
  moduleId: string;
  /** Número da unidade dentro do módulo. */
  number: number;
  /** Título original da unidade. */
  title: string;
  /** Slug para URLs. */
  slug: string;
  /** Carga horária total da unidade. */
  hours: number;
  /** Objetivo da unidade. */
  objective: string;
  /** Lista de aulas. */
  lessons: Lesson[];
  /** Posição curricular da primeira aula. */
  startPosition: number;
  /** Caminho relativo da página da unidade. */
  href: string;
}

export interface Module {
  /** Identificador estável (ex.: M00). */
  id: string;
  /** Número do módulo (0-16). */
  number: number;
  /** Nome completo do módulo. */
  name: string;
  /** Slug para URLs. */
  slug: string;
  /** Carga horária total do módulo. */
  hours: number;
  /** Objetivo de aprendizagem do módulo. */
  objective: string;
  /** Pré-requisitos do módulo. */
  prerequisites: string;
  /** Tecnologias principais. */
  technologies: string[];
  /** Lista de unidades. */
  units: Unit[];
  /** Lista de todas as aulas (plana). */
  lessons: Lesson[];
  /** Posição curricular da primeira aula. */
  startPosition: number;
  /** Caminho relativo da página do módulo. */
  href: string;
}

export interface Specialization {
  /** Identificador estável (ex.: E01). */
  id: string;
  /** Nome da especialização. */
  name: string;
  /** Slug para URLs. */
  slug: string;
  /** Carga horária total. */
  hours: number;
  /** Descrição. */
  description: string;
  /** Pré-requisitos. */
  prerequisites: string;
  /** Tecnologias principais. */
  technologies: string[];
  /** Lista de unidades. */
  units: SpecializationUnit[];
  /** Lista de todas as aulas (plana). */
  lessons: SpecializationLesson[];
  /** Caminho relativo da página da especialização. */
  href: string;
}

export interface SpecializationUnit {
  id: string;
  specializationId: string;
  number: number;
  title: string;
  slug: string;
  hours: number;
  objective: string;
  lessons: SpecializationLesson[];
  startPosition: number;
  href: string;
}

export interface SpecializationLesson {
  id: string;
  specializationId: string;
  unitId: string;
  number: number;
  title: string;
  slug: string;
  hours: number;
  objective: string;
  prerequisites: string;
  technologies: string[];
  topics: string[];
  content: string;
  examples: CodeExample[];
  exercises: Exercise[];
  references: Resource[];
  glossary: GlossaryEntry[];
  summary: string;
  position: number;
  href: string;
}

export interface IntegratorProject {
  id: string;
  name: string;
  title: string;
  slug: string;
  moduleId: string;
  hours: number;
  description: string;
  requirements: string[];
  deliverables: string[];
  rubric: RubricCriterion[];
  passingScore: number;
  href: string;
}

export interface RubricCriterion {
  name: string;
  weight: number;
  description: string;
}

export interface CourseMeta {
  title: string;
  subtitle: string;
  version: string;
  totalHours: number;
  coreHours: number;
  specializationHours: number;
  moduleCount: number;
  specializationCount: number;
  unitCount: number;
  lessonCount: number;
  language: string;
  license: string;
}

export interface Curriculum {
  meta: CourseMeta;
  modules: Module[];
  specializations: Specialization[];
  projects: IntegratorProject[];
}

export interface ProgressEntry {
  status: LessonStatus;
  updatedAt: string;
}

export interface ProgressState {
  version: number;
  lessons: Record<string, ProgressEntry>;
  projects: Record<string, ProgressEntry>;
  specializations: Record<string, ProgressEntry>;
  lastVisited: string | null;
  recent: string[];
  exportedAt?: string;
}

export interface CurriculumHours {
  totalHours: number;
  coreHours: number;
  specializationHours: number;
  lessons: { id: string; hours: number; moduleId: string; unitId: string; specializationId?: string }[];
  projects: { id: string; hours: number }[];
}

export interface SearchKind {
  lesson: 'lesson';
  unit: 'unit';
  module: 'module';
  project: 'project';
  specialization: 'specialization';
}

export interface SearchEntry {
  id: string;
  kind: keyof SearchKind;
  title: string;
  subtitle: string;
  text: string;
  href: string;
  moduleId: string | null;
  specializationId: string | null;
  technologies: string[];
  hours: number | null;
}

export interface SearchFilters {
  query?: string;
  moduleId?: string | null;
  specializationId?: string | null;
  technology?: string | null;
  status?: LessonStatus | 'all';
}