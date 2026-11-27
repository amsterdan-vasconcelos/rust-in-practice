# 09 — Montagem dos serviços de tarefas

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Provar que serviços de criação e listagem compartilham o banco
- Preparar integração com o estado HTTP

## Construção e decisões

TaskServices monta CreateTask, ListTasks, UpdateTask e DeleteTask a partir de um TursoTaskRepository clonável. O repositório e seus clones compartilham o mesmo `toasty::Db`. Seu teste cria uma lista com ListServices, grava uma tarefa e a encontra por TaskServices.list. É uma verificação da montagem dos serviços, diferente dos testes SQL do adaptador. AppState continua temporariamente contendo só lists; tasks será integrado às rotas na próxima aula.

## Comandos

Execute dentro do projeto de estudo, exceto cargo new, que roda na pasta que receberá o projeto.

Nenhuma dependência nova nesta aula.

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

### `src/features/task/infra/mod.rs`

<!-- file: src/features/task/infra/mod.rs -->
```rust
pub mod repositories;
pub mod services;
```

### `src/features/task/infra/services.rs`

<!-- file: src/features/task/infra/services.rs -->
```rust
use toasty::Db;

use crate::features::task::app::usecases::{
    create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
    update_task::UpdateTask,
};

use crate::features::task::infra::repositories::turso::turso_task_repository::TursoTaskRepository;

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
    pub update: UpdateTask<TursoTaskRepository>,
    pub delete: DeleteTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);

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
    use crate::features::task::infra::services::*;
    use crate::{
        features::{
            list::{domain::list_name::ListName, infra::services::ListServices},
            task::{app::usecases::create_task::CreateTaskCommand, domain::task_name::TaskName},
        },
        infra::database::turso::connection::open_database,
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

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **103 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Exercício de compreensão

Diferencie a cópia de um handle Database e a cópia dos registros do banco.
