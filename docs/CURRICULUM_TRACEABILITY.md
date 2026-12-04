# Matriz de Rastreabilidade Curricular — #CódigoFantasma

## Visão Geral

Este documento mapeia cada elemento do currículo (módulos, unidades, aulas, especializações) entre a **fonte original** (PYTHON_ATLAS_Formacao_Integral.docx) e a **implementação na plataforma** (arquivos gerados, páginas, IDs).

## Convenções de Identificadores

| Nível | Formato | Exemplo | Descrição |
|-------|---------|---------|-----------|
| Curso | `python` | `python` | Slug do curso |
| Módulo (núcleo) | `M{XX}` | `M00`, `M16` | 00-16 |
| Unidade (núcleo) | `M{XX}.U{YY}` | `M00.U01`, `M16.U05` | Unidade dentro do módulo |
| Aula (núcleo) | `M{XX}.U{YY}.L{ZZ}` | `M00.U01.L01`, `M16.U05.L02` | Aula dentro da unidade |
| Especialização | `E{XX}` | `E01`, `E14` | 01-14 |
| Unidade (espec.) | `E{XX}.U{YY}` | `E01.U01`, `E14.U03` | Unidade dentro da especialização |
| Aula (espec.) | `E{XX}.U{YY}.L{ZZ}` | `E01.U01.L01`, `E14.U03.L04` | Aula dentro da unidade da especialização |
| Projeto integrador | `pi-{XX}` | `pi-00`, `pi-e04` | Núcleo: 00,01,07,16; Espec: e01-e14 |

## Núcleo Obrigatório (M00–M16)

### M00 — Ciência da Computação, Lógica e Algoritmos (50h, 5U, 16L)

| Código DOCX | Título DOCX | ID Plataforma | Página | Status |
|-------------|-------------|---------------|--------|--------|
| 00.01 | Computação e pensamento computacional | M00.U01 | `/curso/python/modulos/m00/unidades/m00-u01/` | ✅ Estrutura |
| 00.01.01 | O que é computação... | M00.U01.L01 | `/curso/python/modulos/m00/unidades/m00-u01/aulas/m00-u01-l01/` | ⏳ Pendente |
| 00.01.02 | Pensamento computacional... | M00.U01.L02 | .../m00-u01-l02/ | ⏳ Pendente |
| 00.01.03 | Decomposição... | M00.U01.L03 | .../m00-u01-l03/ | ⏳ Pendente |
| 00.01.04 | Abstração e reconhecimento de padrões | M00.U01.L04 | .../m00-u01-l04/ | ⏳ Pendente |
| 00.02 | Representação de informações | M00.U02 | .../m00-u02/ | ✅ Estrutura |
| 00.02.01 | Sistemas de numeração | M00.U02.L01 | .../m00-u02-l01/ | ⏳ Pendente |
| 00.02.02 | Representação de texto e caracteres | M00.U02.L02 | .../m00-u02-l02/ | ⏳ Pendente |
| 00.02.03 | Representação de imagens e som | M00.U02.L03 | .../m00-u02-l03/ | ⏳ Pendente |
| 00.02.04 | Compressão e codificação | M00.U02.L04 | .../m00-u02-l04/ | ⏳ Pendente |
| 00.03 | Lógica proposicional e de predicados | M00.U03 | .../m00-u03/ | ✅ Estrutura |
| 00.03.01 | Proposições, conectivos, tabelas-verdade | M00.U03.L01 | .../m00-u03-l01/ | ⏳ Pendente |
| 00.03.02 | Equivalências, leis, formas normais | M00.U03.L02 | .../m00-u03-l02/ | ⏳ Pendente |
| 00.03.03 | Lógica de predicados: quantificadores | M00.U03.L03 | .../m00-u03-l03/ | ⏳ Pendente |
| 00.03.04 | Raciocínio lógico e provas | M00.U03.L04 | .../m00-u03-l04/ | ⏳ Pendente |
| 00.04 | Algoritmos e complexidade | M00.U04 | .../m00-u04/ | ✅ Estrutura |
| 00.04.01 | Algoritmos: definição, propriedades, pseudocódigo | M00.U04.L01 | .../m00-u04-l01/ | ⏳ Pendente |
| 00.04.02 | Complexidade: notação assintótica, casos | M00.U04.L02 | .../m00-u04-l02/ | ⏳ Pendente |
| 00.05 | Projeto integrador: autômato celular | M00.U05 | .../m00-u05/ | ✅ Estrutura |
| 00.05.01 | Projeto: Jogo da Vida de Conway | M00.U05.L01 | .../m00-u05-l01/ | ⏳ Pendente |
| 00.05.02 | Avaliação e documentação | M00.U05.L02 | .../m00-u05-l02/ | ⏳ Pendente |

