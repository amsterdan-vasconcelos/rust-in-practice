# Regras de construção e autoria do site

Siga este guia ao construir páginas do Rust na Prática e ao criar ou revisar qualquer curso em `site/`. Use a aula de domínio da API 01 como referência de composição. Consulte o README para instalar e executar o site. [Aula de domínio da API 01](src/pages/axum/api_01/domain.tsx) · [README do site](README.md)

Incorpore novas regras de construção à seção correspondente conforme forem definidas nas revisões das aulas.

## Páginas e navegação

- Escreva as aulas diretamente em TSX, com uma página por aula e uma pasta por curso em `src/pages/`. Use `index.tsx` para a página inicial do curso. Quando houver trilhas, agrupe as páginas em subpastas, como `src/pages/axum/api_01/`.
- Mantenha URLs próprias e estáveis, com slugs em minúsculas separados por hífens, como `/api-de-tarefas/domain`. Registre as rotas no Solid Router com carregamento por `lazy`. Mantenha um `course.ts` por curso para compartilhar a ordem das aulas, os grupos, as URLs e a paginação. Preserve as URLs já publicadas.
- Mantenha o SSR. Uma visita direta deve entregar o texto da aula com título e descrição específicos, definidos com `usePageMetadata`. Use links reais na navegação. O roteador assume as transições entre páginas depois da hidratação.
- Use `SiteLayout` para o cabeçalho e o rodapé. No cabeçalho, a marca leva à home e o GitHub abre em outra aba. Nas aulas, centralize a trilha de navegação no cabeçalho e use o título do card do curso, como em **Início › Axum › API de tarefas**.
- Use `CatalogCards` nas páginas de catálogo. Mostre título, objetivo e ação clara para abrir um curso ou uma trilha. Apresente conteúdo previsto como “Em breve”, com link a partir do momento em que a rota estiver disponível.

## Layout e componentes da aula

