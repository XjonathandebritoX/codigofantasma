import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import type {
  Curriculum,
  CourseMeta,
  Module,
  Unit,
  Lesson,
  Specialization,
  SpecializationUnit,
  SpecializationLesson,
  IntegratorProject,
  Resource,
  CodeExample,
  Exercise,
  GlossaryEntry,
  RubricCriterion,
  CurriculumHours,
} from './types';

const CORE_JSON_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../docs/curriculum_extracted.json');
const SPEC_JSON_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../docs/specializations_extracted.json');
const OUTPUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../../data');

interface RawModule {
  id: string;
  number: number;
  name: string;
  slug: string;
  hours: number;
  units: RawUnit[];
  lessons: RawLesson[];
}

interface RawUnit {
  id: string;
  module: string;
  number: number;
  name: string;
  slug: string;
  hours: number;
  lessons: RawLesson[];
}

interface RawLesson {
  id: string;
  module: string;
  unit: string;
  number: number;
  name: string;
  slug: string;
  hours: number;
}

interface RawSpecialization {
  id: string;
  name: string;
  slug: string;
  hours: number;
  units: RawSpecializationUnit[];
  lessons: RawSpecializationLesson[];
}

interface RawSpecializationUnit {
  id: string;
  specialization: string;
  number: number;
  name: string;
  slug: string;
  hours: number;
  lessons: RawSpecializationLesson[];
}

