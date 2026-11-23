# Preparação editorial para o futuro site

[Índice](README.md) · [Metadados](course.json) · [Verificação](verification.md)

Este repositório ainda não contém a implementação do site. Os arquivos em docs/ fornecem conteúdo e uma sequência verificável para criá-lo depois, sem exigir uma ferramenta de publicação específica agora.

## Fontes de conteúdo

- course.json: ordem, slug, título, pré-requisitos, objetivos, dependências introduzidas, arquivos alterados e total esperado de testes.
- lessons/*.md: texto da aula, comandos, código completo de cada arquivo alterado e checkpoint.
- Guias técnicos: material de consulta e explicações que não precisam interromper o passo a passo.
- baseline.json: identidade dos fontes/manifestos da base final e inventário de testes.

Os IDs 00-project a 10-quality são estáveis para a API 01. O schema_version do JSON é 1. Uma mudança no formato desses metadados precisa ser explícita para não quebrar um futuro consumidor.

## Estado atual para publicação

A API 01 tem **57 testes**: 9 de domínio, 15 da aplicação, 15 do Turso, 1 de serviços e 17 HTTP. Os totais por checkpoint estão em course.json; o [inventário de testes](testing.md) descreve a suíte executável atual.

app/tests/mod.rs declara create_task, list_tasks, update_task, delete_task e support. features/task/infra/turso/tests/mod.rs declara saves, queries, updates, deletes e support. Domínio, casos de uso e serviços mantêm testes inline pequenos. Não apresente os testes SQL como um tests.rs com gravação/consulta misturadas nem como blocos inline dos arquivos de UPDATE/DELETE.

Os helpers request, json_body e create_task pertencem aos testes HTTP. Eles não introduzem ApiJson ou outro extrator customizado na API 01. A API 02 será construída do zero numa trilha independente; o conteúdo do site não deve instruir o aluno a copiar e migrar os fontes desta API.

## Estrutura de uma aula

Cada capítulo contém objetivo, construção, arquivos completos e verificação antes de avançar. Os pré-requisitos são sequenciais. Um arquivo não listado permanece na versão da aula anterior. Um bloco de arquivo substitui o conteúdo inteiro, incluindo testes; não se deve adicionar o mesmo bloco de teste duas vezes.

O marcador abaixo associa um bloco ao seu caminho e é consumido pela ferramenta de verificação:

```text
<!-- file: src/caminho/arquivo.rs -->
```

Mantenha esses marcadores junto dos blocos. No site, eles podem originar abas por arquivo, botão de copiar e uma árvore de arquivos. Os caminhos são relativos ao diretório do projeto, não ao sistema do autor.

## Como apresentar a experiência

1. Mostre o objetivo e o resultado observável antes do código.
2. Mostre somente as dependências que entram naquele momento.
3. Indique se o comando deve rodar na raiz learn-apis-axum ou dentro de api_01.
4. Declare os módulos novos a partir do módulo pai. Apresente a declaração antes
   de pedir ao aluno que escreva o arquivo do módulo, inclusive na etapa de
   testes. Isso permite que o Rust Analyzer acompanhe a escrita.
5. Explique os conceitos usados no trecho antes de introduzir outras abstrações.
6. Termine com cargo test e a contagem esperada.
7. Permita consultar o código final sem confundi-lo com o checkpoint atual.

Não esconda os testes como um apêndice opcional: eles fazem parte da construção e aparecem antes da próxima camada. Zero testes só é esperado na inicialização. Capture especialmente o contraste entre uma interface sem implementação nova e uma funcionalidade com comportamento testável.

## Sequência pedagógica

O curso usa domain → app → infra. A instalação não começa com todas as dependências do manifesto final. O estudante comprova criação com fake antes de instalar Turso, e persistência antes de instalar Axum.

A organização final com mod.rs é usada desde a introdução dos módulos correspondentes. Isso evita exigir que o aluno reproduza mudanças de nomes que aconteceram durante a conversa. As simplificações de Clippy também já aparecem nos blocos finais, e a aula de revisão explica o antes/depois.

Não apresente TaskName, ApiJson ou ApiError como código existente da API 01. Use as limitações reais registradas em decisions.md para motivar essas ideias na versão seguinte.

## Pontos que merecem explicação visual

- Árvore física de arquivos versus árvore de módulos.
- Direção de dependência entre trait, caso de uso e adaptador.
- Caminho POST completo, da request ao SQL e de volta ao DTO.
- Diferença entre None, string vazia e texto com espaços na descrição.
- Diferença entre `NotFound`/`None` e `Err` ao produzir 404 ou 500.
- Database clonado versus Arc dos serviços.

Diagramas podem ser gerados a partir do texto e dos Mermaid dos guias. A representação visual precisa conservar os nomes e responsabilidades do código desta etapa.

## Exemplos e saídas

Os UUIDs mostrados em JSON são ilustrativos, não resultados fixos. Os exemplos de PUT/DELETE precisam instruir o aluno a copiar um ID retornado. GET usa array direto; não invente envelope paginado. Erros básicos são texto; não mostre um JSON padronizado antes da aula que o implementar.

A reprodução das aulas verifica compilação e testes em diretório temporário. Os exemplos curl do README são exercícios manuais com um servidor iniciado separadamente. Não anuncie testes de TCP ou de persistência em disco que não fazem parte da suíte.

## Publicação e manutenção futura

O conteúdo foi preparado como Markdown e JSON, sem ligação com framework de site, conta ou hosting. A escolha da plataforma e a publicação serão tarefas próprias quando forem solicitadas.

Quando houver correção de um bloco de aula, ajuste os arquivos completos e course.json se a lista de arquivos mudar. Reexecute check_lessons.py e os links locais. Se houver mudança de comportamento, atualize contrato, decisões, testes e baseline. Não altere silenciosamente a API 01 para que pareça conter recursos exclusivos da API 02.
