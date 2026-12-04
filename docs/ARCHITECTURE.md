# Arquitetura do #CódigoFantasma

## Visão Geral

Plataforma educacional estática, open-source, para formação em Python (e futuros cursos). Construída com **Astro 5**, **TypeScript**, **CSS moderno** e **JavaScript nativo**. Deploy no **Cloudflare Pages**.

## Princípios Arquiteturais

1. **Estático first** — Geração de todas as rotas no build. Zero SSR, zero servidor.
2. **Dados separados da apresentação** — Currículo em JSON gerado, consumido por componentes.
3. **Progresso local** — `localStorage` only. Export/import JSON. Zero telemetria.
4. **Busca offline** — Índice estático gerado no build, executa no navegador.
5. **Extensível para múltiplos cursos** — Identificadores estáveis, schemas versionados.
6. **Acessível por padrão** — HTML semântico, contraste, teclado, `prefers-reduced-motion`.
7. **Monocromático** — Preto, branco, opacidades. Temas: Sistema/Claro/Escuro.

## Estrutura de Diretórios

```
site/
├── public/
│   └── brand/              # Logo, favicons, manifest
├── src/
│   ├── components/         # Componentes .astro reutilizáveis
│   ├── layouts/            # BaseLayout (HTML shell)
│   ├── pages/              # Rotas (file-based routing)
│   │   ├── index.astro
│   │   ├── cursos/
│   │   ├── curso/python/
│   │   │   ├── index.astro
│   │   │   ├── modulos/[slug].astro
│   │   │   ├── modulos/[module]/unidades/[unit]/aulas/[lesson].astro
│   │   │   └── especializacoes/[slug].astro
│   │   ├── progresso/
│   │   ├── busca/
│   │   ├── sobre/
│   │   ├── documentacao/
│   │   ├── contribuindo/
│   │   ├── licenca/
│   │   ├── privacidade/
│   │   ├── 404.astro
│   │   └── robots.txt.ts
│   ├── lib/
│   │   ├── curriculum/     # Tipos, parser, loader
│   │   │   ├── types.ts
│   │   │   ├── parse.ts
│   │   │   └── load.ts
│   │   ├── progress/       # Progress store (browser + core)
│   │   │   ├── store.ts
│   │   │   └── browser.ts
│   │   ├── search.ts       # Busca estática (index + filtros)
│   │   └── site.ts         # Config de site/URLs
│   ├── scripts/            # JS vanilla (client-side)
│   │   ├── theme.ts        # Temas (sistema/claro/escuro)
│   │   ├── ghosts.ts       # Animação fantasmas + código
│   │   ├── nav.ts          # Menu mobile, scroll-to-top
│   │   └── progress-ui.ts  # Controles de progresso nas aulas
│   ├── styles/
│   │   └── global.css      # Design system completo
│   └── data/               # JSONs gerados (gitignored)
│       ├── curriculum.generated.json
│       ├── progress.generated.json
│       └── search-index.generated.json
├── tests/                  # Vitest + Playwright
├── scripts/                # Scripts de build (Node)
│   └── generate-curriculum.ts
├── .nvmrc                  # Node 22.12.0
├── package.json
├── package-lock.json
├── astro.config.mjs
└── tsconfig.json
```

## Geração de Currículo

**Fonte:** `PYTHON_ATLAS_Formacao_Integral.docx` → extraído para JSON intermediário → processado por `scripts/generate-curriculum.ts`.

**Pipeline:**
1. `npm run curriculum:generate` executa parser TypeScript
2. Valida contagens: 17 módulos, 14 especializações, 207 unidades, 820 aulas, 3415h
3. Gera 3 arquivos em `src/data/`:
   - `curriculum.generated.json` — estrutura completa tipada
   - `progress.generated.json` — horas por aula/projeto para cálculo de progresso
   - `search-index.generated.json` — índice plano para busca

**Validações:** Falha o build se contagens divergirem do DOCX.

## Sistema de Temas

**Estados:** `system` | `light` | `dark`
- `system`: segue `prefers-color-scheme`
- Persistência em `localStorage` (`codigofantasma.theme`)
- Bootstrap inline no `<head>` previne flash de tema incorreto
- CSS usa custom properties (`--bg`, `--ink`, `--surface`, etc.)
- Toggle no header com 3 botões (aria-pressed)

**Cores:**
- Light: `--bg: #FFFFFF`, `--ink: #000000`
- Dark: `--bg: #000000`, `--ink: #FFFFFF`
- Apenas preto/branco/opacidades — identidade monocromática

## Animação: Fantasmas e Código

**Módulo independente:** `src/scripts/ghosts.ts` — sem dependências runtime.

