# 11 — Montagem dos serviços de tarefas

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Provar que serviços de criação e listagem compartilham o banco
- Preparar integração com o estado HTTP

## Construção e decisões

TaskServices monta CreateTask, ListTasks, UpdateTask e DeleteTask a partir de um SqliteTaskRepository clonável. O repositório e seus clones compartilham o mesmo `SqlitePool`. Seu teste cria uma lista com ListServices, grava uma tarefa e a encontra por TaskServices.list. É uma verificação da montagem dos serviços, diferente dos testes SQL do adaptador. AppState continua temporariamente contendo só lists; tasks será integrado às rotas na próxima aula.

## Comandos

Execute os comandos na pasta `lists-and-tasks`.

Nenhuma dependência nova nesta aula.

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

### `src/features/task/infra/mod.rs`

<!-- file: src/features/task/infra/mod.rs -->
```rust
pub mod repositories;
pub mod services;
```

O módulo `services` passa a ser público para que o estado HTTP possa construir `TaskServices` com o repositório já disponível.

### `src/features/task/infra/services.rs`

<!-- file: src/features/task/infra/services.rs -->
```rust
use sqlx::SqlitePool;

use crate::features::task::{
    app::usecases::{
        create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
        update_task::UpdateTask,
    },
    infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<SqliteTaskRepository>,
    pub list: ListTasks<SqliteTaskRepository>,
    pub update: UpdateTask<SqliteTaskRepository>,
    pub delete: DeleteTask<SqliteTaskRepository>,
}

impl TaskServices {
    pub fn new(database: SqlitePool) -> Self {
        let repository = SqliteTaskRepository::new(database);

        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository.clone()),
            delete: DeleteTask::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::{
            list::{domain::list_name::ListName, infra::services::ListServices},
            task::{
                app::usecases::create_task::CreateTaskCommand, domain::task_name::TaskName,
                infra::services::*,
            },
        },
        infra::database::sqlite::connection::open_database,
    };

    #[tokio::test]
    async fn create_and_list_services_share_the_same_database() {
        let database = open_database(":memory:").await.unwrap();
        let lists = ListServices::new(database.clone());
        let list = lists
            .create
            .execute(ListName::try_from("Escola".to_string()).unwrap())
            .await
            .unwrap();
        let services = TaskServices::new(database);
        let created = services
            .create
            .execute(CreateTaskCommand {
                list_id: list.id,
                name: TaskName::try_from("Estudar".to_string()).unwrap(),
                description: None,
            })
            .await
            .unwrap();
        let page = services
            .list
            .execute(list.id, Default::default())
            .await
            .unwrap();
        assert_eq!(page.items.len(), 1);
        assert_eq!(page.items[0].id, created.id);
        assert_eq!(page.items[0].list_id, list.id);
        assert_eq!(page.items[0].name, created.name);
        assert_eq!(page.items[0].description, created.description);
        assert!(!page.has_more);
    }
}
```

`TaskServices::new` repassa o mesmo banco aos casos de uso. O teste cria uma tarefa e a encontra pelo serviço de listagem, confirmando que ambos usam a mesma base.

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **103 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Confira sua compreensão

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. O que o teste de TaskServices faz depois de criar uma tarefa?

- **A.** Chama o serviço de listagem para encontrar a tarefa no mesmo banco
- **B.** Envia um GET para testar o router HTTP
- **C.** Abre uma base nova para procurar a tarefa

<details>
<summary>Ver resposta</summary>

**A.** Criar e listar pela mesma montagem comprova que os casos de uso compartilham o banco entregue aos serviços.

</details>

### 2. Onde TaskServices::new monta o adaptador concreto de tarefas?

- **A.** No código que serializa TaskResponse
- **B.** Na implementação de AppState do roteador HTTP
- **C.** No construtor dos serviços, a partir do SqlitePool

<details>
<summary>Ver resposta</summary>

**C.** O construtor cria SqliteTaskRepository e o repassa aos quatro casos de uso.

</details>

### 3. Por que o cenário de teste salva uma lista antes de criar a tarefa?

- **A.** Para determinar o limite padrão da listagem
- **B.** Para fornecer uma lista existente à qual a tarefa será vinculada
- **C.** Para que o nome da tarefa possa ser herdado da lista

<details>
<summary>Ver resposta</summary>

**B.** O repositório de tarefas exige que a lista referenciada já exista.

</details>