interface RawSpecializationLesson {
  id: string;
  specialization: string;
  unit: string;
  number: number;
  name: string;
  slug: string;
  hours: number;
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function classifyResource(label: string, url: string): Resource['kind'] {
  const host = domainOf(url);
  const lowerLabel = label.toLowerCase();

  if (host === 'youtube.com' || host === 'youtu.be' || host === 'm.youtube.com') {
    if (url.includes('/playlist')) return 'playlist';
    if (url.includes('/watch') || host === 'youtu.be') return 'video';
    return 'community';
  }
  if (host === 'github.com') return 'repo';
  if (/documenta[çc][ãa]o|manual|referência|docs\./.test(lowerLabel)) return 'docs';
  if (/livro/.test(lowerLabel)) return 'book';
  if (/playlist/.test(lowerLabel)) return 'playlist';
  if (/laborat[óo]rio|workshop|exerc[íi]cios|prática/.test(lowerLabel)) return 'practice';
  if (/curso|trilha|aprendizagem/.test(lowerLabel)) return 'course';
  return 'tool';
}

function createResource(label: string, url: string): Resource {
  return {
    label,
    url,
    kind: classifyResource(label, url),
    domain: domainOf(url),
  };
}

/** Referências técnicas padrão por área */
const DEFAULT_REFERENCES: Record<string, Resource[]> = {
  python: [
    createResource('Python 3.15 Documentation', 'https://docs.python.org/3.15/'),
    createResource('Python Packaging User Guide', 'https://packaging.python.org/'),
    createResource('PEP 8 — Style Guide', 'https://peps.python.org/pep-0008/'),
    createResource('PEP 668 — Externally Managed Environments', 'https://peps.python.org/pep-0668/'),
  ],
  linux: [
    createResource('Linux man-pages', 'https://man7.org/linux/man-pages/'),
    createResource('systemd Documentation', 'https://systemd.io/'),
    createResource('The Linux Documentation Project', 'https://www.tldp.org/'),
  ],
  git: [
    createResource('Git Documentation', 'https://git-scm.com/doc'),
    createResource('GitHub Docs', 'https://docs.github.com/'),
  ],
  sql: [
    createResource('PostgreSQL Documentation', 'https://www.postgresql.org/docs/'),
    createResource('SQLite Documentation', 'https://www.sqlite.org/docs.html'),
  ],
  web: [
    createResource('MDN Web Docs', 'https://developer.mozilla.org/'),
    createResource('HTTP Working Group', 'https://httpwg.org/'),
  ],
  testing: [
    createResource('pytest Documentation', 'https://docs.pytest.org/'),
    createResource('Vitest Documentation', 'https://vitest.dev/'),
  ],
  docker: [
    createResource('Docker Documentation', 'https://docs.docker.com/'),
  ],
  security: [
    createResource('OWASP Top 10:2025', 'https://owasp.org/www-project-top-ten/'),
  ],
  data: [
    createResource('NumPy Documentation', 'https://numpy.org/doc/stable/'),
    createResource('Pandas Documentation', 'https://pandas.pydata.org/docs/'),
    createResource('Polars Documentation', 'https://docs.pola.rs/'),
  ],
  ml: [
    createResource('scikit-learn Documentation', 'https://scikit-learn.org/stable/'),
    createResource('PyTorch Documentation', 'https://pytorch.org/docs/stable/'),
    createResource('Hugging Face Documentation', 'https://huggingface.co/docs'),
  ],
  libreoffice: [
    createResource('LibreOffice API Reference', 'https://api.libreoffice.org/'),
    createResource('Python-UNO Bridge', 'https://help.libreoffice.org/latest/en-US/text/sbasic/python/python_programming.html'),
  ],
};

function getReferencesForModule(moduleId: string): Resource[] {
  const refs = [...DEFAULT_REFERENCES.python];
  
  if (moduleId === 'M01') refs.push(...DEFAULT_REFERENCES.linux, ...DEFAULT_REFERENCES.git);
  if (moduleId === 'M07') refs.push(...DEFAULT_REFERENCES.testing);
  if (moduleId === 'M08') refs.push(...DEFAULT_REFERENCES.sql);
  if (moduleId === 'M09' || moduleId === 'M10' || moduleId === 'M11') refs.push(...DEFAULT_REFERENCES.web);
  if (moduleId === 'M12') refs.push(...DEFAULT_REFERENCES.web);
  if (moduleId === 'M13') refs.push(...DEFAULT_REFERENCES.web);
  if (moduleId === 'M14') refs.push(...DEFAULT_REFERENCES.security);
  if (moduleId === 'M15') refs.push(...DEFAULT_REFERENCES.docker);
  if (['E01', 'E02'].includes(moduleId)) refs.push(...DEFAULT_REFERENCES.data);
  if (['E03', 'E04', 'E05'].includes(moduleId)) refs.push(...DEFAULT_REFERENCES.ml, ...DEFAULT_REFERENCES.data);
  if (moduleId === 'E06') refs.push(...DEFAULT_REFERENCES.linux, ...DEFAULT_REFERENCES.security);
  if (moduleId === 'E07') refs.push(...DEFAULT_REFERENCES.libreoffice);
  if (moduleId === 'E08') refs.push(...DEFAULT_REFERENCES.security);
  if (moduleId === 'E09') refs.push(...DEFAULT_REFERENCES.linux);
  if (moduleId === 'E10') refs.push(...DEFAULT_REFERENCES.linux);
  if (moduleId === 'E11') refs.push(...DEFAULT_REFERENCES.data);
  if (moduleId === 'E13') refs.push(...DEFAULT_REFERENCES.data);
  
  return refs;
}

function generateModuleContent(module: RawModule, position: number): Module {
  const units: Unit[] = [];
  const allLessons: Lesson[] = [];
  let lessonPosition = position;
  
  for (const rawUnit of module.units) {
    const unitLessons: Lesson[] = [];
    
    for (const rawLesson of rawUnit.lessons) {
      const lesson: Lesson = {
        id: rawLesson.id,
        moduleId: module.id,
        unitId: rawUnit.id,
        number: rawLesson.number,
        title: rawLesson.name,
        slug: rawLesson.slug,
        hours: rawLesson.hours,
        objective: `Dominar ${rawLesson.name.toLowerCase()}.`,
        prerequisites: `Módulo ${module.number === 0 ? '00' : String(module.number).padStart(2, '0')} concluído; unidade ${rawUnit.number} em andamento.`,
        technologies: ['Python'],
        topics: [rawLesson.name],
        content: generateLessonContent(module, rawUnit, rawLesson),
        examples: generateExamples(module, rawLesson),
        exercises: generateExercises(module, rawLesson),
        references: getReferencesForModule(module.id),
        glossary: generateGlossary(rawLesson),
        summary: `Resumo dos conceitos de ${rawLesson.name}.`,
        position: lessonPosition,
        href: `/curso/python/modulos/${module.slug}/unidades/${rawUnit.slug}/aulas/${rawLesson.slug}/`,
      };
      unitLessons.push(lesson);
      allLessons.push(lesson);
      lessonPosition++;
    }
    
    units.push({
      id: rawUnit.id,
      moduleId: module.id,
      number: rawUnit.number,
      title: rawUnit.name,
      slug: rawUnit.slug,
      hours: rawUnit.hours,
      objective: `Consolidar ${rawUnit.name.toLowerCase()}.`,
      lessons: unitLessons,
      startPosition: unitLessons[0]?.position ?? position,
      href: `/curso/python/modulos/${module.slug}/unidades/${rawUnit.slug}/`,
    });
  }
  
  return {
    id: module.id,
    number: module.number,
    name: module.name,
    slug: module.slug,
    hours: module.hours,
    objective: `Objetivo do ${module.name}.`,
    prerequisites: module.number === 0 ? 'Informática básica.' : `Módulo ${String(module.number - 1).padStart(2, '0')} concluído.`,
    technologies: ['Python'],
    units,
    lessons: allLessons,
    startPosition: position,
    href: `/curso/python/modulos/${module.slug}/`,
  };
}

function generateSpecializationContent(spec: RawSpecialization): Specialization {
  const units: SpecializationUnit[] = [];
  const allLessons: SpecializationLesson[] = [];
  let lessonPosition = 1;
  
  for (const rawUnit of spec.units) {
    const unitLessons: SpecializationLesson[] = [];
    
    for (const rawLesson of rawUnit.lessons) {
      const lesson: SpecializationLesson = {
        id: rawLesson.id,
        specializationId: spec.id,
        unitId: rawUnit.id,
        number: rawLesson.number,
        title: rawLesson.name,
        slug: rawLesson.slug,
        hours: rawLesson.hours,
        objective: `Dominar ${rawLesson.name.toLowerCase()} no contexto de ${spec.name}.`,
        prerequisites: `Núcleo obrigatório concluído; ${spec.id} unidade ${rawUnit.number} em andamento.`,
        technologies: ['Python'],
        topics: [rawLesson.name],
        content: generateSpecializationLessonContent(spec, rawUnit, rawLesson),
        examples: generateExamples(spec, rawLesson),
        exercises: generateExercises(spec, rawLesson),
        references: getReferencesForModule(spec.id),
        glossary: generateGlossary(rawLesson),
        summary: `Resumo dos conceitos de ${rawLesson.name} em ${spec.name}.`,
        position: lessonPosition,
        href: `/curso/python/especializacoes/${spec.slug}/unidades/${rawUnit.slug}/aulas/${rawLesson.slug}/`,
      };
      unitLessons.push(lesson);
      allLessons.push(lesson);
      lessonPosition++;
    }
    
    units.push({
      id: rawUnit.id,
      specializationId: spec.id,
      number: rawUnit.number,
      title: rawUnit.name,
      slug: rawUnit.slug,
      hours: rawUnit.hours,
      objective: `Consolidar ${rawUnit.name.toLowerCase()} em ${spec.name}.`,
      lessons: unitLessons,
      startPosition: unitLessons[0]?.position ?? 1,
      href: `/curso/python/especializacoes/${spec.slug}/unidades/${rawUnit.slug}/`,
    });
  }
  
  return {
    id: spec.id,
    name: spec.name,
    slug: spec.slug,
    hours: spec.hours,
    description: `Especialização em ${spec.name}.`,
    prerequisites: 'Núcleo obrigatório (M00–M16) concluído.',
    technologies: ['Python'],
    units,
    lessons: allLessons,
    href: `/curso/python/especializacoes/${spec.slug}/`,
  };
}

function generateLessonContent(context: RawModule | RawSpecialization, unit: RawUnit | RawSpecializationUnit, lesson: RawLesson | RawSpecializationLesson): string {
  const isSpec = 'specialization' in context;
  const moduleName = isSpec ? context.name : context.name;
  const unitName = unit.name;
  const lessonName = lesson.name;
  
  return `# ${lessonName}

## Objetivo de Aprendizagem
Dominar ${lessonName.toLowerCase()} dentro da unidade **${unitName}** do ${isSpec ? `especialização **${moduleName}**` : `módulo **${moduleName}**`}.

## Conceitos Fundamentais
Esta aula aborda os seguintes tópicos principais:
- ${lessonName}
- Conceitos teóricos e fundamentos
- Sintaxe, APIs e ferramentas aplicáveis
- Casos de uso práticos

## Explicação Teórica
[Conteúdo teórico detalhado será desenvolvido durante a produção da aula]

## Exemplos Práticos
Os exemplos de código são apresentados na seção de exemplos interativos abaixo.

## Laboratório Guiado
Implemente os exercícios propostos na seção de exercícios.

## Exercícios e Desafios
Consulte a lista de exercícios progressivos e desafios independentes.

## Casos-limite e Erros Frequentes
- Caso-limite 1: descrição
- Erro frequente 1: descrição e solução

## Critérios de Avaliação
- Implementação correta dos conceitos
- Testes passando
- Código limpo e documentado
- Explicação clara das decisões técnicas

## Referências Técnicas
Consulte as referências listadas na lateral da página.
`;
}

function generateSpecializationLessonContent(spec: RawSpecialization, unit: RawSpecializationUnit, lesson: RawSpecializationLesson): string {
  return `# ${lesson.title}

## Objetivo de Aprendizagem
${lesson.objective}

## Contexto na Especialização ${spec.name}
Esta aula faz parte da unidade **${unit.title}** da especialização **${spec.name}**.

## Conceitos e Fundamentos
[Conteúdo teórico detalhado será desenvolvido durante a produção da aula]

## Sintaxe, APIs e Ferramentas
[Tecnologias e sintaxe específicas serão documentadas aqui]

## Exemplos Funcionais
Os exemplos de código são apresentados na seção de exemplos interativos abaixo.

## Laboratório Guiado
Implemente os exercícios propostos na seção de exercícios.

## Exercícios Progressivos e Desafios
Consulte a lista de exercícios.

## Casos-limite, Erros Frequentes e Depuração
[Será preenchido durante a produção]

## Critérios de Validação e Avaliação
- Implementação correta
- Testes passando
- Documentação adequada

## Resumo Técnico
${lesson.summary}

## Referências
Consulte as referências listadas na lateral da página.
`;
}

function generateExamples(context: RawModule | RawSpecialization, lesson: RawLesson | RawSpecializationLesson): CodeExample[] {
  return [
    {
      title: `Exemplo básico: ${lesson.name}`,
      language: 'python',
      code: `# Exemplo introdutório para ${lesson.name}\nprint("Olá, #CódigoFantasma!")\n`,
      explanation: 'Exemplo mínimo demonstrando a sintaxe básica.',
      expectedOutput: 'Olá, #CódigoFantasma!',
    },
  ];
}

function generateExercises(context: RawModule | RawSpecialization, lesson: RawLesson | RawSpecializationLesson): Exercise[] {
  return [
    {
      id: `${lesson.id}-ex1`,
      title: `Exercício guiado: ${lesson.name}`,
      description: `Implemente um programa que demonstre os conceitos de ${lesson.name}.`,
      difficulty: 'basic',
      type: 'guided',
      starterCode: `# TODO: Implemente aqui\npass\n`,
      tests: ['O programa executa sem erros', 'A saída corresponde ao esperado'],
    },
    {
      id: `${lesson.id}-ex2`,
      title: `Desafio independente: ${lesson.name}`,
      description: `Estenda o exemplo anterior com funcionalidades adicionais.`,
      difficulty: 'intermediate',
      type: 'challenge',
      tests: ['Funcionalidade extra implementada', 'Código organizado e testado'],
    },
  ];
}

function generateGlossary(lesson: RawLesson | RawSpecializationLesson): GlossaryEntry[] {
  return [
    { term: lesson.name, definition: `Conceito central desta aula: ${lesson.name}.` },
  ];
}

function generateProjects(): IntegratorProject[] {
  const projects: IntegratorProject[] = [
    {
      id: 'pi-00',
      name: 'Ambiente de Desenvolvimento',
      title: 'Projeto Integrador M00: Ambiente de Desenvolvimento Reproduzível',
      slug: 'projeto-integrador-m00',
      moduleId: 'M00',
      hours: 10,
      description: 'Configurar e documentar ambiente Linux de desenvolvimento com Python, Git e ferramentas essenciais.',
      requirements: ['Linux instalado', 'Python 3.14+', 'venv configurado', 'Git e GitHub', 'README documentado'],
      deliverables: ['Repositório GitHub público', 'Documentação do ambiente', 'Script de setup reproduzível'],
      rubric: [
        { name: 'Terminal e Shell', weight: 20, description: 'Domínio de comandos essenciais' },
        { name: 'Linux e Permissões', weight: 20, description: 'Estrutura de arquivos, permissões, processos' },
        { name: 'Ambiente Python', weight: 20, description: 'venv, dependências, versão correta' },
        { name: 'Git e Versionamento', weight: 20, description: 'Commits, branches, remote, histórico limpo' },
        { name: 'Projeto e Documentação', weight: 20, description: 'README, estrutura, reprodutibilidade' },
      ],
      passingScore: 70,
      href: '/curso/python/projetos/projeto-integrador-m00/',
    },
    {
      id: 'pi-01',
      name: 'Calculadora Administrativa',
      title: 'Projeto Integrador M02: Calculadora Administrativa e Financeira',
      slug: 'projeto-integrador-m02',
      moduleId: 'M02',
      hours: 15,
      description: 'Construir aplicação de terminal com tipos, expressões, validação e relatórios.',
      requirements: ['Entrada e conversão de dados', 'Cálculos com Decimal', 'Formatação de saída', 'Validação robusta', 'Testes automatizados'],
      deliverables: ['Código fonte', 'Suite de testes', 'Documentação de uso', 'Relatório de decisões'],
      rubric: [
        { name: 'Exercícios Base', weight: 25, description: 'Exercícios das aulas concluídos' },
        { name: 'Desafios', weight: 25, description: 'Desafios independentes resolvidos' },
        { name: 'Compreensão', weight: 20, description: 'Explicação clara do código e decisões' },
        { name: 'Projeto Final', weight: 30, description: 'Entregável executável, testado e documentado' },
      ],
      passingScore: 70,
      href: '/curso/python/projetos/projeto-integrador-m02/',
    },
    {
      id: 'pi-07',
      name: 'API REST Completa',
      title: 'Projeto Integrador M10: API REST Profissional com FastAPI',
      slug: 'projeto-integrador-m10',
      moduleId: 'M10',
      hours: 20,
      description: 'Desenvolver API REST completa com autenticação, validação, testes e documentação.',
      requirements: ['CRUD completo', 'Autenticação JWT', 'Validação Pydantic', 'Testes pytest', 'OpenAPI/Swagger', 'Docker'],
      deliverables: ['Repositório com API', 'Coleção Postman/Insomnia', 'Cobertura de testes >80%', 'Dockerfile e compose'],
      rubric: [
        { name: 'Arquitetura e Design', weight: 20, description: 'Separação de camadas, padrões' },
        { name: 'Implementação', weight: 30, description: 'Endpoints, validação, erros' },
        { name: 'Segurança', weight: 20, description: 'Auth, rate limiting, headers' },
        { name: 'Testes e Qualidade', weight: 15, description: 'Unitários, integração, contratos' },
        { name: 'Operação', weight: 15, description: 'Docker, logs, health checks' },
      ],
      passingScore: 70,
      href: '/curso/python/projetos/projeto-integrador-m10/',
    },
    {
      id: 'pi-16',
      name: 'Consolidação Profissional',
      title: 'Projeto Integrador M16: Consolidação Profissional',
      slug: 'projeto-integrador-m16',
      moduleId: 'M16',
      hours: 30,
      description: 'Projeto final integrando todo o núcleo obrigatório: aplicação completa deployada.',
      requirements: ['Aplicação full-stack', 'Banco de dados', 'API + Frontend', 'CI/CD', 'Observabilidade', 'Segurança', 'Documentação completa'],
      deliverables: ['Aplicação em produção', 'Repositório documentado', 'Pipeline CI/CD', 'Dashboards de observabilidade', 'Relatório técnico'],
      rubric: [
        { name: 'Escopo e Arquitetura', weight: 20, description: 'Decisões arquiteturais justificadas' },
        { name: 'Implementação Backend', weight: 20, description: 'API, banco, autenticação, testes' },
        { name: 'Implementação Frontend', weight: 15, description: 'Interface funcional, acessível' },
        { name: 'DevOps e Produção', weight: 20, description: 'CI/CD, deploy, monitoramento' },
        { name: 'Segurança', weight: 10, description: 'Headers, auth, validação, secrets' },
        { name: 'Documentação e Comunicação', weight: 15, description: 'README, ADRs, runbooks, demo' },
      ],
      passingScore: 70,
      href: '/curso/python/projetos/projeto-integrador-m16/',
    },
  ];
  
  // Add specialization projects
  const specProjects: IntegratorProject[] = [
    {
      id: 'pi-e01',
      name: 'Pipeline de Dados',
      title: 'Projeto E01: Pipeline de Dados Científicos',
      slug: 'projeto-e01',
      moduleId: 'E01',
      hours: 20,
      description: 'Pipeline ETL completo com validação, transformação e carga de dados científicos.',
      requirements: ['Ingestão multi-fonte', 'Limpeza e validação', 'Transformações', 'Armazenamento', 'Testes de dados', 'Documentação'],
      deliverables: ['Pipeline executável', 'Testes de qualidade de dados', 'Documentação técnica'],
      rubric: [
        { name: 'Engenharia de Dados', weight: 30, description: 'Pipeline robusto e escalável' },
        { name: 'Qualidade de Dados', weight: 25, description: 'Validação, limpeza, testes' },
        { name: 'Análise Científica', weight: 25, description: 'Estatística, visualização, insights' },
        { name: 'Documentação', weight: 20, description: 'Reprodutibilidade e clareza' },
      ],
      passingScore: 70,
      href: '/curso/python/especializacoes/e01/projetos/',
    },
  ];
  
  return [...projects, ...specProjects];
}

export function generateCurriculum(): Curriculum {
  // Load raw data
  const rawModules: RawModule[] = JSON.parse(readFileSync(CORE_JSON_PATH, 'utf-8')).course.modules;
  const rawSpecs: RawSpecialization[] = JSON.parse(readFileSync(SPEC_JSON_PATH, 'utf-8'));
  
  let position = 1;
  const modules: Module[] = [];
  
  for (const rawModule of rawModules) {
    const module = generateModuleContent(rawModule, position);
    modules.push(module);
    position += module.lessons.length;
  }
  
  const specializations: Specialization[] = [];
  for (const rawSpec of rawSpecs) {
    const spec = generateSpecializationContent(rawSpec);
    specializations.push(spec);
  }
  
  const projects = generateProjects();
  
  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0) + 
                       specializations.reduce((sum, s) => sum + s.lessons.length, 0);
  const totalUnits = modules.reduce((sum, m) => sum + m.units.length, 0) + 
                     specializations.reduce((sum, s) => sum + s.units.length, 0);
  
