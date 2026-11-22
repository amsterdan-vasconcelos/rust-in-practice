# Conceitos de Rust usados nesta versão

[Índice](README.md) · [Comparação com API 01](api-01-comparison.md)

## Newtype e privacidade

TaskName(String) é um tipo distinto de String. A struct é pub, mas o campo .0 continua privado. Outro módulo não pode fazer TaskName("".to_string()) nem acessar name.0. Ele usa TryFrom, as_str e into_inner. Estar dentro de um módulo de testes filho permite enxergar itens privados do pai; isso não publica o campo para o resto da crate.

O newtype garante que o valor passou pelo seu construtor público. Ele não torna todos os aspectos do negócio imutáveis: um campo público Task.name ainda pode ser substituído por outro TaskName válido. ListId/TaskId aceitam UUIDs interpretáveis por Uuid::parse_str; gerar um novo usa v4, mas receber um ID não exige v4.

## TryFrom, FromStr, Display e From/Into

TryFrom<String> pode falhar ao validar nome ou descrição. FromStr permite "...".parse::<TaskId>(). Display permite id.to_string(). From<Task> para TaskResponse converte uma entidade válida para o formato de saída. Quando esse From existe, task.into() pode ser inferido como TaskResponse pelo tipo esperado.

From não retorna Result. TryFrom retorna Result. Não use From para uma validação que pode falhar.

## Result, ? e conversão de erros

? devolve cedo em caso de Err e chama From quando o erro de saída precisa de conversão. Uma implementação From<TaskRepositoryError> para CreateTaskError embrulha a categoria; outra, na infraestrutura, escolhe como traduzi-la para ApiError. Assim o caso de uso não conhece StatusCode.

Option representa ausência; Result representa sucesso/falha. Result<Option<Task>, E> tem três resultados relevantes: Ok(Some(task)), Ok(None) e Err(error). O fluxo HTTP distingue 200, 404 e 500/503 a partir disso.

## map em Result e Option

Result::map aplica a função apenas ao valor Ok e mantém Err. Option::map aplica a função apenas ao Some e mantém None. Na descrição do request, map(TaskDescription::try_from) muda Option<String> para Option<Result<TaskDescription, E>>.

transpose muda esse último formato para Result<Option<TaskDescription>, E>:

| Antes | Depois |
| --- | --- |
| None | Ok(None) |
| Some(Ok(descrição)) | Ok(Some(descrição)) |
| Some(Err(erro)) | Err(erro) |

Assim o ? do final pode propagar o erro da descrição sem perder sua opcionalidade.

## as_ref, empréstimos e consumo

Uma função de persistência recebe &Task, então não pode retirar task.description de dentro da entidade emprestada. as_ref cria Option<&TaskDescription>; map(as_str) chega a Option<&str>. Na conversão para resposta, a entidade é consumida: into_inner devolve a String que o newtype possuía, sem precisar clonar.

Os nomes usam trim, que retorna &str. A implementação reaproveita a String original se não há espaços removidos; quando trim produz uma fatia menor, to_owned cria o texto que será guardado. Esse detalhe existe nesta versão; ele não substitui a explicação inicial sobre quem possui o texto.

## Genéricos e associated types

CreateTask<R: TaskRepository> aceita uma implementação concreta da trait. Nos testes, R é o fake; no serviço, é TursoTaskRepository. Isso não exige Box<dyn Trait>. IntoCommand tem um associated type Command: cada request escolhe o tipo do comando produzido. Page<T> guarda entidades; PageResponse<T> guarda DTOs.

## Clone, Copy, Arc e Mutex

ListId, TaskId e Pagination são Copy: passar por valor copia um valor pequeno. TaskName e TaskDescription possuem String, portanto são Clone, sem Copy. Arc incrementa uma contagem de referências e compartilha um mesmo serviço. Database::clone compartilha o handle da base, sem copiar dados. Os fakes usam Mutex para permitir estado mutável através de &self; alguns testes usam Arc<Mutex<_>> para observar o fake depois de entregá-lo ao caso de uso.

Send/Sync são contratos de segurança para transferência/compartilhamento entre threads, não comandos que criam threads. Os extratores genéricos declaram esses bounds porque fazem parte do ambiente async do Axum. Não adicionamos async-trait nem apagamento dinâmico de tipos nesta versão.

## Paginação em memória

fetch_limit retorna limit + 1. Page::from_fetched compara len com limit para descobrir has_more e usa truncate para manter apenas os primeiros limit elementos. truncate altera o vetor, não o banco, e não preenche elementos se o vetor for menor. usize é o tipo esperado para tamanhos/índices do vetor; u32 é o tipo escolhido para os parâmetros da aplicação.

## mod, use e mod.rs

mod declara um módulo; use importa um caminho já existente para o escopo. `app/mod.rs` declara `pub mod router`, e `main` chama `app::router::router(...)`. O código de composição fica em `router.rs`. tests/mod.rs declara seus submódulos e mantém a árvore física alinhada à árvore lógica.

pub limita menos que pub(crate), mas itens só podem ser alcançados através de um caminho acessível. O executável atual não publica uma biblioteca. pub(super) em helpers de teste disponibiliza itens ao módulo pai e seus descendentes. #[cfg(test)] compila esses módulos apenas durante testes.

## Drop e arquivos temporários

A fixture do teste de banco cria uma pasta única e implementa Drop para tentar limpá-la ao sair do escopo, inclusive durante panic. As conexões são declaradas depois da fixture, para serem destruídas antes dela. O Drop ignora erro de limpeza para evitar um segundo panic durante a falha do teste. Esse helper pertence aos testes; não é uma nova abstração de persistência da aplicação.
