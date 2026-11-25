# Instruções para `site-topcoat`

## Regras de organização

- Todo arquivo `mod.rs` contém somente declarações de módulos (`mod`, `pub mod` e variantes de visibilidade). Não coloque nele imports, `pub use`, funções, tipos, constantes, atributos de implementação ou lógica.
- Quando um módulo tem uma pasta correspondente, use o padrão `pasta/mod.rs`. Nunca mantenha `app.rs` ao lado de `app/` nem `components.rs` ao lado de `components/`.
- Aplique o mesmo padrão a outros módulos: não crie simultaneamente `nome.rs` e `nome/` no mesmo diretório.
- Mantenha a montagem do router em `src/app/router.rs`; `src/app/mod.rs` declara os módulos da aplicação.
- Organize rotas por curso e API: home em `src/app/pages/home.rs`, curso Axum em `src/app/pages/axum/course.rs` e wrappers de rota da API 01 em `src/app/pages/axum/api_01/`. Futuras APIs devem ter módulos próprios, por exemplo `api_02/`.
- Mantenha o conteúdo editorial em Markdown sob `src/conteudo/`: glossário em `glossary/`, aulas em `axum/api_01/`. Cada aula tem metadados no front matter e conteúdo Markdown; navegação da API fica em `axum/api_01/navigation.json`. O Rust mantém rotas, parser/renderizador e componentes compartilhados.
- Use `src/content/` para a máquina que interpreta Markdown e o converte em views `view!` do Topcoat. Renderize parágrafos, títulos, links, código, listas e diretivas de glossário com os componentes existentes.
- Deixe cada rota em seu próprio arquivo Rust; páginas de conteúdo devem ser wrappers enxutos que apontam ao Markdown correspondente. Use componentes reutilizáveis para estruturas compartilhadas; layouts devem ficar em componentes/layouts, não duplicados nas páginas.
- Use nomes semânticos que descrevam a função de cada componente, tipo e dado. Evite nomes genéricos como `component`, `ComponentGroup` e sufixos redundantes como `Data`; prefira nomes do domínio, como `navigation_link`, `LessonGroup` e `LessonLink`.
- Mantenha o layout de aula e cada peça da aula em `src/components/lesson/`: layout, navegação esquerda e direita, `Component`/`ComponentItem`, `Lesson`, título, descrição, capítulo, subcapítulo e paginação. O breadcrumb superior fica em `src/components/breadcrumb.rs`, e `Code` fica em `src/components/code.rs`.
- Mantenha o glossário genérico em `src/app/glossary/`, com cada termo em seu próprio arquivo Markdown dentro de `src/conteudo/glossary/`; o registro Rust apenas associa chaves aos arquivos de conteúdo. O glossário deve servir cursos e APIs diferentes. Implemente `glossary_group` e `glossary_item` como componentes reutilizáveis e preserve exemplos, passos, implementações e referências. As aulas devem referenciar termos tipados por diretivas Markdown.
- As páginas de aula devem compor esses componentes; evite recriar layout, breadcrumb, navegação, títulos ou capítulos diretamente em cada página.
- Preserve a independência de `site/`: `site-topcoat` não deve importar, gerar nem ler código, páginas ou artefatos da aplicação Solid.

## Topcoat, interface e estilos

- Siga a documentação da versão de Topcoat declarada em `Cargo.toml` e use os macros e APIs do Topcoat para páginas, layouts, componentes, rotas e assets.
- Prefira os componentes Topcoat UI em `src/components/ui/` quando forem adequados; mantenha componentes específicos do site diretamente em `src/components/`. Configure `components.toml` com `components_dir = "src/components/ui"` e mantenha `src/components/ui/mod.rs` para que `topcoat ui add` atualize esse módulo.
- Use Tailwind nas classes dos elementos `view!`; mantenha tokens, fontes e estilos compartilhados em `styles.css`.
- Mantenha assets necessários localmente em `public/` e sirva-os pelas rotas de assets configuradas no router.
- Preserve acessibilidade: estrutura semântica, rótulos para navegação e controles, foco visível e texto alternativo apropriado para imagens informativas.
- Evite dependências e funcionalidades que o site não usa. Não adicione banco de dados, inputs ou outras integrações sem uma necessidade concreta do produto.

## Rotas e conteúdo

- Declare explicitamente os caminhos das páginas nas macros de rota do Topcoat. A organização interna dos módulos não deve alterar URLs públicas já existentes.
- Use URLs consistentes com o site, preservando os caminhos atuais das aulas (`/api-01/...`) mesmo que o módulo Rust use o nome `api_01`.
- Mantenha títulos, descrições e objetivos no front matter das aulas Markdown; mantenha agrupamento e ordem de navegação em `navigation.json`. Não duplique esses metadados nos wrappers Rust nem substitua os arquivos Markdown por snapshots HTML gerados.

## Validação

- Após mudanças Rust, execute `cargo fmt --check`, `topcoat fmt --check` e `cargo check --offline` dentro de `site-topcoat/`.
- Ao adicionar ou reorganizar módulos, confira que todos os `mod.rs` seguem a regra de conter apenas declarações e que não há pares `nome.rs`/`nome/`.
- Não execute testes ou comandos que alterem serviços externos sem solicitação específica.
