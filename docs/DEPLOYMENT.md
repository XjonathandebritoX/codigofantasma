# Guia de Deploy — #CódigoFantasma no Cloudflare Pages

## Visão Geral

Deploy contínuo via GitHub Actions → Cloudflare Pages. Branch `main` = produção. Pull Requests = previews automáticos.

## Configuração do Cloudflare Pages

### 1. Criar Projeto no Dashboard

1. Acesse [Cloudflare Pages](https://dash.cloudflare.com/pages)
2. **Create a project** → **Connect to Git**
3. Selecione repositório: `XjonathandebritoX/codigofantasma`
4. Configuração de build:
   - **Project name:** `codigofantasma`
   - **Production branch:** `main`
   - **Root directory:** `site`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node.js version:** `22.12.0` (lido de `site/.nvmrc`)

### 2. Variáveis de Ambiente

No dashboard Cloudflare Pages → Settings → Environment variables:

| Variável | Valor | Ambiente |
|----------|-------|----------|
| `SITE_URL` | `https://codigofantasma.dev` | Production |
| `BASE_PATH` | `/` | Production |
| `SITE_URL` | `https://<preview>.codigofantasma.pages.dev` | Preview |
| `BASE_PATH` | `/` | Preview |

> **Importante:** `BASE_PATH=/` para deploy na raiz do domínio. Se usar subpath (ex: `/curso/`), altere para `/curso/`.

### 3. Domínio Personalizado

1. Pages → Custom domains → **Add custom domain**
2. Digite: `codigofantasma.dev`
3. Configure DNS no registrar:
   - Type: `CNAME`
   - Name: `@` (ou `www`)
   - Target: `<project>.pages.dev`
   - Proxy: **On** (Cloudflare proxy)
4. Aguarde verificação SSL (automática via Let's Encrypt)

### 4. Headers de Segurança

Crie arquivo `site/public/_headers` (auto-deployado):

```text
# Security headers for all responses
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-<HASH_BOOTSTRAP_THEME>'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

> **Nota:** Substitua `<HASH_BOOTSTRAP_THEME>` pelo hash SHA-256 do script inline de bootstrap do tema (em `BaseLayout.astro`). Gere com: `echo -n '<script content>' | openssl dgst -sha256 -binary | base64`.

## GitHub Actions CI/CD

### Workflow: `.github/workflows/validate.yml`

**Jobs executados em cada push/PR:**
1. `validate` — Install, curriculum generation, TypeScript check, unit tests, build
2. `audit-links` — Valida links internos no build
3. `audit-csp` — Valida CSP headers
4. `test-e2e` — Playwright tests (chromium)
5. `deploy-preview` — Deploy preview para PRs (Cloudflare Pages action)
6. `deploy-production` — Deploy production no merge to main

### Secrets Necessários (GitHub → Settings → Secrets → Actions)

| Secret | Descrição | Como obter |
|--------|-----------|------------|
| `CLOUDFLARE_API_TOKEN` | Token API com permissão Pages:Edit | Cloudflare → My Profile → API Tokens → Create Token → Zone:Pages:Edit |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID da conta Cloudflare | Cloudflare Dashboard → Overview → Account ID |

### Permissions do Token Cloudflare

Template recomendado: **Custom token**
- Account: `Cloudflare Pages:Edit`
- Zone: `Zone:Read` (opcional, para DNS)

## Build Local e Validação

### Pré-requisitos

```bash
# Node.js 22.12.0 (use nvm/fnm/volta)
nvm install 22.12.0
nvm use 22.12.0

# Verificar versões
node --version    # v22.12.0
npm --version     # 10.9.0
```

### Comandos

```bash
cd site

# Instalação reproduzível (usa package-lock.json)
npm ci

# Gera currículo do DOCX (valida contagens)
npm run curriculum:generate

# Apenas valida (não escreve arquivos)
npm run curriculum:check

# TypeScript + Astro check
npm run check

# Testes unitários
npm run test

# Testes E2E (requer build prévio)
npm run build
npm run test:e2e

# Build de produção
npm run build
# Saída em: site/dist/

# Preview local do build
npm run preview
# Acesse: http://localhost:4321
```

### Validação Completa Pré-Deploy

```bash
cd site
npm ci
npm run curriculum:check
npm run check
npm run test
npm run build
npm run audit:links
npm run audit:csp
# Se tudo passar → pronto para push
```

## Estrutura de Build Output

```
site/dist/
├── index.html                    # Home
├── cursos/
│   └── index.html
├── curso/
│   └── python/
│       ├── index.html            # Página do curso
│       ├── modulos/
│       │   ├── m00/
│       │   │   ├── index.html    # Módulo M00
│       │   │   └── unidades/
│       │   │       ├── m00-u01/
│       │   │       │   ├── index.html
│       │   │       │   └── aulas/
│       │   │       │       ├── m00-u01-l01/
│       │   │       │       │   └── index.html
│       │   │       │       └── ...
│       │   │       └── ...
│       │   └── ...
│       ├── especializacoes/
│       │   ├── index.html
│       │   ├── e01/
│       │   │   ├── index.html
│       │   │   └── unidades/...
│       │   └── ...
│       └── projetos/
│           └── ...
├── progresso/
│   └── index.html
├── busca/
│   └── index.html
├── sobre/
│   └── index.html
├── documentacao/
│   └── index.html
├── contribuindo/
│   └── index.html
├── licenca/
│   └── index.html
├── privacidade/
│   └── index.html
├── 404.html
├── robots.txt
├── sitemap-index.xml             # @astrojs/sitemap
├── sitemap-0.xml
├── _headers                      # Security headers
├── _redirects                    # Se necessário
└── _astro/                       # Assets hashed (JS, CSS, fonts)
    ├── <hash>.js
    ├── <hash>.css
    └── fonts/
        ├── fraunces-latin-var.woff2
        ├── fraunces-latin-var-italic.woff2
        └── inter-latin-var.woff2
```

## Rollback

### Via Dashboard Cloudflare
1. Pages → `codigofantasma` → **Deployments**
2. Encontre deploy anterior saudável
3. Clique **...** → **Promote to production**
4. Confirmação instantânea

### Via Git (reverter merge)
```bash
git revert <merge-commit-sha>
git push origin main
# CI roda novamente → deploy automático
```

## Troubleshooting

### Build falha: "Curriculum validation failed"
- Verifique `npm run curriculum:check` localmente
- Contagens devem bater: 17M, 14E, 207U, 820L, 3415h
- IDs, slugs, horas devem ser consistentes

### Build falha: TypeScript errors
- `npm run check` mostra erros
- Comuns: imports incorretos, tipos faltando, `any` não permitido

### Build falha: "Out of memory" no CI
- Cloudflare Pages tem limite de memória
- Otimize: `npm run build` localmente primeiro
- Considere dividir geração de currículo se necessário

### Preview não atualiza
- Verifique se PR tem label "preview" ou ação rodou
- Logs: GitHub Actions → deploy-preview job
- Cache: Cloudflare pode cachear; force refresh

### Domínio não resolve
- Verifique DNS: `dig codigofantasma.dev CNAME`
- SSL: pode levar até 24h na primeira vez
- Cloudflare proxy deve estar **On** (laranja)

### CSP bloqueia script inline
- Hash do bootstrap theme script deve estar no CSP
- Gere hash: `echo -n 'script content' | openssl dgst -sha256 -binary | base64`
- Adicione em `site/public/_headers`

## Monitoramento Pós-Deploy

### Verificações Manuais
- [ ] Home carrega: `https://codigofantasma.dev/`
- [ ] Curso acessível: `/curso/python/`
- [ ] Aula individual: `/curso/python/modulos/m00/unidades/m00-u01/aulas/m00-u01-l01/`
- [ ] Temas alternam: botão no header (Sistema/Claro/Escuro)
- [ ] Progresso salva: marque aula → reload → persiste
- [ ] Busca funciona: `/busca/` → digite termo
- [ ] Export/Import progresso: `/progresso/`
- [ ] Robots.txt: `/robots.txt`
- [ ] Sitemap: `/sitemap-index.xml`
- [ ] 404 amigável: URL inexistente
- [ ] Responsivo: 320px, 768px, 1440px
- [ ] `prefers-reduced-motion`: animações pausam

### Logs Cloudflare
- Pages → `codigofantasma` → **Functions** (se houver) / **Analytics**
- Real User Metrics (RUM) disponível no plano Pro+

## Checklist de Go-Live

- [ ] `npm ci` reproduzível localmente
- [ ] `npm run curriculum:check` ✅
- [ ] `npm run check` ✅
- [ ] `npm run test` ✅
- [ ] `npm run build` ✅ (sem warnings críticos)
- [ ] `npm run audit:links` ✅
- [ ] `npm run audit:csp` ✅
- [ ] Preview PR funcionando no Cloudflare Pages
- [ ] Secrets GitHub configurados (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)
- [ ] Domínio `codigofantasma.dev` apontando para Pages
- [ ] SSL ativo (cadeado verde)
- [ ] Headers de segurança aplicados (`_headers`)
- [ ] Sitemap acessível e válido
- [ ] Robots.txt acessível
- [ ] CI verde no merge para `main`
- [ ] Deploy production automático rodou
- [ ] Verificações manuais pós-deploy ✅

---

**Versão:** 1.0.0 | **Atualizado:** 2026-12-03