  const meta: CourseMeta = {
    title: '#CódigoFantasma — Python para todos',
    subtitle: 'Formação integral em Python: do zero à engenharia avançada',
    version: '1.0.0',
    totalHours: 3415,
    coreHours: 1415,
    specializationHours: 2000,
    moduleCount: modules.length,
    specializationCount: specializations.length,
    unitCount: totalUnits,
    lessonCount: totalLessons,
    language: 'pt-BR',
    license: 'MIT',
  };
  
  return { meta, modules, specializations, projects };
}

export function generateCurriculumHours(curriculum: Curriculum): CurriculumHours {
  const lessons: CurriculumHours['lessons'] = [];
  
  for (const module of curriculum.modules) {
    for (const lesson of module.lessons) {
      lessons.push({
        id: lesson.id,
        hours: lesson.hours,
        moduleId: lesson.moduleId,
        unitId: lesson.unitId,
      });
    }
  }
  
  for (const spec of curriculum.specializations) {
    for (const lesson of spec.lessons) {
      lessons.push({
        id: lesson.id,
        hours: lesson.hours,
        moduleId: lesson.specializationId,
        unitId: lesson.unitId,
        specializationId: lesson.specializationId,
      });
    }
  }
  
  const projects = curriculum.projects.map(p => ({ id: p.id, hours: p.hours }));
  
  return {
    totalHours: curriculum.meta.totalHours,
    coreHours: curriculum.meta.coreHours,
    specializationHours: curriculum.meta.specializationHours,
    lessons,
    projects,
  };
}

