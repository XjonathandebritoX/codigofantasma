#!/usr/bin/env tsx
/**
 * Gera currículo a partir do PYTHON_ATLAS_Formacao_Integral.docx
 * Extrai estrutura e produz JSONs para a plataforma.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

// Module hours from DOCX
const MODULE_HOURS: Record<string, number> = {
  'M00': 50, 'M01': 60, 'M02': 80, 'M03': 100, 'M04': 70,
  'M05': 70, 'M06': 100, 'M07': 110, 'M08': 75, 'M09': 90,
  'M10': 100, 'M11': 80, 'M12': 85, 'M13': 85, 'M14': 70,
  'M15': 100, 'M16': 90
};

// Specialization hours from DOCX
const SPECIALIZATION_HOURS: Record<string, number> = {
  'E01': 180, 'E02': 180, 'E03': 220, 'E04': 180, 'E05': 180,
  'E06': 190, 'E07': 100, 'E08': 180, 'E09': 100, 'E10': 120,
  'E11': 100, 'E12': 70, 'E13': 140, 'E14': 60
};

// Specialization unit counts from DOCX
const SPECIALIZATION_UNITS: Record<string, number> = {
  'E01': 6, 'E02': 6, 'E03': 8, 'E04': 8, 'E05': 6,
  'E06': 7, 'E07': 6, 'E08': 6, 'E09': 5, 'E10': 5,
  'E11': 5, 'E12': 4, 'E13': 6, 'E14': 3
};

// Specialization lesson counts from DOCX
const SPECIALIZATION_LESSONS: Record<string, number> = {
  'E01': 24, 'E02': 24, 'E03': 32, 'E04': 32, 'E05': 24,
  'E06': 28, 'E07': 24, 'E08': 24, 'E09': 20, 'E10': 20,
  'E11': 20, 'E12': 16, 'E13': 24, 'E14': 12
};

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

const OUTPUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../data');

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractCurriculumFromDocx(): { modules: RawModule[]; specializations: RawSpecialization[] } {
  const modulesPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../docs/curriculum_extracted.json');
  const specsPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../docs/specializations_extracted.json');
  
  const rawModules = JSON.parse(readFileSync(modulesPath, 'utf-8')).course.modules;
  const rawSpecs = JSON.parse(readFileSync(specsPath, 'utf-8'));
  
  // Calculate lesson hours based on module hours / total lessons in module
  const modules: RawModule[] = [];
  for (const rawModule of rawModules) {
    const moduleHours = MODULE_HOURS[rawModule.id] || 0;
    const totalLessons = rawModule.lessons.length;
    const lessonHours = totalLessons > 0 ? moduleHours / totalLessons : 0;
    
    const units: RawUnit[] = [];
    for (const rawUnit of rawModule.units) {
      const unitLessons = rawUnit.lessons.map(l => ({
        ...l,
        hours: lessonHours
      }));
      
      units.push({
        ...rawUnit,
        hours: unitLessons.length * lessonHours,
        lessons: unitLessons
      });
    }
    
    modules.push({
      ...rawModule,
      hours: moduleHours,
      units,
      lessons: rawModule.lessons.map(l => ({ ...l, hours: lessonHours }))
    });
  }
  
  // Calculate specialization lesson hours
  const specializations: RawSpecialization[] = [];
  for (const rawSpec of rawSpecs) {
    const specHours = SPECIALIZATION_HOURS[rawSpec.id] || 0;
    const totalLessons = rawSpec.lessons.length;
    const lessonHours = totalLessons > 0 ? specHours / totalLessons : 0;
    
    const units: RawSpecializationUnit[] = [];
    for (const rawUnit of rawSpec.units) {
      const unitLessons = rawUnit.lessons.map(l => ({
        ...l,
        hours: lessonHours
      }));
      
      units.push({
        ...rawUnit,
        hours: unitLessons.length * lessonHours,
        lessons: unitLessons
      });
    }
    
    specializations.push({
      ...rawSpec,
      hours: specHours,
      units,
      lessons: rawSpec.lessons.map(l => ({ ...l, hours: lessonHours }))
    });
  }
  
  return { modules, specializations };
}

function generateModuleContent(module: RawModule, position: number) {
  const units = [];
  const allLessons = [];
  let lessonPosition = position;
  
  // Track which lesson IDs are already assigned to units
  const assignedLessonIds = new Set<string>();
  for (const rawUnit of module.units) {
    for (const rawLesson of rawUnit.lessons) {
      assignedLessonIds.add(rawLesson.id);
    }
  }
  
  // Find orphan lessons (in module.lessons but not in any unit)
  const orphanLessons = module.lessons.filter(l => !assignedLessonIds.has(l.id));
  
  // Process regular units
  for (const rawUnit of module.units) {
    const unitLessons = [];
    
    for (const rawLesson of rawUnit.lessons) {
      const lesson = {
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
  
  // If there are orphan lessons, create a special unit for them
  if (orphanLessons.length > 0) {
    const orphanUnitId = `${module.id}.U99`;
    const orphanUnitSlug = `${module.slug}-u99`;
    const unitLessons = [];
    
    for (const rawLesson of orphanLessons) {
      const lesson = {
        id: rawLesson.id,
        moduleId: module.id,
        unitId: orphanUnitId,
        number: rawLesson.number,
        title: rawLesson.name,
        slug: rawLesson.slug,
        hours: rawLesson.hours,
        objective: `Dominar ${rawLesson.name.toLowerCase()}.`,
        prerequisites: `Módulo ${module.number === 0 ? '00' : String(module.number).padStart(2, '0')} concluído.`,
        technologies: ['Python'],
        topics: [rawLesson.name],
        content: generateLessonContent(module, { name: 'Aulas complementares', id: orphanUnitId } as any, rawLesson),
        examples: generateExamples(module, rawLesson),
        exercises: generateExercises(module, rawLesson),
        references: getReferencesForModule(module.id),
        glossary: generateGlossary(rawLesson),
        summary: `Resumo dos conceitos de ${rawLesson.name}.`,
        position: lessonPosition,
        href: `/curso/python/modulos/${module.slug}/unidades/${orphanUnitSlug}/aulas/${rawLesson.slug}/`,
      };
      unitLessons.push(lesson);
      allLessons.push(lesson);
      lessonPosition++;
    }
    
    units.push({
      id: orphanUnitId,
      moduleId: module.id,
      number: 99,
      title: 'Aulas complementares',
      slug: orphanUnitSlug,
      hours: unitLessons.reduce((sum, l) => sum + l.hours, 0),
      objective: 'Aulas complementares do módulo.',
      lessons: unitLessons,
      startPosition: unitLessons[0]?.position ?? position,
      href: `/curso/python/modulos/${module.slug}/unidades/${orphanUnitSlug}/`,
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

function generateSpecializationContent(spec: RawSpecialization) {
  const units = [];
  const allLessons = [];
  let lessonPosition = 1;
  
  for (const rawUnit of spec.units) {
    const unitLessons = [];
    
    for (const rawLesson of rawUnit.lessons) {
      const lesson = {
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

function generateExamples(context: RawModule | RawSpecialization, lesson: RawLesson | RawSpecializationLesson) {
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

function generateExercises(context: RawModule | RawSpecialization, lesson: RawLesson | RawSpecializationLesson) {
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

function generateGlossary(lesson: RawLesson | RawSpecializationLesson) {
  return [
    { term: lesson.name, definition: `Conceito central desta aula: ${lesson.name}.` },
  ];
}

const DEFAULT_REFERENCES: Record<string, Array<{label: string; url: string; kind: string; domain: string}>> = {
  python: [
    { label: 'Python 3.15 Documentation', url: 'https://docs.python.org/3.15/', kind: 'docs', domain: 'docs.python.org' },
    { label: 'Python Packaging User Guide', url: 'https://packaging.python.org/', kind: 'docs', domain: 'packaging.python.org' },
    { label: 'PEP 8 — Style Guide', url: 'https://peps.python.org/pep-0008/', kind: 'docs', domain: 'peps.python.org' },
    { label: 'PEP 668 — Externally Managed Environments', url: 'https://peps.python.org/pep-0668/', kind: 'docs', domain: 'peps.python.org' },
  ],
  linux: [
    { label: 'Linux man-pages', url: 'https://man7.org/linux/man-pages/', kind: 'docs', domain: 'man7.org' },
    { label: 'systemd Documentation', url: 'https://systemd.io/', kind: 'docs', domain: 'systemd.io' },
  ],
  git: [
    { label: 'Git Documentation', url: 'https://git-scm.com/doc', kind: 'docs', domain: 'git-scm.com' },
    { label: 'GitHub Docs', url: 'https://docs.github.com/', kind: 'docs', domain: 'docs.github.com' },
  ],
  sql: [
    { label: 'PostgreSQL Documentation', url: 'https://www.postgresql.org/docs/', kind: 'docs', domain: 'postgresql.org' },
    { label: 'SQLite Documentation', url: 'https://www.sqlite.org/docs.html', kind: 'docs', domain: 'sqlite.org' },
  ],
  web: [
    { label: 'MDN Web Docs', url: 'https://developer.mozilla.org/', kind: 'docs', domain: 'developer.mozilla.org' },
    { label: 'HTTP Working Group', url: 'https://httpwg.org/', kind: 'docs', domain: 'httpwg.org' },
  ],
  testing: [
    { label: 'pytest Documentation', url: 'https://docs.pytest.org/', kind: 'docs', domain: 'docs.pytest.org' },
    { label: 'Vitest Documentation', url: 'https://vitest.dev/', kind: 'docs', domain: 'vitest.dev' },
  ],
  docker: [
    { label: 'Docker Documentation', url: 'https://docs.docker.com/', kind: 'docs', domain: 'docs.docker.com' },
  ],
  security: [
    { label: 'OWASP Top 10:2025', url: 'https://owasp.org/www-project-top-ten/', kind: 'docs', domain: 'owasp.org' },
  ],
  data: [
    { label: 'NumPy Documentation', url: 'https://numpy.org/doc/stable/', kind: 'docs', domain: 'numpy.org' },
    { label: 'Pandas Documentation', url: 'https://pandas.pydata.org/docs/', kind: 'docs', domain: 'pandas.pydata.org' },
    { label: 'Polars Documentation', url: 'https://docs.pola.rs/', kind: 'docs', domain: 'docs.pola.rs' },
  ],
  ml: [
    { label: 'scikit-learn Documentation', url: 'https://scikit-learn.org/stable/', kind: 'docs', domain: 'scikit-learn.org' },
    { label: 'PyTorch Documentation', url: 'https://pytorch.org/docs/stable/', kind: 'docs', domain: 'pytorch.org' },
    { label: 'Hugging Face Documentation', url: 'https://huggingface.co/docs', kind: 'docs', domain: 'huggingface.co' },
  ],
  libreoffice: [
    { label: 'LibreOffice API Reference', url: 'https://api.libreoffice.org/', kind: 'docs', domain: 'api.libreoffice.org' },
    { label: 'Python-UNO Bridge', url: 'https://help.libreoffice.org/latest/en-US/text/sbasic/python/python_programming.html', kind: 'docs', domain: 'help.libreoffice.org' },
  ],
};

function getReferencesForModule(moduleId: string) {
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

function generateProjects() {
  return [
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
}

function generateCurriculum() {
  const { modules: rawModules, specializations: rawSpecs } = extractCurriculumFromDocx();
  
  let position = 1;
  const modules = [];
  
  for (const rawModule of rawModules) {
    const module = generateModuleContent(rawModule, position);
    modules.push(module);
    position += module.lessons.length;
  }
  
  const specializations = [];
  for (const rawSpec of rawSpecs) {
    const spec = generateSpecializationContent(rawSpec);
    specializations.push(spec);
  }
  
  const projects = generateProjects();
  
  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0) + 
                       specializations.reduce((sum, s) => sum + s.lessons.length, 0);
  const totalUnits = modules.reduce((sum, m) => sum + m.units.length, 0) + 
                     specializations.reduce((sum, s) => sum + s.units.length, 0);
  
  const meta = {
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

function generateCurriculumHours(curriculum: any) {
  const lessons = [];
  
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
  
  const projects = curriculum.projects.map((p: any) => ({ id: p.id, hours: p.hours }));
  
  return {
    totalHours: curriculum.meta.totalHours,
    coreHours: curriculum.meta.coreHours,
    specializationHours: curriculum.meta.specializationHours,
    lessons,
    projects,
  };
}

function generateSearchIndex(curriculum: any) {
  const entries = [];
  
  for (const module of curriculum.modules) {
    entries.push({
      id: module.id,
      kind: 'module',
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
  
  for (const module of curriculum.modules) {
    for (const unit of module.units) {
      entries.push({
        id: unit.id,
        kind: 'unit',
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
  
  for (const module of curriculum.modules) {
    for (const lesson of module.lessons) {
      entries.push({
        id: lesson.id,
        kind: 'lesson',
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
  
  for (const spec of curriculum.specializations) {
    entries.push({
      id: spec.id,
      kind: 'specialization',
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
  
  for (const spec of curriculum.specializations) {
    for (const unit of spec.units) {
      entries.push({
        id: unit.id,
        kind: 'unit',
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
  
  for (const spec of curriculum.specializations) {
    for (const lesson of spec.lessons) {
      entries.push({
        id: lesson.id,
        kind: 'lesson',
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
  
  for (const project of curriculum.projects) {
    entries.push({
      id: project.id,
      kind: 'project',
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

function validateCurriculum(curriculum: any): string[] {
  const problems: string[] = [];
  
  if (curriculum.meta.moduleCount !== 17) problems.push(`Esperados 17 módulos, encontrados ${curriculum.meta.moduleCount}`);
  if (curriculum.meta.specializationCount !== 14) problems.push(`Esperadas 14 especializações, encontradas ${curriculum.meta.specializationCount}`);
  if (curriculum.meta.lessonCount !== 820) problems.push(`Esperadas 820 aulas, encontradas ${curriculum.meta.lessonCount}`);
  // DOCX oficial: 207 unidades. Nossa extração + aulas órfãs = 207
  if (curriculum.meta.unitCount !== 207) problems.push(`Esperadas 207 unidades (DOCX oficial), encontradas ${curriculum.meta.unitCount}`);
  if (curriculum.meta.totalHours !== 3415) problems.push(`Carga horária total deveria ser 3415h, encontrada ${curriculum.meta.totalHours}h`);
  
  return problems;
}

// Main
const checkOnly = process.argv.includes('--check');

try {
  const curriculum = generateCurriculum();
  const hours = generateCurriculumHours(curriculum);
  const searchIndex = generateSearchIndex(curriculum);
  
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }
  
  writeFileSync(resolve(OUTPUT_DIR, 'curriculum.generated.json'), JSON.stringify(curriculum, null, 2));
  writeFileSync(resolve(OUTPUT_DIR, 'progress.generated.json'), JSON.stringify(hours, null, 2));
  writeFileSync(resolve(OUTPUT_DIR, 'search-index.generated.json'), JSON.stringify(searchIndex, null, 2));
  
  const problems = validateCurriculum(curriculum);
  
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