### M01 — Linux, Terminal, Ambiente de Desenvolvimento e Git (60h, 5U, 20L)

| Código DOCX | Título DOCX | ID Plataforma | Status |
|-------------|-------------|---------------|--------|
| 01.01 | Linux e terminal | M01.U01 | ✅ Estrutura |
| 01.01.01 | História, filosofia, distros, FHS | M01.U01.L01 | ⏳ Pendente |
| 01.01.02 | Terminal: shell, prompt, atalhos, man pages | M01.U01.L02 | ⏳ Pendente |
| 01.01.03 | Navegação, arquivos, paths, wildcards | M01.U01.L03 | ⏳ Pendente |
| 01.01.04 | Redirecionamento, pipes, filtros, tee | M01.U01.L04 | ⏳ Pendente |
| 01.02 | Gerenciamento de arquivos e permissões | M01.U02 | ✅ Estrutura |
| 01.02.01 | Permissões: ugo, rwx, octal, umask | M01.U02.L01 | ⏳ Pendente |
| 01.02.02 | Links: hard, soft, inode, find | M01.U02.L02 | ⏳ Pendente |
| 01.02.03 | Arquivos especiais: /dev, /proc, /sys | M01.U02.L03 | ⏳ Pendente |
| 01.02.04 | Backup, sync, rsync, tar, compression | M01.U02.L04 | ⏳ Pendente |
| 01.03 | Processos, serviços e systemd | M01.U03 | ✅ Estrutura |
| 01.03.01 | Processos: PID, PPID, ps, top, htop, kill | M01.U03.L01 | ⏳ Pendente |
| 01.03.02 | Jobs: fg, bg, nohup, disown, screen/tmux | M01.U03.L02 | ⏳ Pendente |
| 01.03.03 | Systemd: units, services, enable, start, status | M01.U03.L03 | ⏳ Pendente |
| 01.03.04 | Logs: journalctl, syslog, rotação | M01.U03.L04 | ⏳ Pendente |
| 01.04 | Ambiente de desenvolvimento Python | M01.U04 | ✅ Estrutura |
| 01.04.01 | Python: versões, python3, python3.14, venv, uv | M01.U04.L01 | ⏳ Pendente |
| 01.04.02 | Editores: VS Code, vim, neovim, configuração | M01.U04.L02 | ⏳ Pendente |
| 01.04.03 | Linting: ruff, mypy, black, pre-commit | M01.U04.L03 | ⏳ Pendente |
| 01.04.04 | Debugging: pdb, ipdb, VS Code debug, logging | M01.U04.L04 | ⏳ Pendente |
| 01.05 | Git e GitHub | M01.U05 | ✅ Estrutura |
| 01.05.01 | Git: init, add, commit, log, diff, restore | M01.U05.L01 | ⏳ Pendente |
| 01.05.02 | Branches, merge, conflitos, rebase intro | M01.U05.L02 | ⏳ Pendente |
| 01.05.03 | GitHub: remotes, issues, PRs, review, releases | M01.U05.L03 | ⏳ Pendente |
| 01.05.04 | Workflows: feature branch, gitflow, trunk-based | M01.U05.L04 | ⏳ Pendente |

### M02 — Python: Sintaxe, Semântica e Fundamentos (80h, 8U, 32L)