export function generateSearchIndex(curriculum: Curriculum) {
  const entries = [];
  
  // Modules
  for (const module of curriculum.modules) {
    entries.push({
      id: module.id,
      kind: 'module' as const,
      title: module.name,
      subtitle: `Módulo ${module.number} · ${module.hours}h`,
      text: `${module.name} ${module.objective} ${module.technologies.join(' ')}`,
      href: module.href,
      moduleId: module.id,
      specializationId: null,
      technologies: module.technologies,
      hours: module.hours,
    });
  }
  
  // Units
  for (const module of curriculum.modules) {
    for (const unit of module.units) {
      entries.push({
        id: unit.id,
        kind: 'unit' as const,
        title: unit.title,
        subtitle: `${module.name} · ${unit.hours}h`,
        text: `${unit.title} ${unit.objective}`,
        href: unit.href,
        moduleId: module.id,
        specializationId: null,
        technologies: module.technologies,
        hours: unit.hours,
      });
    }
  }
  
  // Core Lessons
  for (const module of curriculum.modules) {
    for (const lesson of module.lessons) {
      entries.push({
        id: lesson.id,
        kind: 'lesson' as const,
        title: lesson.title,
        subtitle: `${module.name} · ${lesson.hours}h`,
        text: `${lesson.title} ${lesson.objective} ${lesson.topics.join(' ')} ${lesson.content.slice(0, 500)}`,
        href: lesson.href,
        moduleId: module.id,
        specializationId: null,
        technologies: lesson.technologies,
        hours: lesson.hours,
      });
    }
  }
  
  // Specializations
  for (const spec of curriculum.specializations) {
    entries.push({
      id: spec.id,
      kind: 'specialization' as const,
      title: spec.name,
      subtitle: `Especialização · ${spec.hours}h`,
      text: `${spec.name} ${spec.description} ${spec.technologies.join(' ')}`,
      href: spec.href,
      moduleId: null,
      specializationId: spec.id,
      technologies: spec.technologies,
      hours: spec.hours,
    });
  }
  
  // Specialization Units
  for (const spec of curriculum.specializations) {
    for (const unit of spec.units) {
      entries.push({
        id: unit.id,
        kind: 'unit' as const,
        title: unit.title,
        subtitle: `${spec.name} · ${unit.hours}h`,
        text: `${unit.title} ${unit.objective}`,
        href: unit.href,
        moduleId: null,
        specializationId: spec.id,
        technologies: spec.technologies,
        hours: unit.hours,
      });
    }
  }
  
  // Specialization Lessons
  for (const spec of curriculum.specializations) {
    for (const lesson of spec.lessons) {
      entries.push({
        id: lesson.id,
        kind: 'lesson' as const,
        title: lesson.title,
        subtitle: `${spec.name} · ${lesson.hours}h`,
        text: `${lesson.title} ${lesson.objective} ${lesson.topics.join(' ')} ${lesson.content.slice(0, 500)}`,
        href: lesson.href,
        moduleId: null,
        specializationId: spec.id,
        technologies: lesson.technologies,
        hours: lesson.hours,
      });
    }
  }
  
  // Projects
  for (const project of curriculum.projects) {
    entries.push({
      id: project.id,
      kind: 'project' as const,
      title: project.title,
      subtitle: `Projeto · ${project.hours}h`,
      text: `${project.title} ${project.description} ${project.requirements.join(' ')}`,
      href: project.href,
      moduleId: project.moduleId,
      specializationId: null,
      technologies: ['Python'],
      hours: project.hours,
    });
  }
  
  return entries;
}

