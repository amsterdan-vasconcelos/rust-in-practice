# API 04 — desempenho do banco

Este projeto ensina a medir o custo das conexões e das consultas no Turso
local. O [benchmark do banco](database-performance.md) compara conexões novas
e reutilizadas, pool e cache SQL. O [guia de desempenho HTTP](performance.md)
descreve como preparar uma medição sob carga.

A API 04 é um projeto independente no curso. Comece com `cargo new` em uma
pasta de estudos e use um banco vazio. Veja o [início da construção](development.md#construir-do-zero).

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
- [Desempenho HTTP](performance.md): execução em release e limites desta cópia,
  que não inclui os scripts de carga da origem.
- [Custo das operações do banco](database-performance.md): medição isolada com
  conexões novas, reutilizadas, pool e cache SQL experimental.
- [Manifesto Rust](../Cargo.toml): dependências e recursos habilitados.
- [Exemplo de ambiente](../.env.example): variáveis para desenvolvimento local.

## Como usar esta documentação

Os links para código são relativos ao repositório. Nos textos, caminhos que
começam com `src/` e `tests/` partem de `database-performance/`. Os comandos Cargo
mostrados nos capítulos devem ser executados nessa pasta, salvo indicação.
Os scripts Node e os pacotes de frontend do monorepo de origem não estão aqui.

A documentação conceitual explica a intenção. O código define o comportamento
executado; `/openapi.json` expõe o contrato gerado pelos atributos dos handlers.
Ao alterar uma regra, um endpoint ou uma configuração, atualize também o capítulo
correspondente e seus testes. O OpenAPI não descobre sozinho todos os caminhos
de erro possíveis.

## Escopo atual

O backend está implementado em Rust, com Axum, Turso local e documentação OpenAPI.
Esta pasta não contém frontend nem geração de cliente. A API 04 inclui cadastro,
login, renovação e logout,
JWT, hashes Argon2id e autorização por proprietário para listas e tarefas.

## Inventário da suíte atual

[Organização, comandos e inventário dos testes](testing.md): 269 testes normais e um benchmark manual ignorado.