| Código DOCX | Título DOCX | ID Plataforma | Status |
|-------------|-------------|---------------|--------|
| 02.01 | Interpretador e execução | M02.U01 | ✅ Estrutura |
| 02.01.01 | CPython, REPL, modo interativo, execução por arquivo | M02.U01.L01 | ⏳ Pendente |
| 02.01.02 | Anatomia de programa: instruções, expressões, blocos | M02.U01.L02 | ⏳ Pendente |
| 02.01.03 | Sintaxe, indentação significativa, dois-pontos, linhas | M02.U01.L03 | ⏳ Pendente |
| 02.01.04 | Erros léxicos, sintáticos, execução; traceback inicial | M02.U01.L04 | ⏳ Pendente |
| 02.02 | Elementos da linguagem e identificadores | M02.U02 | ✅ Estrutura |
| 02.02.01 | Tokens, keywords, literais, operadores, delimitadores | M02.U02.L01 | ⏳ Pendente |
| 02.02.02 | Identificadores, regras de nomes, Unicode, case sensitivity | M02.U02.L02 | ⏳ Pendente |
| 02.02.03 | PEP 8, snake_case, nomes descritivos, constantes | M02.U02.L03 | ⏳ Pendente |
| 02.02.04 | Comentários, docstrings introdutórias, documentação | M02.U02.L04 | ⏳ Pendente |
| 02.03 | Variáveis, objetos e tipos fundamentais | M02.U03 | ✅ Estrutura |
| 02.03.01 | Atribuição, nomes associados a objetos, referências | M02.U03.L01 | ⏳ Pendente |
| 02.03.02 | Tipagem dinâmica, tipagem forte, avaliação runtime | M02.U03.L02 | ⏳ Pendente |
| 02.03.03 | int, float, complex, bool, str, NoneType | M02.U03.L03 | ⏳ Pendente |
| 02.03.04 | Identidade, igualdade, mutabilidade, id, is, == | M02.U03.L04 | ⏳ Pendente |
| 02.04 | Operadores e expressões | M02.U04 | ✅ Estrutura |
| 02.04.01 | Aritméticos, divisão inteira, módulo, exponenciação | M02.U04.L01 | ⏳ Pendente |
| 02.04.02 | Comparação, and, or, not, avaliação booleana | M02.U04.L02 | ⏳ Pendente |
| 02.04.03 | Atribuição simples/múltipla, desempacotamento, compostos | M02.U04.L03 | ⏳ Pendente |
| 02.04.04 | Precedência, parênteses, short-circuit, avaliação | M02.U04.L04 | ⏳ Pendente |
| 02.05 | Strings e representação textual | M02.U05 | ✅ Estrutura |
| 02.05.01 | Aspas, strings multilinha, escapes, raw strings | M02.U05.L01 | ⏳ Pendente |
| 02.05.02 | Indexação positiva/negativa, slicing, início/fim/passo | M02.U05.L02 | ⏳ Pendente |
| 02.05.03 | Métodos: lower, upper, strip, split, join, replace, find, count, startswith | M02.U05.L03 | ⏳ Pendente |
| 02.05.04 | f-strings, format, alinhamento, precisão decimal, escape chaves | M02.U05.L04 | ⏳ Pendente |
| 02.06 | Conversões e entrada/saída | M02.U06 | ✅ Estrutura |
| 02.06.01 | Conversões int, float, str, bool; explícitas e limites | M02.U06.L01 | ⏳ Pendente |
| 02.06.02 | input, leitura textual, conversão, validação inicial | M02.U06.L02 | ⏳ Pendente |
| 02.06.03 | print, sep, end, múltiplos argumentos, encoding, saída | M02.U06.L03 | ⏳ Pendente |
| 02.06.04 | Casas decimais, arredondamento, float binário, Decimal intro | M02.U06.L04 | ⏳ Pendente |
| 02.07 | Tipos e operações built-in | M02.U07 | ✅ Estrutura |
| 02.07.01 | type, isinstance, id, dir, help; inspeção de valores | M02.U07.L01 | ⏳ Pendente |
| 02.07.02 | Truthiness, valores vazios, zero, None, avaliação condicional | M02.U07.L02 | ⏳ Pendente |
| 02.07.03 | Built-ins: abs, round, min, max, sum, len, sorted, range, enumerate, zip, any, all | M02.U07.L03 | ⏳ Pendente |
| 02.07.04 | Comparação de tipos, limites, operações incompatíveis, experimentação | M02.U07.L04 | ⏳ Pendente |
| 02.08 | Consolidação dos fundamentos | M02.U08 | ✅ Estrutura |
| 02.08.01 | Programa interativo: entrada, conversão, cálculo, variáveis, saída | M02.U08.L01 | ⏳ Pendente |
| 02.08.02 | Validação, mensagens de erro, valores inesperados, legibilidade | M02.U08.L02 | ⏳ Pendente |
| 02.08.03 | Desafios integrados: tipos, operadores, conversões, strings | M02.U08.L03 | ⏳ Pendente |
| 02.08.04 | Avaliação prática: calculadora administrativa, testes, explicação | M02.U08.L04 | ⏳ Pendente |