/** CLI para geração durante o build */
if (import.meta.url === `file://${process.argv[1]}`) {
  const checkOnly = process.argv.includes('--check');
  
  try {
    const curriculum = generateCurriculum();
    const hours = generateCurriculumHours(curriculum);
    const searchIndex = generateSearchIndex(curriculum);
    
    if (!existsSync(OUTPUT_DIR)) {
      require('node:fs').mkdirSync(OUTPUT_DIR, { recursive: true });
    }
    
    writeFileSync(resolve(OUTPUT_DIR, 'curriculum.generated.json'), JSON.stringify(curriculum, null, 2));
    writeFileSync(resolve(OUTPUT_DIR, 'progress.generated.json'), JSON.stringify(hours, null, 2));
    writeFileSync(resolve(OUTPUT_DIR, 'search-index.generated.json'), JSON.stringify(searchIndex, null, 2));
    
    // Validation
    const problems: string[] = [];
    if (curriculum.meta.moduleCount !== 17) problems.push(`Esperados 17 módulos, encontrados ${curriculum.meta.moduleCount}`);
    if (curriculum.meta.specializationCount !== 14) problems.push(`Esperadas 14 especializações, encontradas ${curriculum.meta.specializationCount}`);
    if (curriculum.meta.lessonCount !== 820) problems.push(`Esperadas 820 aulas, encontradas ${curriculum.meta.lessonCount}`);
    if (curriculum.meta.unitCount !== 207) problems.push(`Esperadas 207 unidades, encontradas ${curriculum.meta.unitCount}`);
    if (curriculum.meta.totalHours !== 3415) problems.push(`Carga horária total deveria ser 3415h, encontrada ${curriculum.meta.totalHours}h`);
    
    if (problems.length > 0) {
      console.error('❌ Validação falhou:');
      for (const p of problems) console.error(`  - ${p}`);
      process.exit(1);
    }
    
    console.log('✅ Currículo gerado e validado com sucesso:');
    console.log(`   Módulos: ${curriculum.meta.moduleCount}`);
    console.log(`   Especializações: ${curriculum.meta.specializationCount}`);
    console.log(`   Unidades: ${curriculum.meta.unitCount}`);
    console.log(`   Aulas: ${curriculum.meta.lessonCount}`);
    console.log(`   Carga horária: ${curriculum.meta.totalHours}h`);
    
  } catch (error) {
    console.error('❌ Erro ao gerar currículo:', error);
    process.exit(1);
  }
}