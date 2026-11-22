# Relação com a API de referência

[Índice](README.md) · [API 01 versus API 02](api-01-comparison.md)

A referência é o objetivo de uma trilha mais avançada, não a especificação de tudo que esta aula precisa conter. A API 02 já compartilha a organização por feature, newtypes, casos de uso, montagem de serviços, erros tipados e adaptadores HTTP. Conserva o caminho didático domain → app → infra.

A [API 03](../../api_03/docs/README.md) amplia esse escopo com autenticação, autorização por dono, OpenAPI, configuração, limites explícitos para o pool do Toasty e proteções do servidor.

| Área | API 02 | API 03 |
| --- | --- | --- |
| Modelagem | Entidades e newtypes e vínculo ListId | Feature `user` e vínculo das listas ao proprietário |
| Acesso aos dados | Listas e tarefas compartilhadas entre clientes | Cadastro, login, renovação e logout. Listas e tarefas filtradas pelo usuário autenticado |
| HTTP | Adaptadores de JSON/path/query e erros JSON | Contrato OpenAPI e middlewares de autenticação e proteção do servidor |
| Persistência | Pool interno do Toasty e scripts idempotentes | Pool do Toasty com limites explícitos e migrations com histórico |
| Configuração | Banco/endereço/porta fixos | Ambiente, validação de parâmetros e inicialização |
| Diagnóstico | Categorias de erro, sem causas preservadas | Box/#[source], logs e rastreamento |
| Testes | 128 testes com fakes, SQL, router e disco | Testes adicionais de autenticação, isolamento, TCP, shutdown e concorrência |

Execute cada etapa com seu próprio arquivo de banco. A API 02 inicializa o esquema com scripts idempotentes, enquanto a API 03 registra as versões já aplicadas em `__toasty_migrations`. Veja [como funciona o histórico de migrations da API 03](../../api_03/docs/persistence.md#migrations).