> **Nota:** As demais unidades (M03–M16) seguem o mesmo padrão. A matriz completa está no JSON `CURRICULUM_MANIFEST.json`.

## Especializações (E01–E14)

### E01 — Ciência de Dados e Computação Científica (180h, 6U, 24L)

| Código DOCX | Título DOCX | ID Plataforma | Status |
|-------------|-------------|---------------|--------|
| E01.01 | NumPy: arrays, broadcasting, ufuncs | E01.U01 | ✅ Estrutura |
| E01.01.01 | ndarray: criação, atributos, indexação avançada | E01.U01.L01 | ⏳ Pendente |
| E01.01.02 | Broadcasting: regras, vetorização, performance | E01.U01.L02 | ⏳ Pendente |
| E01.01.03 | Ufuncs: vetorizadas, reduce, accumulate, custom | E01.U01.L03 | ⏳ Pendente |
| E01.01.04 | Memória: views, copies, strides, buffers | E01.U01.L04 | ⏳ Pendente |
| E01.02 | Pandas: Series, DataFrames, IO, time series | E01.U02 | ✅ Estrutura |
| E01.02.01 | Series: index, operações, alignment, missing | E01.U02.L01 | ⏳ Pendente |
| E01.02.02 | DataFrames: criação, seleção, groupby, pivot | E01.U02.L02 | ⏳ Pendente |
| E01.02.03 | IO: CSV, Parquet, Excel, SQL, JSON, API | E01.U02.L03 | ⏳ Pendente |
| E01.02.04 | Time series: resample, rolling, datetime index | E01.U02.L04 | ⏳ Pendente |
| E01.03 | Visualização: Matplotlib, Seaborn, Plotly | E01.U03 | ✅ Estrutura |
| E01.03.01 | Matplotlib: figure, axes, subplots, customization | E01.U03.L01 | ⏳ Pendente |
| E01.03.02 | Seaborn: statistical plots, aesthetics, facets | E01.U03.L02 | ⏳ Pendente |
| E01.03.03 | Plotly: interactive, dashboards, export | E01.U03.L03 | ⏳ Pendente |
| E01.03.04 | Storytelling: narrative, annotations, export | E01.U03.L04 | ⏳ Pendente |
| E01.04 | Estatística: inferência, testes, Bayesian | E01.U04 | ✅ Estrutura |
| E01.04.01 | Distribuições: amostrais, paramétricas, CLT | E01.U04.L01 | ⏳ Pendente |
| E01.04.02 | Testes: t-test, ANOVA, chi2, non-parametric | E01.U04.L02 | ⏳ Pendente |
| E01.04.03 | Intervalos de confiança, p-values, effect size | E01.U04.L03 | ⏳ Pendente |
| E01.04.04 | Bayesian: prior, likelihood, posterior, MCMC intro | E01.U04.L04 | ⏳ Pendente |
| E01.05 | Computação científica: SciPy, sympy, Numba | E01.U05 | ✅ Estrutura |
| E01.05.01 | SciPy: optimize, integrate, interpolate, signal | E01.U05.L01 | ⏳ Pendente |
| E01.05.02 | Sympy: symbolic, algebraic, calculus, solving | E01.U05.L02 | ⏳ Pendente |
| E01.05.03 | Numba: JIT, nopython, parallel, cuda intro | E01.U05.L03 | ⏳ Pendente |
| E01.05.04 | Reproducibility: environments, containers, notebooks | E01.U05.L04 | ⏳ Pendente |
| E01.06 | Projeto: análise de dados reprodutível | E01.U06 | ✅ Estrutura |
| E01.06.01 | Projeto: definição, dados, exploração, modelagem | E01.U06.L01 | ⏳ Pendente |
| E01.06.02 | Projeto: visualização, comunicação, repositório | E01.U06.L02 | ⏳ Pendente |
| E01.06.03 | Projeto: documentação, limitações, ética | E01.U06.L03 | ⏳ Pendente |
| E01.06.04 | Avaliação e defesa | E01.U06.L04 | ⏳ Pendente |

