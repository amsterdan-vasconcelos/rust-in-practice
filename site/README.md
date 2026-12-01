# Rust em Prática

Site em SolidJS 2.0 com SSR para cursos de Rust. O catálogo está em `/`. O curso Traits em prática começa em `/traits-em-pratica` e reúne 10 aulas. A página `/axum/` apresenta as quatro APIs do curso. As trilhas disponíveis começam em `/api-de-tarefas/setup`, `/listas-e-tarefas/setup` e `/autenticacao-e-configuracao/setup`. Os endereços dos cursos redirecionam para a primeira aula.

Com Node.js 22.18 ou superior e pnpm, execute dentro de `site/`.

~~~sh
pnpm install --frozen-lockfile
pnpm dev
~~~

Use `pnpm check` para conferir os tipos. Gere e inicie a versão de produção com os comandos abaixo.

~~~sh
pnpm build
pnpm start
~~~

O build produz os arquivos do navegador em `dist/client/` e o servidor em `dist/server/`. O servidor Node usa a porta 3000 por padrão e aceita as variáveis de ambiente `PORT` e `HOST`. Abrir uma URL diretamente faz o servidor renderizar a página com título, descrição e conteúdo. Depois que o JavaScript carrega, o Solid Router cuida da navegação sem recarregar a página.

## Estrutura do site

~~~text
src/
├── App.tsx
├── Document.tsx
├── components/
│   ├── Breadcrumb.tsx
│   ├── CatalogCards.tsx
│   ├── SiteLayout.tsx
│   ├── glossary/
│   │   └── terms/
│   └── lesson/
└── pages/
    ├── index.tsx
    └── axum/
        ├── index.tsx
        └── api_01/
            ├── course.ts
            ├── project.tsx
            ├── domain.tsx
            └── ...
~~~

O Solid Router lê as rotas em `src/App.tsx`. O `course.ts` define a ordem das aulas, os grupos da navegação lateral e o arquivo carregado para cada rota. A organização das pastas é independente das URLs publicadas.

### Estilos

O site usa Tailwind CSS 4 com o plugin oficial do Vite. As classes utilitárias ficam nos componentes TSX. O arquivo [src/styles.css](src/styles.css) define as fontes, as cores do tema e as utilidades compartilhadas, incluindo as cores dos tokens gerados pelo Highlight.js.

### Componentes interativos

A interface usa a [Solid UI para Solid 2.0](https://www.solid-ui.com/), com componentes do registro oficial no estilo Nova em [src/components/ui/](src/components/ui/). O UI SDK é a base dos componentes interativos. As cores semânticas usam a paleta do Rust em Prática nos dois temas. Os links de navegação permanecem links HTML, e o menu de aulas tem uma lista nativa para leitura sem JavaScript.

Para acrescentar uma peça do registro, consulte a documentação da Solid UI e use `pnpm dlx solidui-cli@1.0.0 add <componente>` a partir de `site/`. As licenças das fontes copiadas ficam em [licenses/](licenses/).

### Editar uma aula

Siga o [guia de autoria do site](AGENTS.md). Para editar uma aula da API 01, abra o arquivo correspondente em [src/pages/axum/api_01/](src/pages/axum/api_01/). Use `LessonLayout` com três arrays: `breadcrumbs` para o caminho no topo, `navigation` para a lista de aulas e `outline` para o menu “Nesta aula”. Dentro dele, componha `Lesson` com `LessonTitle`, `LessonDescription`, `Chapter` e `Subchapter`. Declare o título e o ID de cada capítulo em `chapters` e use o mesmo item em `Chapter` e no array `outline`. Abra o capítulo com uma transição antes do primeiro exemplo.

Use `<Code language="rust">` para um exemplo. Passe também `path` quando o código pertence a um arquivo. Marque com `checkpoint` o bloco completo que deve entrar na verificação cumulativa da aula. Use um template literal sem interpolação para o código.

O [glossário compartilhado](src/components/glossary/terms/) tem um arquivo TSX por termo. Quando houver termos a explicar, coloque um único `<Glossary terms={["clone", "debug", "trait"]} />` como último filho direto de `Chapter`. As definições e os exemplos devem servir a vários cursos.

Os projetos práticos em Rust são as referências executáveis. Com as dependências do site instaladas, rode `python3 scripts/check-api-01-lessons.py` dentro de `site/` para reconstruir e testar os checkpoints da API 01. A API 02 mantém as etapas de referência e o verificador de reconstrução em sua documentação. [Guias da API 01](../practice/axum/tasks-api/docs/README.md) · [Guias da API 02](../practice/axum/lists-and-tasks/docs/README.md)

A API 03 reconstrói o projeto a partir dos blocos das aulas com `node scripts/check-api-03-lessons.mjs` em `site/`. Use `--until <slug>` para verificar até uma aula específica. [Projeto prático da API 03](../practice/axum/authentication-and-configuration/README.md)

## Imagem da Home

A ferramenta de imagens integrada gerou a peça de abertura. O arquivo final é `public/engrenagem-rust.webp`.

> Use case: product-mockup. Asset type: high-end editorial cover image for a website teaching Rust programming, vertical 4:5 composition. Create a realistic studio product photograph of a single big heavy machined steel spur gear lying at a subtle tilt on a matte charcoal black surface, with sophisticated reddish burnt orange iron oxidation and polished silver highlights across the ridges. The inside of the gear is a simple circular hole, teeth clearly mechanical, no exact brand logo. Frame a nearly complete gear, centered slightly above center in the layout, with negative space around it; its lower edge may be partly covered by website caption. Architectural overhead lighting, warm orange edge light from upper left, microtexture visible, quiet dark background #191817 with minimal noise, restrained and beautifully art-directed, rich blacks. Reference visual tone: editorial industrial design and material study. No text, letters, graphic labels, watermarks, other objects, wireframes, sparks, fire or people.
