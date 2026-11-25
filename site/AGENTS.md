# Regras para os cursos do Rust em Prática

Este guia vale para quem cria ou revisa cursos em `site/`. Use a aula de domínio da API 01 como modelo de composição e de sequência didática. Consulte o README para instalar e executar o site. [Aula de domínio da API 01](src/pages/axum/api_01/domain.tsx) · [README do site](README.md)

## Páginas e navegação

- Escreva as aulas diretamente em TSX, com uma página por aula e uma pasta por curso em `src/pages/`. Use `index.tsx` para a página inicial do curso. Quando houver trilhas, agrupe as páginas em subpastas, como `src/pages/axum/api_01/`.
- Mantenha URLs próprias e estáveis, com slugs em minúsculas separados por hífens, como `/api-01/domain`. Registre as rotas no Solid Router com carregamento por `lazy`. Use a lista de aulas do `course.ts` para compartilhar ordem, grupos, URLs e paginação. Preserve as URLs já publicadas.
- Mantenha o SSR. Uma visita direta deve entregar o texto da aula com título e descrição específicos, definidos com `usePageMetadata`. Use links reais na navegação. O roteador assume as transições entre páginas depois da hidratação.
- Use `SiteLayout` para o cabeçalho e o rodapé. No cabeçalho, a marca leva à home e o GitHub abre em outra aba. Mostre a localização logo abaixo, por exemplo **Início › Axum › API 01**.
- Use `CatalogCards` nas páginas de catálogo. Mostre título, objetivo e ação clara para abrir um curso ou uma trilha. Apresente conteúdo previsto como “Em breve”, com link a partir do momento em que a rota estiver disponível.

## Layout e componentes da aula

- Use `LessonLayout` com `breadcrumbs`, `navigation`, `outline` e `children`. Em telas largas, a lista de aulas fica à esquerda, o conteúdo no centro e “Nesta aula” à direita. Em telas menores, mantenha a lista e o índice acessíveis acima do conteúdo conforme o layout compartilhado.
- Componha a aula com `Lesson`, `LessonTitle`, `LessonDescription` e `LessonBody`. Use `Chapter` e `Subchapter` para a hierarquia. Defina os capítulos uma vez e reutilize a mesma lista de títulos e IDs no conteúdo e no índice. Use `LessonPagination` ao final, quando houver sequência de aulas.
- Mantenha em `src/components/` as peças usadas em mais de uma página. Os componentes compostos recebem dados e `children`, e a página decide a ordem do conteúdo. Reutilize os componentes do UI SDK da Vercel (`@ui-sdk/solid`) quando houver uma peça apropriada. Escreva componentes próprios para o que o SDK ainda não oferece e para compor as peças em torno do conteúdo da aula.
- Preserve a semântica e o teclado. Use um `h1` para o título principal, mantenha o destino `#conteudo` do link “Ir para o conteúdo” e marque a página atual na navegação. O índice usa links `#id` com rolagem suave quando a pessoa permite movimento. Preserve o foco visível e o acesso às aulas com JavaScript desativado. [Layout da aula](src/components/lesson/LessonLayout.tsx) · [Componentes de conteúdo](src/components/lesson/Lesson.tsx)

A composição de uma aula segue esta ordem.

```tsx
<LessonLayout
  breadcrumbs={breadcrumbs}
  navigation={lessonGroups}
  outline={[objectivesSection, ...Object.values(chapters)]}
>
  <Lesson>
    <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
    <LessonDescription items={objectives} />
    <LessonBody>
      <Chapter {...chapters.primeiroPasso}>
        {/* Comandos, código e explicação deste passo. */}
      </Chapter>
    </LessonBody>
  </Lesson>
  <LessonPagination {...pagination} />
</LessonLayout>
```

## Cores, fontes e código

- Use Tailwind CSS 4. Aplique classes utilitárias no TSX e mantenha os tokens de tema e as utilidades compartilhadas em `src/styles.css`. Reuse `page-width` nas páginas para manter as margens do site.
- Use `paper` e `surface` nos fundos claros, `ink` e `muted` para texto e `line` para bordas. Use `rust`, `rust-deep` e `rust-tint` para destaques, links e seleção. Preserve o contraste e o foco com o token `focus`. Use Bricolage Grotesque nos títulos, Inter no texto e IBM Plex Mono no código, conforme `font-heading`, `font-sans` e `font-mono`.
- Mostre arquivos e comandos com `Code`, um bloco abaixo do outro, acompanhando a ordem de leitura. Informe `language` e use `path` para identificar o arquivo que a pessoa vai editar. Use `CodeExample` no glossário. Essas peças mantêm o visual de editor escuro, a coloração do Highlight.js e a rolagem de linhas longas. [Tema do site](src/styles.css) · [Componentes de código](src/components/lesson/Code.tsx)

## Como escrever uma aula