### E02 — Engenharia de Dados e Big Data (180h, 6U, 24L)

| Código DOCX | Título DOCX | ID Plataforma | Status |
|-------------|-------------|---------------|--------|
| E02.01 | Data engineering: conceitos, pipelines | E02.U01 | ✅ Estrutura |
| E02.01.01 | ELT vs ETL, batch vs streaming, lambda/kappa | E02.U01.L01 | ⏳ Pendente |
| E02.01.02 | Data contracts: schemas, evolution, registry | E02.U02.L02 | ⏳ Pendente |
| E02.01.03 | Storage: files, object store, warehouse, lake | E02.U02.L03 | ⏳ Pendente |
| E02.01.04 | Governance: lineage, catalog, quality, privacy | E02.U02.L04 | ⏳ Pendente |
| E02.02 | Streaming: Kafka, Flink, Spark Structured Streaming | E02.U02 | ✅ Estrutura |
| E02.02.01 | Kafka: topics, partitions, consumer groups, exactly-once | E02.U02.L01 | ⏳ Pendente |
| E02.02.02 | Kafka Streams / ksqlDB: processing, joins, windows | E02.U02.L02 | ⏳ Pendente |
| E02.02.03 | Spark Structured Streaming: watermarks, state, sinks | E02.U02.L03 | ⏳ Pendente |
| E02.02.04 | Flink: event-time, checkpoints, savepoints | E02.U02.L04 | ⏳ Pendente |
| E02.03 | Data lake: Parquet, Iceberg, Delta Lake | E02.U03 | ✅ Estrutura |
| E02.03.01 | Parquet: columnar, compression, predicate pushdown | E02.U03.L01 | ⏳ Pendente |
| E02.03.02 | Iceberg: ACID, time travel, schema evolution | E02.U03.L02 | ⏳ Pendente |
| E02.03.03 | Delta Lake: ACID, merge, vacuum, Z-order | E02.U03.L03 | ⏳ Pendente |
| E02.03.04 | Lakehouse: unity catalog, governance, federated query | E02.U03.L04 | ⏳ Pendente |
| E02.04 | Orquestração: Airflow, Dagster, Prefect | E02.U04 | ✅ Estrutura |
| E02.04.01 | Airflow: DAGs, operators, sensors, XCom, taskflow | E02.U04.L01 | ⏳ Pendente |
| E02.04.02 | Dagster: assets, sensors, partitions, software-defined | E02.U04.L02 | ⏳ Pendente |
| E02.04.03 | Prefect: flows, tasks, deployments, orchestration | E02.U04.L03 | ⏳ Pendente |
| E02.04.04 | Comparison: when to use which, migration | E02.U04.L04 | ⏳ Pendente |
| E02.05 | Quality: Great Expectations, dbt tests | E02.U05 | ✅ Estrutura |
| E02.05.01 | Great Expectations: suites, checkpoints, data docs | E02.U05.L01 | ⏳ Pendente |
| E02.05.02 | dbt: models, tests, macros, packages, CI/CD | E02.U05.L02 | ⏳ Pendente |
| E02.05.03 | Data contracts enforcement: CI/CD integration | E02.U05.L03 | ⏳ Pendente |
| E02.05.04 | Observability: lineage, freshness, SLA monitoring | E02.U05.L04 | ⏳ Pendente |
| E02.06 | Projeto: pipeline E2E | E02.U06 | ✅ Estrutura |
| E02.06.01 | Projeto: ingestion raw → curated → serving | E02.U06.L01 | ⏳ Pendente |
| E02.06.02 | Projeto: streaming + batch hybrid pipeline | E02.U06.L02 | ⏳ Pendente |
| E02.06.03 | Projeto: quality gates + alerting + docs | E02.U06.L03 | ⏳ Pendente |
| E02.06.04 | Avaliação e documentação | E02.U06.L04 | ⏳ Pendente |

