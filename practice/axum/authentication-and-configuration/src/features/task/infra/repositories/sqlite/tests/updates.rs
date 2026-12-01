use crate::features::{
    task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::sqlite::{
            sqlite_task_repository::SqliteTaskRepository,
            tests::support::{saved_task, test_database},
        },
    },
    user::domain::user_id::test_user_id,
};

async fn check_update(description: Option<&str>) {
    let (database, original) = saved_task(Some("Descrição anterior")).await;
    let repository = SqliteTaskRepository::new(database.clone());
    let other = Task {
        id: TaskId::new(),
        list_id: original.list_id,
        name: TaskName::try_from("Outra tarefa".to_string()).unwrap(),
        description: None,
    };
    assert_eq!(
        repository.save(test_user_id(), &other).await.unwrap(),
        SaveTaskOutcome::Created
    );
    let name = TaskName::try_from("Revisar Rust".to_string()).unwrap();
    let new_description =
        description.map(|text| TaskDescription::try_from(text.to_string()).unwrap());
    let updated = repository
        .update(test_user_id(), original.id, &name, new_description.as_ref())
        .await
        .expect("a atualização deveria funcionar")
        .expect("a tarefa deveria existir");

    assert_eq!(updated.id, original.id);
    assert_eq!(updated.list_id, original.list_id);
    assert_eq!(updated.name.as_str(), "Revisar Rust");
    assert_eq!(
        updated.description.as_ref().map(|value| value.as_str()),
        description
    );

    let repository = SqliteTaskRepository::new(database);
    let saved = repository
        .find_by_list(test_user_id(), original.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(saved.len(), 2);
    let stored = saved
        .iter()
        .find(|task| task.id == original.id)
        .expect("a tarefa atualizada deveria existir");
    assert_eq!(stored.list_id, original.list_id);
    assert_eq!(stored.name, updated.name);
    assert_eq!(stored.description, updated.description);
    let preserved = saved
        .iter()
        .find(|task| task.id == other.id)
        .expect("a outra tarefa deveria existir");
    assert_eq!(preserved.name, other.name);
    assert_eq!(preserved.description, other.description);
}

#[tokio::test]
async fn updates_name_and_description() {
    check_update(Some("Nova descrição")).await;
}

#[tokio::test]
async fn removes_description() {
    check_update(None).await;
}

#[tokio::test]
async fn missing_task_returns_none() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);
    let name = TaskName::try_from("Nome".to_string()).unwrap();
    let updated = repository
        .update(test_user_id(), TaskId::new(), &name, None)
        .await
        .expect("a atualização de ID inexistente deveria retornar sem erro");
    assert!(updated.is_none());
}

#[tokio::test]
async fn rolls_back_update_when_the_task_cannot_be_reconstructed() {
    let database = test_database().await;
    let owner = test_user_id();
    let id = TaskId::new();
    sqlx::query("INSERT INTO lists (id, name, owner_id) VALUES ('id-invalido', 'Escola', ?1)")
        .bind(owner.to_string())
        .execute(&database)
        .await
        .unwrap();
    sqlx::query(
        "INSERT INTO tasks (id, list_id, name) VALUES (?1, 'id-invalido', 'Nome original')",
    )
    .bind(id.to_string())
    .execute(&database)
    .await
    .unwrap();

    let repository = SqliteTaskRepository::new(database.clone());
    let name = TaskName::try_from("Novo nome".to_owned()).unwrap();
    let result = repository.update(owner, id, &name, None).await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence(_))));

    let saved_name: String = sqlx::query_scalar("SELECT name FROM tasks WHERE id = ?1")
        .bind(id.to_string())
        .fetch_one(&database)
        .await
        .unwrap();
    assert_eq!(saved_name, "Nome original");
}
