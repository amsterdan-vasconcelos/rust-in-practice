# Medição de desempenho HTTP

[Índice](README.md) · [Custos do banco](database-performance.md)

O roteiro abaixo descreve uma medição HTTP a ser preparada. O gerador de carga
e o script de relatório precisam ser escolhidos para executar o roteiro.

O [benchmark Rust do banco](database-performance.md) está disponível e permanece
ignorado na suíte normal. Ele mede componentes seriais do acesso ao Turso, sem
requisições HTTP, e não substitui uma medição da API sob concorrência.

## Executar em release

Dentro de `database-performance/`:

```sh
cargo build --release --locked
cargo run --release --locked
```

Esses comandos compilam e iniciam a API otimizada; não preparam dados, não
geram carga e não salvam estatísticas. A execução usa o ambiente, o `.env` e o
banco configurados normalmente. Para um experimento, use banco separado, por
exemplo `DATABASE_PATH=/tmp/api04-medicao.db cargo run --release --locked`.
Esse caminho precisa estar livre para começar com uma base vazia. A API aplica
as migrations, mas não insere listas e tarefas de exemplo.

## Planejar uma medição HTTP

Um futuro roteiro de carga pode usar estes cenários do contrato atual:

| Cenário | Requisição | Status esperado |
| --- | --- | --- |
| Saúde | `GET /health` | `200` |
| Listas | `GET /lists?limit=50&offset=0` | `200` |
| Tarefas de uma lista existente | `GET /lists/{id}/tasks?limit=50&offset=0` | `200` |
| Criação de tarefa em lista existente | `POST /tasks` | `201` |

Antes da medição, inicie a API em uma porta livre com `JWT_SECRET` configurado
e aguarde a resposta de `GET /health`. Cadastre uma conta de teste em
`POST /signup`, obtenha o `access_token` em `POST /signin` e prepare as listas
e tarefas usando essa conta. Envie `Authorization: Bearer <access_token>`
nas requisições a listas e tarefas. Use o ID de uma lista pertencente à conta
também no corpo de `POST /tasks`. Confira os [exemplos de requisição](http-api.md#cadastro-login-e-logout).

Antes de cronometrar, valide os status esperados, aqueça as operações e confira
se o token permanece válido pelo tempo da rodada. Renove o token entre rodadas.
Deixe compilação, startup e preparação fora do intervalo medido. Para comparar
escritas, inicie cada repetição com a mesma base, pois criar tarefas altera a
quantidade de registros durante a carga.

Registre versão do código, `Cargo.lock`, máquina, perfil, dados, duração,
concorrência, repetições e configuração de logs. Mantenha essas condições iguais
ao comparar mudanças. Preserve resultados e encerre o servidor ao terminar.

Separe taxa de respostas com o status esperado, latências dessas respostas,
respostas `503`, outros status e falhas de transporte. Uma recusa rápida não
deve aumentar a taxa de sucesso. Compare as repetições e os erros; não faça uma
média de percentis para representar o conjunto.

## Relação com os testes

Os [testes normais](testing.md) verificam comportamento, incluindo limites,
cancelamento e recuperação. Eles não medem capacidade ou latência. A existência
de testes concorrentes não significa que um benchmark HTTP foi executado.

Uma medição local divide CPU e disco entre API e gerador. Seus resultados não
comprovam capacidade de produção nem simulam, por si só, banco remoto, offsets
profundos ou uma mistura real de operações.