- Use `LessonLayout` com `navigation`, `outline` e `children`. A barra lateral compartilhada mostra os capítulos da aula atual e destaca o capítulo em leitura. A ação “Todas as aulas” abre a lista do curso na mesma barra. Em telas menores, ofereça a mesma navegação em um painel lateral aberto por botão.
- Componha a aula com `Lesson`, `LessonTitle`, `LessonDescription` e `LessonBody`. Use `LessonPagination` ao final, quando houver sequência de aulas.
- Mantenha em `src/components/` as peças usadas em mais de uma página. Os componentes compostos recebem dados e `children`, e a página decide a ordem do conteúdo. Use a [Solid UI para Solid 2.0](https://www.solid-ui.com/docs/components/) como primeira escolha em toda a interface. Confira o registro antes de criar qualquer componente. Se já houver uma peça apropriada, importe-a para `src/components/ui/` e componha ou adapte essa peça. Só crie um componente próprio quando a Solid UI não oferecer o comportamento necessário. O UI SDK fornece as primitivas usadas pela Solid UI.
- Preserve a semântica e o teclado. Use um `h1` para o título principal, mantenha o destino `#conteudo` do link “Ir para o conteúdo” e marque a página atual na navegação. O índice usa links `#id` com rolagem suave quando a pessoa permite movimento. Preserve o foco visível e o acesso às aulas com JavaScript desativado. [Layout da aula](src/components/lesson/LessonLayout.tsx) · [Componentes de conteúdo](src/components/lesson/Lesson.tsx)

## Capítulos e transições

- Dentro de `LessonBody`, marque cada nova etapa com `Chapter`. Todo capítulo tem `id` único na página e `title` obrigatório, exibido como `h2`. Use um título que anuncie a ação, como “Prepare os testes do caso de uso”.
- Comece com uma transição curta que explique o que será feito e por que a etapa entra agora. Escreva a transição antes de comandos, código ou nomes de arquivos.
- Use `Subchapter` para organizar arquivos e detalhes da mesma etapa. Quando o objetivo mudar, como ao passar da implementação para os testes, abra outro `Chapter`.
- Declare os títulos e IDs em `chapters`, na ordem de leitura. Use os mesmos dados em `Chapter` e no índice “Nesta aula”. Preserve os IDs existentes para manter os links diretos.
- Quando houver glossário, reúna os termos em um único `Glossary` como último filho direto de `Chapter`, depois dos subtítulos, do código e das explicações.

Exemplo de definição de um capítulo.

```ts
const chapters = {
  prepareOsTestes: {
    id: "prepare-os-testes",
    title: "Prepare os testes do caso de uso",
  },
}
```

Use essa definição no corpo e no índice.

```tsx
<LessonLayout
  navigation={lessonGroups}
  outline={[objectivesSection, ...Object.values(chapters)]}
>
  <Lesson>
    <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
    <LessonDescription items={objectives} />
    <LessonBody>
      <Chapter {...chapters.prepareOsTestes}>
        <p>Com o caso de uso pronto, declare o módulo de apoio que será compilado junto com os testes.</p>
        {/* Mostre e explique a declaração do módulo. */}
        <Glossary terms={["cfg_test"]} />
      </Chapter>
    </LessonBody>
  </Lesson>
  <LessonPagination {...pagination} />
</LessonLayout>
```

## Cores, fontes e código

- Use Tabler Icons em toda a interface, inclusive nos componentes adaptados da Solid UI. Reuse `Icon` e guarde os SVGs em `src/assets/icons/`. Dê um rótulo acessível ao controle quando o ícone for seu único conteúdo visível. [Licença do Tabler Icons](licenses/tabler-icons.txt)
- Use Tailwind CSS 4. Aplique classes utilitárias no TSX e mantenha os tokens de tema e as utilidades compartilhadas em `src/styles.css`. Reuse `page-width` nas páginas para manter as margens do site.
- Use `paper` e `surface` nos fundos claros, `ink` e `muted` para texto e `line` para bordas. Use `rust`, `rust-deep` e `rust-tint` para destaques, links e seleção. Preserve o contraste e o foco com o token `focus`. Use Bricolage Grotesque nos títulos, Inter no texto e IBM Plex Mono no código, conforme `font-heading`, `font-sans` e `font-mono`.
- Mostre arquivos e comandos com `Code`, um bloco abaixo do outro, acompanhando a ordem de leitura. Informe `language` e use `path` para identificar o arquivo que a pessoa vai editar. Use `CodeExample` no glossário. Essas peças mantêm o visual de editor escuro, a coloração do Highlight.js e a rolagem de linhas longas. [Tema do site](src/styles.css) · [Componentes de código](src/components/lesson/Code.tsx)

- Nos blocos de código Rust, siga o espaçamento do projeto prático. Declare primeiro os módulos privados (`mod`), depois os públicos (`pub mod`) e por último os módulos de teste com `#[cfg(test)]`. Separe cada grupo por uma linha em branco. Use a mesma separação entre declarações de tipos, funções e blocos `impl`. Agrupe os imports internos em um único `use crate::...` por escopo, inclusive nos módulos de teste. Use `crate::` também nas reexportações. Use o nome da dependência nos imports externos.

## Como escrever uma aula

1. Diga em português do Brasil o que a pessoa vai construir e o que precisa ter pronto. Na introdução de um projeto, mostre a criação das pastas, diga onde rodar cada comando, explique suas opções e mostre os arquivos gerados. Para projetos independentes, parta de um projeto novo. No curso de Axum, cada API começa do zero e usa um banco vazio quando chega à persistência.
2. Mostre só o código necessário para o passo atual e explique logo abaixo o que ele faz. Quando o mesmo arquivo crescer em etapas, apresente a versão cumulativa e diga se é para substituir o arquivo inteiro ou acrescentar o trecho. Use um comando por linha e indique a pasta de execução.
3. Em Rust, declare os módulos dos pais até o módulo folha antes de implementar o arquivo novo. Assim, o Rust Analyzer acompanha o código enquanto a pessoa escreve. Para módulos organizados em pastas, siga o padrão `mod.rs` com as declarações dos módulos.
4. Explique as escolhas na primeira vez que aparecem. Ao usar `#[derive(...)]`, diga o que cada trait permite fazer e mostre uma chamada curta. Ao usar `pub`, diga quem precisa acessar o módulo, o tipo, o campo ou a função indicada. Explique erros e validações com entradas concretas.
5. Apresente cada dependência, abstração e ferramenta quando ela resolver um problema da etapa. Ao habilitar uma feature de uma dependência, explique qual recurso ela libera e onde ele será usado. Ao desativar as features padrão, explique a escolha. Use código em linha para os nomes de crates e features, comandos e identificadores citados nas explicações. Nos cursos de APIs com Axum, siga a ordem das etapas abaixo. Nos demais cursos, respeite os pré-requisitos do assunto.
6. Escreva os testes depois do comportamento que eles cobrem. Ensine a rodá-los quando já houver casos úteis, explicando o resultado esperado. Na criação do primeiro projeto, começar com `cargo run` já permite verificar o que foi feito. Feche a aula com uma forma concreta de conferir a etapa e, quando o sistema de arquivos mudar, mostre a árvore final com os caminhos relevantes.

## Nomes das operações de leitura nas aulas

- Siga a convenção do projeto prático nos exemplos. Use `get_<entidade>` para o caso de uso que busca um item, `list_<entidades>` para o que lista uma coleção e `find` para as consultas do repositório.
- Ao apresentar o fluxo, mostre como o caso de uso chama o contrato. Por exemplo, `GetList` chama `find_by_id`, implementado pelo adaptador com `find_list`. `ListLists` chama `find_all`, que usa `find_lists`, e monta a página com os registros retornados.

## Arquitetura das APIs de Axum

Use arquitetura limpa organizada por feature. Cada feature reúne seu domínio, sua camada de aplicação e seus adaptadores de infraestrutura.

```text
src/features/<feature>/
├── domain/
├── app/
│   ├── interfaces/
│   └── usecases/
└── infra/
    ├── http/
    └── repositories/
```

## Ordem das etapas nas APIs de Axum

- Comece pelo domínio. Trabalhe uma feature por vez e conclua seu `domain/` e seu `app/` antes de passar à próxima. Quando todas as features tiverem domínio e aplicação, implemente a `infra/` de uma feature por vez.
- Dentro de `app/`, conclua primeiro os contratos em `interfaces/`. Só depois crie a pasta `usecases/`, declare seus módulos e implemente os casos de uso.
- Após implementar a camada, declare seus módulos de teste sob `#[cfg(test)]`. Prepare fixtures, dublês e demais objetos de teste antes de escrever os cenários que os usam.
- Coloque os testes dos casos de uso em `usecases/tests/`, com um arquivo por operação. Guarde o repositório em memória em `usecases/tests/support.rs`. Rode esses testes antes de passar ao banco ou ao HTTP.
- Conclua o trabalho da etapa na pasta em que está antes de passar à próxima. Conclua o código de `src/shared/` que a etapa usa antes de entrar nas features. Ao sair de `features/` para preparar código compartilhado, finalize esse bloco antes de voltar. Aplique essa ordem também ao trabalhar em subpastas de uma feature e nas demais pastas globais.
- Prepare a infraestrutura global antes dos adaptadores que dependem dela. No banco, apresente conexão, migrações, erros e testes globais antes dos repositórios das features. No HTTP, apresente os adaptadores compartilhados antes dos handlers. Depois de implementar as rotas da feature, conecte-as ao router principal e rode os testes de integração.
- Apresente uma parte do código por vez para reduzir a quantidade de caminhos e arquivos que o aluno precisa acompanhar. Crie a pasta quando começar a usá-la, declare os módulos do pai até a folha e escreva o código dessa parte antes de abrir a próxima. Por exemplo, crie `infra/http/cors/`, implemente e teste a política de origens e só então crie `infra/http/error/`. Mostre a versão cumulativa de `mod.rs` a cada adição, junto do módulo que ela carrega.
- Na API 01, ensine uma operação por vez, com passos curtos e verificações ao longo da implementação. A partir da API 02, agrupe as operações da mesma camada dentro da feature.
- Mantenha a sequência do roteiro na documentação do projeto prático. Ao revisar, percorra os blocos na ordem em que o aluno vai copiá-los e executá-los.

## Autoria e revisão de Traits em prática

- Escreva como em uma conversa paciente. Comece com uma situação concreta e mostre o que o código precisa fazer. Introduza os termos técnicos quando o exemplo já der base para entendê-los. Use situações de notificações, pedidos, produtos e repositórios para retomar ideias entre aulas.
- Alterne explicações, recortes de código e resultados. Divida assinaturas e decisões de arquitetura em passos curtos. Fale diretamente com quem lê, use “vamos” no desenvolvimento dos exemplos e responda no texto às perguntas que fizer. O curso segue um formato de leitura, sem exercícios, quizzes, FAQ, formulário de dúvidas ou chatbot.
- Explique decisões pelo contexto e pelo efeito no código. Evite atribuir preferências, recomendações ou experiência profissional ao autor do site. Use tabelas e diagramas quando ajudarem a acompanhar um exemplo, com texto que ligue a imagem à explicação.
- Ao revisar, leia cada seção do início ao fim. Confira se cada parágrafo prepara o próximo, se os termos são explicados antes de o raciocínio depender deles e se o tom de conversa chega também às explicações de sintaxe e arquitetura. Preserve a profundidade, a sequência e os exemplos. Distinga as ideias de [Thinking in Traits, de Matthias Endler](https://corrode.dev/blog/thinking-in-traits/) das adaptações e dos exemplos criados para o curso.

## Glossário compartilhado

- Cubra, de preferência, todos os conceitos relevantes apresentados ou usados no capítulo, inclusive nos blocos de código e nos testes. Cada glossário tem no máximo 10 verbetes. Se o capítulo trouxer mais conceitos, priorize os novos e os indispensáveis para acompanhar o raciocínio. Agrupe termos relacionados quando fizer sentido e explique os demais no texto. Capítulos de revisão, encerramento ou conferência podem ter menos verbetes ou dispensar o glossário quando não houver conceitos a retomar.
- Reutilize entradas existentes. Para um termo novo, crie um arquivo TSX em `src/components/glossary/terms/`, use um identificador `snake_case` e registre-o em `src/components/glossary/terms.ts`. Exporte a entrada com `satisfies GlossaryEntry`.
- Escreva `label` e `description` de forma que sirvam a qualquer curso. Comece pela ideia principal e use dados e tipos simples. Reserve o contexto específico da aula para a própria página. Use `example` para código demonstrável e `steps` para explicar a sequência quando isso ajudar.
- Quando uma trait explicar o comportamento, mostre um `impl` manual ou o trecho pertinente da biblioteca. Leve da explicação básica ao detalhe técnico. Em `?`, por exemplo, mostre a mesma operação com `match` e com `?` antes de entrar em `Try`. Preencha `implementation` com `TraitImplementation` para o trecho vinculado à fonte e indique quando a versão exibida é um recorte ou adaptação didática.
- Preencha `references` em todas as entradas com pelo menos um link que leve diretamente à seção, ao método ou ao código-fonte. Use fontes primárias, como Rust Book, Rust Reference, documentação da biblioteca padrão ou documentação e repositório da crate. Confira o exemplo executável com a versão usada no curso.
- Use o diálogo compartilhado de `GlossaryProvider`. Ele acompanha a largura da área de conteúdo e mantém margem e rolagem interna no celular. Preserve o acesso por teclado, o fechamento por Escape e o retorno do foco ao termo que abriu o diálogo. [Registro de termos](src/components/glossary/terms.ts) · [Exemplo do operador `?`](src/components/glossary/terms/question_mark.tsx)

## Conferência antes de publicar

- Rode `pnpm check` e `pnpm build` dentro de `site/`. Abra a URL direta da aula e percorra a navegação do curso. Confira o índice, a paginação, os blocos longos e o glossário com teclado, em desktop e celular.
- Percorra os capítulos na ordem do índice. Confira se cada título e transição aparecem antes dos exemplos e se o glossário, quando presente, encerra o capítulo.
- Confira se os comandos e blocos podem ser copiados na ordem apresentada. Em cursos de construção de projetos, use o código executável de referência para verificar os exemplos. Mantenha a referência executável fora de `site/`. As aulas devem trazer arquivos e comandos suficientes para o aluno montar o próprio projeto, e o site deve rodar a partir de `site/`.
### Verificação de checkpoints da API 01

Marque com `checkpoint` apenas a última versão completa de cada arquivo alterado na aula. Use `path` literal relativo à raiz da API e um template literal sem interpolação. Ao mudar os checkpoints, confira `expectedTests` em `course.ts` e rode `python3 scripts/check-api-01-lessons.py` dentro de `site/`. Mantenha o baseline alinhado ao projeto de referência quando o código da API mudar. [Verificador de checkpoints](scripts/check-api-01-lessons.py)

### Verificação de checkpoints da API 03

Marque com `checkpoint` a última versão completa de cada arquivo editado na aula. Mantenha `path` literal e o conteúdo em um template literal sem interpolação. Depois de alterar os exemplos, execute `node scripts/check-api-03-lessons.mjs` em `site/` para reconstruir o curso em um diretório temporário. Confira a contagem de testes em `course.ts` e sinalize os casos exclusivos de Unix. A etapa final usa o `Cargo.lock` da API 03 de referência e passa pelo Clippy com os lints padrão.
