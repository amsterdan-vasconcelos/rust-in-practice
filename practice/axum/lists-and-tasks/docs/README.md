# Documentação da API 02

[Executar e experimentar as rotas](../README.md)

Esta documentação descreve a API 02 concluída e fornece uma trilha para reconstruí-la do zero.

## Escopo e fonte de verdade

Duas features, list e task, com domain → app → infra. Há newtypes, erros tipados, SQLx com SQLite local, adaptadores próprios sobre Axum, respostas JSON de erro e paginação. A base tem **128 testes**. Não há OpenAPI, configuração própria de pool, autenticação, configuração por ambiente, Box de causas ou logging com eprintln!.

O código atual é a fonte de verdade. Os blocos completos das aulas são checkpoints compiláveis dessa implementação. O último checkpoint coincide com todos os arquivos de src/, Cargo.toml e Cargo.lock do baseline.

## Aulas para construir do zero

Use uma pasta de estudo nova, separada da implementação de referência. Instale somente as dependências indicadas na aula. Rode os testes antes de avançar para a próxima camada. Cada arquivo listado é uma substituição completa; um arquivo não listado mantém a versão anterior.

| Aula | Resultado | Testes | Dependências novas |
| --- | --- | --- | --- |
| 01 | [Prepare o ambiente com mise, Rust e xh](lessons/setup.md) | — | Rust e xh via mise |
| 02 | [Criar uma API independente com Cargo](lessons/00-project.md) | 0 | nenhuma |
| 03 | [Domínio de listas com ListId e ListName](lessons/01-list-domain.md) | 5 | thiserror, uuid |
| 04 | [Contratos, casos de uso e paginação sem frameworks](lessons/02-list-application.md) | 25 | tokio (dev) |
| 05 | [Domínio de tarefas e vínculo com listas](lessons/06-task-domain.md) | 33 | nenhuma |
| 06 | [Casos de uso de tarefas com repositório em memória](lessons/07-task-application.md) | 48 | nenhuma |
| 07 | [Persistência de listas com SQLite e SQLx](lessons/03-list-sqlite.md) | 63 | sqlx |
| 08 | [Montagem dos serviços de listas](lessons/04-list-services.md) | 64 | nenhuma |
| 09 | [HTTP de listas e adaptadores compartilhados](lessons/05-list-http.md) | 80 | tokio (produção), axum, serde, tower (dev), serde_json (dev) |
| 10 | [Persistência de tarefas e integridade referencial](lessons/08-task-sqlite.md) | 102 | nenhuma |
| 11 | [Montagem dos serviços de tarefas](lessons/09-task-services.md) | 103 | nenhuma |
| 12 | [HTTP de tarefas, cascata e paginação ponta a ponta](lessons/10-task-http.md) | 128 | nenhuma |
| 13 | [Verificação final e preparação editorial](lessons/11-quality.md) | 128 | nenhuma |

As aulas de aplicação apresentam o contrato completo do CRUD e arquivos por caso de uso; o instrutor pode conduzir a leitura/teste de cada operação separadamente. Há duas passagens completas por domain → app → infra, primeiro listas e depois tarefas. A paginação de shared surge junto do contrato da aplicação; a interpretação de query string só surge no HTTP.

## Guias de consulta

| Documento | Uso |
| --- | --- |
| [Arquitetura e estrutura completa](architecture.md) | Localizar cada arquivo e reconhecer a direção das dependências |
| [Fluxos de requisição](request-flows.md) | Acompanhar criação, consulta, atualização, exclusão e erros |
| [Contrato HTTP](http-api.md) | Métodos, DTOs, status, validações e exemplos com xh |
| [Persistência](persistence.md) | Esquema, conexões, SQL condicional, transação, índices e reabertura |
| [Testes e inventário](testing.md) | Entender responsabilidades e consultar todos os 128 nomes |
| [Decisões e limites](decisions.md) | Preservar o escopo didático e evitar promessas não implementadas |
| [Conceitos de Rust](rust-concepts.md) | Consultar newtypes, From, map, transpose, Arc e módulos |
| [Preparação do site](site-authoring.md) | Consumir conteúdo e metadados de forma consistente |
| [Verificação e reprodução](verification.md) | Reexecutar aulas e conferir baseline |

## Artefatos para autoria

- [course.json](course.json): IDs, ordem, pré-requisitos, objetivos, arquivos e testes esperados por aula.
- [baseline.json](baseline.json): hashes dos fontes e manifestos e nomes exatos dos testes da base.
- [check_lessons.py](check_lessons.py): reconstrói cada checkpoint em diretório temporário, executa fmt/test, confere o estado final e roda Clippy.

O site apresenta estas etapas na trilha `/listas-e-tarefas/setup`. Os exemplos usam SQLx para acessar o SQLite local. Ao alterar a API, atualize a implementação, os testes, os checkpoints e os exemplos do site em conjunto.
