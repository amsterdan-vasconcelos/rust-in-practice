# Documentação da API 01

[Execução e exemplos rápidos](../../practice/axum/api_01/README.md)

Esta documentação reúne os guias de arquitetura, HTTP, persistência e testes da API 01. As [aulas do site](../../site/src/pages/axum/api_01/) reconstroem a API 01 do zero e dão a base conceitual para a construção independente da API 02.

## Escopo desta versão

Uma feature `task`, CRUD com quatro rotas, campos primitivos, Toasty com Turso local, Axum nativo e 57 testes. O código é organizado em `domain`, `app` e `infra`. UUID gera o identificador, mas o campo continua `String`. Não há listas, newtypes, ApiJson, erro HTTP centralizado, Box de causas, configuração própria de pool, paginação, OpenAPI ou configuração por ambiente.

## Caminho de aula

Faça a trilha em outro diretório de trabalho, sem sobrescrever a API 01 concluída, que permanece como primeira etapa do curso. A ferramenta de verificação já usa uma pasta temporária isolada.

Leia em ordem. Cada capítulo informa objetivo, pré-requisito, instalação necessária, arquivos completos alterados e teste de saída. As aulas usam a organização final com `mod.rs` desde que os módulos aparecem; não reproduzem reorganizações acidentais da conversa.

| Aula | Conteúdo | Testes ao terminar | Dependências introduzidas |
| --- | --- | --- | --- |
| 00 | [Criar o primeiro projeto Rust](../../site/src/pages/axum/api_01/project.tsx) | 0 | nenhuma |
| 01 | [Entidade Task, strings e validações](../../site/src/pages/axum/api_01/domain.tsx) | 9 | nenhuma |
| 02 | [O contrato de persistência](../../site/src/pages/axum/api_01/repository-contract.tsx) | 9 | nenhuma |
| 03 | [Criar tarefas antes de escolher o banco](../../site/src/pages/axum/api_01/create-usecase.tsx) | 13 | uuid, tokio (dev) |
| 04 | [Persistir tarefas com Turso local](../../site/src/pages/axum/api_01/turso.tsx) | 17 | toasty (driver turso) |
| 05 | [Montar os serviços da feature](../../site/src/pages/axum/api_01/services.tsx) | 18 | nenhuma |
| 06 | [Expor POST /tasks com Axum puro](../../site/src/pages/axum/api_01/http-create.tsx) | 24 | axum, serde, tokio (produção), tower (dev), serde_json (dev) |
| 07 | [Consultar tarefas com GET /tasks](../../site/src/pages/axum/api_01/list.tsx) | 34 | nenhuma |
| 08 | [Atualizar tarefas com PUT /tasks/{id}](../../site/src/pages/axum/api_01/update.tsx) | 48 | nenhuma |
| 09 | [Excluir tarefas com DELETE /tasks/{id}](../../site/src/pages/axum/api_01/delete.tsx) | 57 | nenhuma |
| 10 | [Organização, Clippy e fechamento da versão](../../site/src/pages/axum/api_01/quality.tsx) | 57 | nenhuma |

Os números são cumulativos. Repositórios fake e testes crescem com os contratos. As aulas já contêm as simplificações finais do Clippy; isso evita ensinar primeiro uma forma que será alterada apenas por estilo.

## Consulta técnica

| Guia | Para que usar |
| --- | --- |
| [Arquitetura e mapa de arquivos](architecture.md) | Localizar responsabilidades e entender as dependências |
| [Fluxos das quatro operações](request-flows.md) | Acompanhar entrada, caso de uso, SQL e retorno |
| [Contrato HTTP](http-api.md) | Construir clientes e comparar versões |
| [Persistência](persistence.md) | Entender Database, conexões, SQL e mapeamento |
| [Testes e inventário](testing.md) | Saber o que cada camada comprova e o que ainda não comprova |
| [Decisões e simplificações](decisions.md) | Preservar a intenção didática ao evoluir |
| [Glossário e dúvidas de Rust](rust-concepts.md) | Consultar módulos, ownership, Result, Option, From/Into e clones |
| [Comparação com a referência](reference-comparison.md) | Separar o que já temos dos próximos conceitos possíveis |
| [Preparação da API 02](api-02.md) | Retomar os conceitos e iniciar a trilha independente |
| [Autoria das aulas do site](site-authoring.md) | Consumir aulas e metadados sem perder a sequência |
| [Reprodução e verificação](verification.md) | Reexecutar os checkpoints e conferir a documentação |

## Aulas e verificação

- [course.ts](../../site/src/pages/axum/api_01/course.ts) define a ordem, os títulos, as rotas e os totais esperados de testes.
- [api-01-baseline.json](../../site/scripts/api-01-baseline.json) registra os hashes dos fontes e manifestos da API 01 e os 57 nomes de testes.
- [check-api-01-lessons.py](../../site/scripts/check-api-01-lessons.py) reconstrói o projeto em uma pasta temporária com o código das aulas e confere os checkpoints.

Se mudar o código da API 01, revise os blocos correspondentes das aulas e reexecute a verificação.