1. Diga em português do Brasil o que a pessoa vai construir e o que precisa ter pronto. Na introdução de um projeto, mostre a criação das pastas, diga onde rodar cada comando, explique suas opções e mostre os arquivos gerados. Para projetos independentes, parta de um projeto novo. No curso de Axum, cada API começa do zero e usa um banco vazio quando chega à persistência.
2. Mostre só o código necessário para o passo atual e explique logo abaixo o que ele faz. Quando o mesmo arquivo crescer em etapas, apresente a versão cumulativa e diga se é para substituir o arquivo inteiro ou acrescentar o trecho. Use um comando por linha e indique a pasta de execução.
3. Em Rust, declare os módulos dos pais até o módulo folha antes de implementar o arquivo novo. Assim, o Rust Analyzer acompanha o código enquanto a pessoa escreve. Para módulos organizados em pastas, siga o padrão `mod.rs` com as declarações dos módulos.
4. Explique as escolhas na primeira vez que aparecem. Ao usar `#[derive(...)]`, diga o que cada trait permite fazer e mostre uma chamada curta. Ao usar `pub`, diga quem precisa acessar o módulo, o tipo, o campo ou a função indicada. Explique erros e validações com entradas concretas.
5. Apresente cada dependência, abstração e ferramenta quando ela resolver um problema da etapa. Nas APIs de Axum, comece pelas regras do domínio e da aplicação, teste o caso de uso e só depois vá ao banco e ao HTTP. Em outros cursos, escolha a sequência que respeite os pré-requisitos do assunto.
6. Escreva os testes depois do comportamento que eles cobrem. Ensine a rodá-los quando já houver casos úteis, explicando o resultado esperado. Na criação do primeiro projeto, começar com `cargo run` já permite verificar o que foi feito. Feche a aula com uma forma concreta de conferir a etapa e, quando o sistema de arquivos mudar, mostre a árvore final com os caminhos relevantes.

## Glossário compartilhado

- Coloque `<Glossary terms={["clone", "debug", "trait"]} />` no fim do tópico ou subtópico. Selecione apenas os termos que ajudam a entender aquela explicação. Uma ocorrência incidental como `None` em uma impressão de depuração pode ficar só como código inline.
- Reutilize entradas existentes. Para um termo novo, crie um arquivo TSX em `src/components/glossary/terms/`, use um identificador `snake_case` e registre-o em `src/components/glossary/terms.ts`. Exporte a entrada com `satisfies GlossaryEntry`.
- Escreva `label` e `description` de forma que sirvam a qualquer curso. Comece pela ideia principal e use dados e tipos simples. Reserve o contexto específico da aula para a própria página. Use `example` para código demonstrável e `steps` para explicar a sequência quando isso ajudar.
- Quando uma trait explicar o comportamento, mostre um `impl` manual ou o trecho pertinente da biblioteca. Leve da explicação básica ao detalhe técnico. Em `?`, por exemplo, mostre a mesma operação com `match` e com `?` antes de entrar em `Try`. Preencha `implementation` com `TraitImplementation` para o trecho vinculado à fonte e indique quando a versão exibida é um recorte ou adaptação didática.
- Preencha `references` em todas as entradas com pelo menos um link que leve diretamente à seção, ao método ou ao código-fonte. Use fontes primárias, como Rust Book, Rust Reference, documentação da biblioteca padrão ou documentação e repositório da crate. Confira o exemplo executável com a versão usada no curso.
- Use o diálogo compartilhado de `GlossaryProvider`. Ele acompanha a largura da área de conteúdo e mantém margem e rolagem interna no celular. Preserve o acesso por teclado, o fechamento por Escape e o retorno do foco ao termo que abriu o diálogo. [Registro de termos](src/components/glossary/terms.ts) · [Exemplo do operador `?`](src/components/glossary/terms/question_mark.tsx)

## Conferência antes de publicar

- Rode `pnpm check` e `pnpm build` dentro de `site/`. Abra a URL direta da aula e percorra a navegação do curso. Confira o índice, a paginação, os blocos longos e o glossário com teclado, em desktop e celular.
- Confira se os comandos e blocos podem ser copiados na ordem apresentada. Em cursos de construção de projetos, use o código executável de referência para verificar os exemplos. Mantenha a referência executável fora de `site/`. As aulas devem trazer arquivos e comandos suficientes para o aluno montar o próprio projeto, e o site deve rodar a partir de `site/`.
- Na API 01, marque com `checkpoint` apenas a última versão completa de cada arquivo alterado na aula. Use `path` literal relativo à raiz da API e um template literal sem interpolação. Ao mudar os checkpoints, confira `expectedTests` em `course.ts` e rode `python3 scripts/check-api-01-lessons.py` dentro de `site/`. Mantenha o baseline alinhado ao projeto de referência quando o código da API mudar. [Verificador de checkpoints](scripts/check-api-01-lessons.py)