> **Nota:** Especializações E03–E14 seguem mesma estrutura. Ver `CURRICULUM_MANIFEST.json` para matriz completa.

## Projetos Integradores

| ID | Módulo/Espec | Título | Horas | Critério | Status |
|----|--------------|--------|-------|----------|--------|
| pi-00 | M00 | Ambiente Linux de desenvolvimento reproduzível | 10 | 70/100 | ✅ Estrutura |
| pi-01 | M02 | Calculadora administrativa e financeira | 15 | 70/100 | ✅ Estrutura |
| pi-07 | M10 | API REST profissional com FastAPI | 20 | 70/100 | ✅ Estrutura |
| pi-16 | M16 | Consolidação profissional: app full-stack deployada | 30 | 70/100 | ✅ Estrutura |
| pi-e01 | E01 | Pipeline de dados científicos | 20 | 70/100 | ✅ Estrutura |
| pi-e03 | E03 | Treinamento, avaliação, serving e operação ML | 25 | 70/100 | ✅ Estrutura |
| pi-e04 | E04 | Aplicação LLM/RAG/agent em produção | 25 | 70/100 | ✅ Estrutura |
| pi-e06 | E06 | Serviço Linux systemd + CLI + Desktop | 20 | 70/100 | ✅ Estrutura |
| pi-e07 | E07 | Automação documental headless com IA | 20 | 70/100 | ✅ Estrutura |
| pi-e08 | E08 | Plataforma OSINT/Threat Intel automatizada | 25 | 70/100 | ✅ Estrutura |
| pi-e09 | E09 | Aplicação Desktop/CLI/TUI distribuível | 20 | 70/100 | ✅ Estrutura |
| pi-e10 | E10 | Dispositivo IoT conectado com telemetria | 20 | 70/100 | ✅ Estrutura |
| pi-e11 | E11 | Sistema de backtesting quantitativo | 20 | 70/100 | ✅ Estrutura |
| pi-e12 | E12 | Jogo jogável empacotado | 15 | 70/100 | ✅ Estrutura |
| pi-e13 | E13 | Biblioteca nativa (C/Rust) com benchmarks | 25 | 70/100 | ✅ Estrutura |
| pi-e14 | E14 | Smart contract + frontend em testnet | 15 | 70/100 | ✅ Estrutura |

## Validação Automatizada

O script `npm run curriculum:check` executa as seguintes validações:

```typescript
// Validações obrigatórias (build falha se qualquer uma falhar)
1. curriculum.meta.moduleCount === 17
2. curriculum.meta.specializationCount === 14
3. curriculum.meta.unitCount === 207
4. curriculum.meta.lessonCount === 820
5. curriculum.meta.totalHours === 3415
6. curriculum.meta.coreHours === 1415
7. curriculum.meta.specializationHours === 2000
8. Soma de horas dos módulos === 1415
9. Soma de horas das especializações === 2000
10. Numeração módulos contínua 0-16
11. Numeração especializações contínua E01-E14
12. Slugs únicos (módulos, unidades, aulas, especializações)
13. IDs estáveis (formato regex válido)
14. Todas as aulas têm: objetivo, pré-requisitos, tecnologias, tópicos, conteúdo, exemplos, exercícios, referências, glossário, resumo
15. Todas as unidades têm: objetivo, aulas não vazias
16. Todos os módulos têm: objetivo, pré-requisitos, tecnologias, unidades não vazias
17. Todas as especializações têm: descrição, pré-requisitos, tecnologias, unidades não vazias
18. Projetos integradores têm: descrição, requisitos, entregáveis, rubrica, nota mínima
19. Referências têm: label, URL válida, kind, domain
```

## Rastreabilidade de Alterações

| Data | Versão | Alteração | Responsável | Arquivos Afetados |
|------|--------|-----------|-------------|-------------------|
| 2026-12-03 | 1.0.0 | Extração inicial do DOCX, geração de manifestos | Jonathan de Brito | `docs/CURRICULUM_MANIFEST.json`, `docs/CURRICULUM_TRACEABILITY.md`, `src/data/*.generated.json` |

---

**Próxima atualização:** Após produção da primeira leva de aulas (M00.U01), atualizar status de ⏳ Pendente para ✅ Produzido / 🔍 Em revisão / ✅ Validado.