**Camadas:**
1. **Fantasmas** (SVG inline): 5-16 conforme viewport, movimento senoidal, piscadas, reação ao mouse
2. **Fragmentos de código** (drift): flutuam com baixa opacidade/blur
3. **Lanterna**: fragmentos próximos ao mouse (220px) ganham destaque progressivo

**Performance:**
- `requestAnimationFrame` + `deltaTime`
- Pausa em `document.hidden` / `prefers-reduced-motion`
- `pointer-events: none` na camada decorativa
- Densidade controlada: `few` | `normal` | `swarm` | `paused`

## Progresso do Aluno

**Armazenamento:** `localStorage` (`codigofantasma.progress.v1`)

**Estrutura:**
```typescript
interface ProgressState {
  version: 1;
  lessons: Record<string, { status: 'not-started'|'in-progress'|'completed'; updatedAt: string }>;
  projects: Record<string, { status: ... }>;
  specializations: Record<string, { status: ... }>;
  lastVisited: string | null;
  recent: string[]; // max 8
}
```

**Funcionalidades:**
- Marcar aula/projeto/especialização: não iniciada / em andamento / concluída
- Cálculo de % por módulo, especialização, curso geral (por horas)
- Exportar/importar backup JSON (validação rigorosa)
- Sincronização entre abas via `storage` event
- Persistência após recarregamento

## Busca Estática

**Build-time:** `search-index.generated.json` com ~1300 entradas (módulos, unidades, aulas, projetos, especializações)

**Runtime:** `src/lib/search.ts` — puro, sem dependências
- Normalização Unicode (remove acentos)
- Scoring: título > tecnologia > texto
- Filtros: tipo, módulo, especialização, tecnologia, status de progresso
- Highlighting de termos no snippet
- Debounce 150ms no input

## Rotas Principais

| Rota | Descrição |
|------|-----------|
| `/` | Home institucional |
| `/cursos/` | Catálogo (multi-curso) |
| `/curso/python/` | Página do curso Python |
| `/curso/python/modulos/[slug]/` | Detalhe do módulo + lista de unidades/aulas |
| `/curso/python/modulos/[module]/unidades/[unit]/aulas/[lesson]/` | Aula individual completa |
| `/curso/python/especializacoes/` | Lista de especializações |
| `/curso/python/especializacoes/[slug]/` | Detalhe da especialização |
| `/progresso/` | Dashboard de progresso |
| `/busca/` | Busca global |
| `/sobre/` | Sobre o projeto |
| `/documentacao/` | Documentação técnica |
| `/contribuindo/` | Guia de contribuição |
| `/licenca/` | Licenças (MIT + inventário) |
| `/privacidade/` | Política de privacidade |

## Segurança

- **CSP** compatível com inline script (bootstrap tema) via hash
- **Headers** recomendados no Cloudflare Pages:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Links externos**: `rel="noopener"` em `target="_blank"`
- **Sem segredos** no repo — variáveis de ambiente apenas no Cloudflare

## CI/CD (GitHub Actions)

**Workflow:** `.github/workflows/validate.yml`

**Jobs:**
1. `validate` — install, curriculum:generate, check, test, build
2. `audit-links` — valida links internos no build
3. `audit-csp` — valida CSP headers
4. `test-e2e` — Playwright (chromium) contra preview local
5. `deploy-preview` — Cloudflare Pages preview para PRs
6. `deploy-production` — Cloudflare Pages production no merge to main

**Node.js:** lido de `site/.nvmrc` (22.12.0) via `actions/setup-node@v4`

## Deploy Cloudflare Pages

**Configuração:**
- Repository: `XjonathandebritoX/codigofantasma`
- Root directory: `site`
- Build command: `npm run build`
- Output directory: `dist`
- Production branch: `main`
- Environment variables: `SITE_URL`, `BASE_PATH`

**Previews:** Automáticos para cada PR via `cloudflare/pages-action@v1`

**Rollback:** Instantâneo via dashboard Cloudflare (deploy anterior)

## Testes

- **Unitários:** Vitest (`npm run test`) — libs de currículo, progress, search
- **E2E:** Playwright (`npm run test:e2e`) — navegação, temas, progresso, busca, responsividade
- **Validação curricular:** `npm run curriculum:check` — contagens, IDs, slugs, horas
- **Links:** `npm run audit:links` — links internos quebrados
- **CSP:** `npm run audit:csp` — headers de segurança

## Extensibilidade: Novos Cursos

Cada curso adiciona:
1. Entrada no catálogo (`/cursos/`)
2. Pasta em `src/pages/curso/[slug]/`
3. Dados curriculares próprios (schema compartilhado em `lib/curriculum/types.ts`)
4. Progresso isolado por `courseId`
5. Busca unificada com filtro por curso

O parser de currículo (`parse.ts`) pode ser estendido para novos formatos de fonte (Markdown, YAML, etc.).