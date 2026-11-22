# 05 — Montar os serviços da feature

[Índice da trilha](../README.md)

Pré-requisito: [Persistir tarefas com Turso local](04-turso.md).

## Objetivo

- Escolher o repositório concreto na infraestrutura
- Entender o tipo genérico preenchido
- Testar o fluxo integrado

## Construção

Temos contrato, caso de uso e adaptador. Agora conectamos essas peças sem inserir a escolha do banco na aplicação.

O ponto de composição é `features/task/infra/services.rs`. `TaskServices::new` recebe um banco aberto, constrói `TursoTaskRepository`, entrega-o a `CreateTask` e guarda o caso de uso pronto. O tipo genérico fica preenchido como `CreateTask<TursoTaskRepository>`.

O construtor é síncrono: ele monta valores; não consulta o banco. A operação async continua em `execute`. Usamos `pub` na montagem para simplificar a aula, como no restante da interface interna desta versão.

O teste de serviços usa o caso de uso montado e consulta o banco pelo ID devolvido. Ele verifica o encaixe das camadas, complementando os testes isolados da aplicação e do SQL. Não há dependência nova nesta aula.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [src/features/task/infra/mod.rs](../../src/features/task/infra/mod.rs)

<!-- file: src/features/task/infra/mod.rs -->
```rust
pub mod services;
pub mod turso;
```

### [src/features/task/infra/services.rs](../../src/features/task/infra/services.rs)

<!-- file: src/features/task/infra/services.rs -->
```rust
use toasty::Db;

use crate::features::task::{
    app::usecases::create_task::CreateTask,
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
}
impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::infra::turso::database::open_database;

    #[tokio::test]
    async fn creates_and_persists_task_through_services() {
        let database = open_database(":memory:")
            .await
            .expect("o banco deveria abrir");

        let services = TaskServices::new(database.clone());

        let task = services
            .create
            .execute(
                "  Estudar Rust  ".to_string(),
                Some("Ler sobre ownership".to_string()),
            )
            .await
            .expect("a tarefa deveria ser criada");

        assert_eq!(task.name, "Estudar Rust");

        let mut database = database;
        let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .expect("a consulta deveria funcionar");

        assert_eq!(rows.len(), 1);
        let fields = rows[0].as_record_unwrap();
        assert_eq!(fields[0], toasty::stmt::Value::from(task.name));
        assert_eq!(fields[1], toasty::stmt::Value::from(task.description));
    }
}
```

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **18 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Expor POST /tasks com Axum puro](06-http-create.md).
