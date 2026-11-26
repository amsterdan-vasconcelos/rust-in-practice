# Documentação do backend

Este é o ponto de entrada da documentação da `api_03`, a etapa de autenticação
em `rust-in-practice`. Os capítulos descrevem o código atual,
incluindo o pool de conexões, as proteções HTTP e os testes.

A API 03 é um projeto independente no curso. Comece com `cargo new` em uma
pasta de estudos e um banco vazio exclusivo desta etapa. As APIs anteriores
servem apenas como base conceitual. Veja o [início da construção](development.md#construir-do-zero).

## Roteiro para quem está chegando

| Ordem | Capítulo | O que você aprenderá |
| --- | --- | --- |
| 1 | [Aplicação e regras](application.md) | O que o sistema faz, quais dados guarda e quais regras aplica. |
| 2 | [Construir, executar e manter](development.md) | Como criar o projeto do zero, executar a referência e rodar os testes. |
| 3 | [Bibliotecas](dependencies.md) | Para que serve cada dependência direta e onde é usada. |
| 4 | [Mapa do código](code-map.md) | Onde encontrar cada responsabilidade e como as features se repetem. |
| 5 | [Fluxo de execução](request-flow.md) | Como uma requisição atravessa os extractors, use cases e banco. |
| 6 | [Contrato HTTP](http-api.md) | Rotas, formatos JSON, paginação, erros e exemplos de chamadas. |
| 7 | [Autenticação e autorização](authentication.md) | Ordem didática do cadastro, login, proteção por conta, renovação e logout. |
| 8 | [Persistência](persistence.md) | SQL, migrations, índices, transações e reconstrução das entidades. |

Para uma primeira visão técnica mais curta, leia o [guia de arquitetura](architecture.md).
Para iniciar imediatamente, siga o [README da API](../README.md).

## Guias de consulta

- [Configuração e comportamento operacional](../README.md): `.env`, variáveis,
  CORS, hosts permitidos, logs e prazos HTTP.
- [Pool de conexões](database-pool.md): criação, empréstimo, verificação e descarte.
- [Manifesto Rust](../Cargo.toml): dependências e recursos habilitados.
- [Exemplo de ambiente](../.env.example): variáveis para desenvolvimento local.

## Como usar esta documentação

Os links para código são relativos ao repositório. Nos textos, caminhos que
começam com `src/` e `tests/` partem de `api_03/`. Os comandos Cargo
mostrados nos capítulos devem ser executados nessa pasta, salvo indicação.
Os scripts Node e os pacotes de frontend do monorepo de origem não estão aqui.

A documentação conceitual explica a intenção. O código define o comportamento
executado; `/openapi.json` expõe o contrato gerado pelos atributos dos handlers.
Ao alterar uma regra, um endpoint ou uma configuração, atualize também o capítulo
correspondente e seus testes. O OpenAPI não descobre sozinho todos os caminhos
de erro possíveis.

## Escopo atual

O backend está implementado em Rust, com Axum, Turso local e documentação OpenAPI.
Esta pasta não contém frontend nem geração de cliente. A API 03 inclui cadastro,
login, renovação e logout,
JWT, hashes Argon2id e autorização por proprietário para listas e tarefas.

## Inventário da suíte atual

[Organização, comandos e inventário dos testes](testing.md): 269 testes.
