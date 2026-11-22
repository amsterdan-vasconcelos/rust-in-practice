# Documentação da API 01

[Execução e exemplos rápidos](../README.md)

Esta documentação reconstrói a API 01 como uma sequência de aulas e fornece a base conceitual para a API 02. As duas APIs agora são construções independentes do zero. Ela descreve a implementação existente, não funcionalidades planejadas.

## Escopo desta versão

Uma feature `task`, CRUD com quatro rotas, campos primitivos, Toasty com Turso local, Axum nativo e 57 testes. O código é organizado em `domain`, `app` e `infra`. UUID gera o identificador, mas o campo continua `String`. Não há listas, newtypes, ApiJson, erro HTTP centralizado, Box de causas, configuração própria de pool, paginação, OpenAPI ou configuração por ambiente.

## Caminho de aula

Faça a trilha em outro diretório de trabalho, sem sobrescrever a API 01 concluída, que permanece como primeira etapa do curso. A ferramenta de verificação já usa uma pasta temporária isolada.

Leia em ordem. Cada capítulo informa objetivo, pré-requisito, instalação necessária, arquivos completos alterados e teste de saída. As aulas usam a organização final com `mod.rs` desde que os módulos aparecem; não reproduzem reorganizações acidentais da conversa.

| Aula | Conteúdo | Testes ao terminar | Dependências introduzidas |
| --- | --- | --- | --- |
| 00 | [Criar o projeto e entender o Cargo](lessons/00-project.md) | 0 | nenhuma |
| 01 | [Entidade Task, strings e validações](lessons/01-domain.md) | 9 | nenhuma |
| 02 | [O contrato de persistência](lessons/02-repository-contract.md) | 9 | nenhuma |
| 03 | [Criar tarefas antes de escolher o banco](lessons/03-create-usecase.md) | 13 | uuid, tokio (dev) |
| 04 | [Persistir tarefas com Turso local](lessons/04-turso.md) | 17 | turso |
| 05 | [Montar os serviços da feature](lessons/05-services.md) | 18 | nenhuma |
| 06 | [Expor POST /tasks com Axum puro](lessons/06-http-create.md) | 24 | axum, serde, tokio (produção), tower (dev), serde_json (dev) |
| 07 | [Consultar tarefas com GET /tasks](lessons/07-list.md) | 34 | nenhuma |
| 08 | [Atualizar tarefas com PUT /tasks/{id}](lessons/08-update.md) | 48 | nenhuma |
| 09 | [Excluir tarefas com DELETE /tasks/{id}](lessons/09-delete.md) | 57 | nenhuma |
| 10 | [Organização, Clippy e fechamento da versão](lessons/10-quality.md) | 57 | nenhuma |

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
| [Preparação para o futuro site](site-authoring.md) | Consumir aulas e metadados sem perder a sequência |
| [Reprodução e verificação](verification.md) | Reexecutar os checkpoints e conferir a documentação |

## Artefatos estruturados

- [course.json](course.json): ordem das aulas, objetivos, pré-requisitos, arquivos e contagens de testes.
- [baseline.json](baseline.json): hashes dos fontes/manifestos da API 01 e os 57 nomes de testes.
- [check_lessons.py](check_lessons.py): ferramenta opcional de autoria que reconstrói as aulas em uma pasta temporária e verifica os checkpoints.

O código Rust atual é a fonte de verdade do comportamento. Os blocos completos das aulas registram cada checkpoint pedagógico. Ao alterar a API 01, atualize os dois e reexecute a verificação. A API 02 possui uma trilha independente do zero; consulte a preparação para a próxima versão, sem copiar nem alterar os fontes desta primeira aula.
