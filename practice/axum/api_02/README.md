# API 02 — listas e tarefas com Rust, Axum, Turso e Toasty

API didática organizada por feature e por camadas domain → app → infra. Esta é uma construção independente da API 01, com newtypes, listas, erros tipados, adaptadores HTTP e paginação. O curso anterior serve de base conceitual; seus fontes não precisam ser copiados.

## Documentação para aprender e ensinar

- [Índice e 12 aulas para construir do zero](docs/README.md)
- [Estrutura atual e arquitetura](docs/architecture.md)
- [Diferenças para a API 01](docs/api-01-comparison.md)
- [Contrato HTTP e exemplos de todas as rotas](docs/http-api.md)
- [Testes e inventário dos 128 testes](docs/testing.md)
- [Persistência, SQL e conexões](docs/persistence.md)
- [Reprodução dos checkpoints](docs/verification.md)
- [Preparação do futuro site](docs/site-authoring.md)

A trilha instala dependências somente quando são usadas e testa cada camada antes de avançar para a infraestrutura seguinte. Os capítulos incluem arquivos completos, testes e comandos. A documentação prepara o conteúdo do site; não inclui um site publicado.

## Executar

É necessária uma toolchain Rust com suporte à edição 2024. Não é necessária conta, token ou CLI do Turso: a implementação usa o driver Turso do Toasty com banco local.

A partir da pasta rust-in-practice:

```bash
cd practice/axum/api_02
cargo run
```

Endereço: http://127.0.0.1:3000. O banco todo.db é criado no diretório de execução. Todos os clientes compartilham os dados; não há autenticação.

## Testar e conferir qualidade

Dentro de api_02:

```bash
cargo fmt --check
cargo test
cargo clippy --all-targets -- -D warnings
```

Resultado esperado: **128 testes aprovados** e Clippy sem avisos. Para reconstruir as aulas numa pasta temporária:

```bash
python3 docs/check_lessons.py
```

Use --offline apenas se as dependências já estiverem no cache. Os testes não usam o todo.db do usuário.

## Rotas

| Método | Caminho | Sucesso |
| --- | --- | --- |
| GET | /health | 200, texto API funcionando |
| POST | /lists | 201, lista criada |
| GET | /lists | 200, página de listas |
| GET | /lists/{id} | 200, lista |
| PUT | /lists/{id} | 200, lista atualizada |
| DELETE | /lists/{id} | 204, sem corpo |
| POST | /tasks | 201, tarefa criada |
| GET | /lists/{id}/tasks | 200, página de tarefas |
| PUT | /tasks/{id} | 200, tarefa atualizada |
| DELETE | /tasks/{id} | 204, sem corpo |

Não existe GET /tasks nem GET /tasks/{id} nesta versão.

## Exemplo rápido

Em outro terminal, com o servidor iniciado:

```bash
curl -i http://127.0.0.1:3000/lists \
  -H 'Content-Type: application/json' \
  -d '{"name":"Escola"}'
```

Substitua pelo UUID realmente retornado:

```bash
LIST_ID='COLE-O-UUID-DA-LISTA'

curl -i http://127.0.0.1:3000/tasks \
  -H 'Content-Type: application/json' \
  -d "{\"list_id\":\"$LIST_ID\",\"name\":\"Estudar Rust\",\"description\":\"Ler sobre ownership\"}"

curl -i "http://127.0.0.1:3000/lists/$LIST_ID/tasks?limit=2&offset=0"
```

Coleções usam este envelope:

```json
{
  "items": [],
  "pagination": { "limit": 2, "offset": 0, "has_more": false }
}
```

limit aceita de 1 a 100 (default 50); offset é u32 (default 0). A ordenação é por nome e ID. Parâmetros desconhecidos/repetidos são rejeitados. Uma lista existente sem tarefas retorna página vazia; uma lista inexistente retorna 404.

## Regras principais

- Nome de lista: de 1 a 100 chars() após trim; nome de tarefa: de 1 a 200.
- Descrição: até 5000 chars(), preservando espaços; ausência/null e string vazia são distintos.
- Uma tarefa precisa pertencer a uma lista existente. PUT mantém seu id e list_id.
- PUT substitui a descrição: omitir ou enviar null remove o valor anterior.
- Excluir uma lista também exclui suas tarefas por ON DELETE CASCADE.
- Campos JSON desconhecidos são rejeitados.
- Erros HTTP usam JSON com code e message, incluindo rejeições dos extratores.

Consulte o [contrato completo](docs/http-api.md) para PUT/DELETE, códigos de erro e exemplos de rejeição.

## Estrutura e escopo

app/mod.rs reexporta o router de app/router.rs; app/tests/mod.rs organiza testes de listas, tarefas, erros e paginação. Cada feature contém domain, app e infra. infra/turso/database/mod.rs abre a base e configura conexões; shared/pagination.rs não depende de HTTP nem banco.

O Toasty gerencia as conexões a partir de um `toasty::Db` compartilhado. Os adaptadores usam modelos de persistência próprios. A API tem erros simples e configuração local. Os scripts SQL são idempotentes, mas não formam um sistema de migrations com histórico. A [árvore completa](docs/architecture.md) e as [decisões didáticas](docs/decisions.md) registram esses limites.
