# Diretrizes de Conteúdo — #CódigoFantasma

## Princípios Fundamentais

1. **Fidelidade curricular** — Cada aula deve ensinar exatamente o que está no DOCX (objetivos, tópicos, cargas horárias, dependências).
2. **Profundidade pedagógica** — Não apenas ementa: explicação teórica, exemplos funcionais, laboratório guiado, exercícios progressivos, casos-limite, referências.
3. **Autoralidade** — Material original. Não copiar apostilas, livros ou cursos protegidos. Consultar documentação oficial, specs, padrões reconhecidos.
4. **Precisão técnica** — Versões, limitações, requisitos declarados. Não inventar APIs, resultados, compatibilidade.
5. **Acessibilidade** — Linguagem clara, estrutura semântica, alternativas textuais, contraste.

## Estrutura Padrão de uma Aula

Cada aula (arquivo Markdown/JSON) deve conter:

```yaml
# Frontmatter obrigatório
id: "M00.U01.L01"                    # Identificador estável
moduleId: "M00"                      # Módulo pai
unitId: "M00.U01"                    # Unidade pai
number: 1                            # Número na unidade
title: "O que é computação..."       # Título original do DOCX
slug: "m00-u01-l01"                  # URL-friendly
hours: 3.125                         # Carga horária (decimal)
position: 1                          # Posição curricular absoluta (1-820)
objective: "Desenvolver raciocínio..." # Objetivo de aprendizagem
prerequisites: "Informática básica"  # Pré-requisitos
technologies: ["Linux", "fluxogramas"] # Tecnologias/ferramentas
topics: ["dados", "informação", "processamento"] # Tópicos abordados
```

```markdown
# Conteúdo da aula (Markdown)

## Objetivo de Aprendizagem
{objective}

## Conceitos Fundamentais
- Tópico 1: explicação
- Tópico 2: explicação

## Explicação Teórica
Texto completo com profundidade progressiva. Use:
- **Negrito** para termos técnicos
- `code` para sintaxe/comandos
- Blocos de código para exemplos
- Callouts para notas importantes

## Exemplos Funcionais
```python
# Exemplo 1: título
codigo_comentado = "explicado linha a linha"
print(codigo_comentado)
```
**Saída esperada:**
```
explicado linha a linha
```
**Explicação:** O que o código demonstra e por quê.

## Laboratório Guiado
Passo a passo reproduzível:
1. Comando/ação
2. Resultado esperado
3. Variação para testar caso-limite

## Exercícios Progressivos
### Exercício 1 (Guiado) — Básico
**Descrição:** Implemente X seguindo o exemplo.
**Código inicial:**
```python
# TODO
pass
```
**Critérios:** Executa sem erro, saída esperada.

### Exercício 2 (Independente) — Intermediário
**Descrição:** Estenda com funcionalidade Y.
**Critérios:** Funcionalidade extra, código organizado, testes.

### Exercício 3 (Desafio) — Avançado
**Descrição:** Resolva problema Z sem código inicial.
**Critérios:** Solução criativa, edge cases tratados, documentação.

## Casos-limite e Erros Frequentes
| Caso-limite | Descrição | Solução/Prevenção |
|-------------|-----------|-------------------|
| Exemplo | O que acontece | Como tratar |

## Critérios de Avaliação
- [ ] Conceitos explicados corretamente
- [ ] Exemplos funcionam e são comentados
- [ ] Laboratório reproduzível
- [ ] Exercícios avaliam o conteúdo ensinado
- [ ] Referências existem e são pertinentes
- [ ] Código segue PEP 8 / boas práticas

## Resumo Técnico
Síntese de 3-5 bullets dos conceitos-chave.

## Glossário
| Termo | Definição |
|-------|-----------|
| termo | definição clara e concisa |

## Referências Técnicas
1. [Título](URL) — Tipo: docs/video/book/etc. — Domínio: example.org
2. ...
```

## Estilo de Escrita

### Português Brasileiro
- Ortografia oficial (Acordo Ortográfico)
- Termos técnicos em inglês mantidos (ex: "array", "loop", "API")
- Evite anglicismos desnecessários ("fazer deploy" → "implantar")

### Tom
- Profissional, didático, encorajador
- Segunda pessoa do singular ("você") ou imperativo ("Implemente...")
- Evite primeira pessoa ("eu acho", "vou mostrar")

