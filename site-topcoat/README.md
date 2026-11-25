# Rust em Prática — Topcoat

Aplicação independente em Rust com Topcoat, Tailwind CSS e componentes Topcoat UI. O conteúdo editorial fica em Markdown em `src/conteudo/`; um renderizador Rust o converte em views Topcoat. A aplicação não lê `site/`.

## Executar

Na pasta `site-topcoat/`:

```sh
topcoat dev
```

O servidor fica em <http://127.0.0.1:3000>. As páginas disponíveis são `/`, `/axum/` e as onze aulas em `/api-01/*`. `/api-01/` redireciona para a primeira aula.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `src/app/mod.rs` | Declarações dos módulos de páginas e router |
| `src/app/router.rs` | Registro das rotas e assets do Topcoat |
| `src/app/pages/home.rs` | Página inicial |
| `src/app/pages/axum/` | Catálogo do curso Axum e espaço para as páginas dos cursos de Axum |
| `src/app/pages/axum/api_01/` | Wrappers Rust das rotas das onze aulas da API 01 |
| `src/conteudo/glossary/` | Conteúdo Markdown dos termos reutilizáveis do glossário |
| `src/conteudo/axum/api_01/` | Conteúdo Markdown, metadados de aula e `navigation.json` |
| `src/content/` | Parser e renderizador Markdown para views Topcoat |
| `src/components/site_layout.rs` | Layout global do site |
| `src/components/lesson/` | Layout da aula, navegação lateral, sumário, paginação e componentes `Lesson*` |
| `src/components/breadcrumb.rs` | Navegação superior em trilha (`Início › Axum › API 01`) |
| `src/components/code.rs` | Componente reutilizável `Code` para exemplos |
| `src/components/catalog.rs` | Cartões reutilizáveis do catálogo |
| `src/components/ui/` | Componentes instalados do Topcoat UI |
| `styles.css` | Tema, fontes locais e utilitários Tailwind |
| `public/assets/` | Fontes incluídas no projeto |
| `public/site.js` | Ação local para copiar exemplos de código |

## Formato de conteúdo

As aulas em `src/conteudo/axum/api_01/*.md` começam com front matter contendo `title`, `description`, `number`, `total`, `canonical` e `objectives`. O corpo usa títulos Markdown: `##` inicia um capítulo e `###` inicia um subcapítulo. Acrescente um identificador estável ao título com `{#section-id}` quando ele for usado pelo outline.

Use cercas de código com a linguagem e o rótulo, por exemplo ` ```rust title="src/main.rs" `. O bloco `::: glossary` contém itens com a forma `- {glossary cargo}`. A navegação e os grupos de aulas ficam em `src/conteudo/axum/api_01/navigation.json`.

Cada arquivo em `src/conteudo/glossary/` tem `label` e `description` no front matter, e blocos `::: example`, `::: steps`, `::: implementation` e `::: references` conforme existirem para o termo. O parser Rust em `src/content/` transforma esses blocos em componentes e views Topcoat.
| `public/engrenagem-rust.webp` | Imagem da home |
