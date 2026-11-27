use toasty::sql;

use crate::features::task::infra::repositories::turso::tests::support::{
    saved_task, test_database,
};
use crate::{
    features::task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::turso::turso_task_repository::TursoTaskRepository,
    },
    infra::database::turso::connection::connect,
};

async fn check_update(description: Option<&str>) {
    let (database, original) = saved_task(Some("Descrição anterior")).await;
    let repository = TursoTaskRepository::new(database.clone());
    let other = Task {
        id: TaskId::new(),
        list_id: original.list_id,
        name: TaskName::try_from("Outra tarefa".to_string()).unwrap(),
        description: None,
    };
    assert_eq!(
        repository.save(&other).await.unwrap(),
        SaveTaskOutcome::Created
    );
    let name = TaskName::try_from("Revisar Rust".to_string()).unwrap();
    let new_description =
        description.map(|text| TaskDescription::try_from(text.to_string()).unwrap());
    let updated = repository
        .update(original.id, &name, new_description.as_ref())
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

    let repository = TursoTaskRepository::new(database);
    let saved = repository
        .find_by_list(original.list_id, Default::default())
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
    let repository = TursoTaskRepository::new(database);
    let name = TaskName::try_from("Nome".to_string()).unwrap();
    let updated = repository
        .update(TaskId::new(), &name, None)
        .await
        .expect("a atualização de ID inexistente deveria retornar sem erro");
    assert!(updated.is_none());
}

#[tokio::test]
async fn rolls_back_update_when_the_returned_task_is_invalid() {
    let (database, original) = saved_task(None).await;
    let mut connection = connect(&database).await.unwrap();
    // A chave estrangeira existe no SQL, mas o ID não é um UUID do domínio.
    sql::statement("INSERT INTO lists (id, name) VALUES ('invalid-id', 'Lista de teste')")
        .exec(&mut connection)
        .await
        .unwrap();
    sql::statement("UPDATE tasks SET list_id = 'invalid-id' WHERE id = ?1")
        .bind(original.id.to_string())
        .exec(&mut connection)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);
    let name = TaskName::try_from("Nome novo".to_string()).unwrap();
    let result = repository.update(original.id, &name, None).await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));

    let rows = sql::query("SELECT name FROM tasks WHERE id = ?1")
        .bind(original.id.to_string())
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(
        rows[0].as_record_unwrap()[0].as_str(),
        Some(original.name.as_str())
    );
}