### Formatação
- **Títulos:** `# Aula`, `## Seção`, `### Subseção`
- **Código inline:** `variavel`, `funcao()`, `Classe`
- **Blocos de código:** sempre com linguagem (` ```python `)
- **Callouts:** `> **Nota:** Texto` ou `> **Atenção:** Texto`
- **Tabelas:** para comparações, glossários, casos-limite
- **Listas:** ordenadas para passos, não ordenadas para itens

## Exemplos de Código

### Requisitos
- **Funcionais** — Testados no Python 3.14+
- **Comentados** — Linha a linha quando didaticamente relevante
- **Mínimos** — Apenas o necessário para demonstrar o conceito
- **Idiomáticos** — Pythonic, PEP 8, type hints quando apropriado
- **Com saída** — Mostrar resultado esperado

### Template
```python
# Exemplo: [Título descritivo]
# Conceito demonstrado: [conceito]

from typing import List

def funcao_exemplo(parametro: str) -> List[str]:
    """Docstring explicativa."""
    # Passo 1: explicação
    resultado = parametro.split()
    # Passo 2: explicação
    return [item.upper() for item in resultado]

# Uso
entrada = "exemplo de string"
saida = funcao_exemplo(entrada)
print(saida)
# Saída esperada: ['EXEMPLO', 'DE', 'STRING']
```

## Exercícios

### Classificação por Dificuldade
| Nível | Descrição | Tempo Estimado |
|-------|-----------|----------------|
| Básico | Aplicação direta do conceito | 15-30 min |
| Intermediário | Combinação de conceitos, variação | 30-60 min |
| Avançado | Síntese, criatividade, edge cases | 60-120 min |

### Classificação por Tipo
| Tipo | Descrição |
|------|-----------|
| Guiado | Passo a passo, código inicial fornecido |
| Independente | Objetivo claro, aluno implementa do zero |
| Desafio | Problema aberto, múltiplas soluções válidas |

### Template de Exercício
```yaml
id: "M00.U01.L01-ex1"
title: "Exercício guiado: decomposição de problema"
description: "Decomponha o problema X em subproblemas usando fluxograma."
difficulty: "basic"           # basic | intermediate | advanced
type: "guided"                # guided | independent | challenge
starterCode: |                # Opcional
  # TODO: Implemente aqui
  pass
solution: |                   # Opcional (para validação automática futura)
  # Solução de referência
  pass
tests:                        # Critérios de validação
  - "Fluxograma tem início e fim"
  - "Subproblemas são independentes"
  - "Decisões são binárias"
```

## Referências Técnicas

### Critérios de Seleção
1. **Oficiais primeiro** — Python.org, PostgreSQL.org, DjangoProject.com, etc.
2. **Versões declaradas** — "Python 3.15 docs", "PostgreSQL 16 docs"
3. **Pertinência** — Diretamente relacionado ao tópico da aula
4. **Acessibilidade** — HTML semântico, sem paywall, em português quando possível
5. **Atualidade** — Verificar data da versão antes de referenciar

### Formato no JSON
```json
{
  "label": "Python 3.15 Documentation — Built-in Types",
  "url": "https://docs.python.org/3.15/library/stdtypes.html",
  "kind": "docs",
  "domain": "docs.python.org"
}
```

### Tipos de Recurso (ResourceKind)
- `docs` — Documentação oficial
- `book` — Livro (com ISBN/link oficial)
- `video` — Vídeo único (YouTube, etc.)
- `playlist` — Playlist/Curso em vídeo
- `course` — Curso estruturado (plataforma)
- `repo` — Repositório GitHub/GitLab
- `tool` — Ferramenta online (ex: regex101, jsonformatter)
- `community` — Comunidade/Fórum (ex: Stack Overflow, Reddit)
- `practice` — Exercícios/Prática (ex: LeetCode, HackerRank)

## Glossário

### Requisitos
- Termos técnicos da aula
- Definição clara, concisa, em português
- Exemplo de uso quando esclarecedor
- Cross-reference para aula onde termo é ensinado

### Template
```json
{
  "term": "Mutabilidade",
  "definition": "Capacidade de um objeto ter seu estado alterado após criação. Em Python, listas e dicionários são mutáveis; tuplas, strings e números são imutáveis."
}
```

## Validação de Qualidade (Checklist por Aula)

Antes de marcar como `reviewed`:

- [ ] **Estrutura:** Todos os campos obrigatórios preenchidos
- [ ] **Fidelidade:** Objetivo, tópicos, pré-requisitos, carga horária batem com DOCX
- [ ] **Técnica:** Exemplos testados, referências válidas, versões declaradas
- [ ] **Pedagógica:** Progressão lógica, exercícios avaliam o ensinado, casos-limite cobertos
- [ ] **Formatação:** Markdown válido, código syntax-highlightable, tabelas renderizam
- [ ] **Acessibilidade:** Textos alternativos, contraste, estrutura semântica
- [ ] **Idioma:** Português brasileiro correto, termos técnicos apropriados
- [ ] **Licença:** Código original ou compatível (MIT, PSF, Apache-2.0, etc.)

## Fluxo de Produção

1. **Leitura do DOCX** — Extrair unidade/aula, objetivos, tópicos, dependências, horas
2. **Pesquisa** — Documentação oficial, specs, referências confiáveis
3. **Redação** — Seguir template, produzir conteúdo completo
4. **Auto-revisão** — Checklist acima
5. **Revisão independente** — Segundo par de olhos (pedagógica + técnica)
6. **Correções** — Aplicar feedback
7. **Validação** — `npm run curriculum:check` passa, build ok
8. **Commit** — `docs: add M00.U01.L01 — O que é computação`
9. **Atualizar manifesto** — Status → `validated`

## Ferramentas de Apoio

- `npm run curriculum:generate` — Regenera JSONs do currículo
- `npm run curriculum:check` — Valida integridade
- `npm run test` — Roda testes unitários
- `npm run build` — Build completo (inclui geração de currículo)
- VS Code + extensões: Markdown All in One, Python, TypeScript, Astro

---

**Versão:** 1.0.0 | **Atualizado:** 2026-12-03 | **Próxima revisão:** Após primeira leva de aulas produzidas