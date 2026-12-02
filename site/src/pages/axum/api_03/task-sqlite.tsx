import { Card } from "~/components/ui/card"
import { Glossary } from "~/components/glossary/Glossary"
import { Code, CodeExample } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Usar a lista como fonte de autorização",
  "Manter a consistência das consultas e da atualização"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie a pasta do repositório" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "prepare-erros-e-mapeamento", title: "3. Prepare erros e mapeamento" },
  { id: "insira-e-liste-com-filtro-por-conta", title: "4. Insira e liste com filtro por conta" },
  { id: "atualize-e-exclua-so-quando-a-lista-for-da-conta", title: "5. Atualize e exclua só quando a lista for da conta" },
  { id: "prepare-os-modulos-de-teste", title: "6. Prepare a pasta e os módulos de teste" },
  { id: "reproduza-os-cenarios-no-sqlite", title: "7. Reproduza os cenários no SQLite" },
  { id: "teste-gravacao-e-indice-de-tarefas", title: "8. Teste a gravação e o índice de tarefas" },
  { id: "confira-a-etapa-antes-de-continuar", title: "9. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "10. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("task-sqlite")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>A tarefa conhece sua lista. Logo, para saber se Rui tem acesso à tarefa, a consulta precisa olhar para o dono da lista. Vamos fazer essa verificação no SQL usado pela própria operação.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Autorize pela lista no mesmo SQL</p>
            <ol class="grid gap-1">
              <li>Converta a linha em Task e preserve ausência de descrição.</li>
              <li>Escreva e leia dentro do conjunto de listas acessíveis.</li>
              <li>Confira atualização, exclusão e índices no banco.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Na raiz do projeto, crie a pasta que vai receber o adaptador SQLite da feature.</p>
            <Code language="bash">{`mkdir -p src/features/task/infra/repositories/sqlite
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/task/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>app</code>, <code>domain</code>, <code>infra</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>app</code>, <code>domain</code>, <code>infra</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>repositories</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod repositories;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>repositories</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>sqlite</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/repositories/mod.rs" checkpoint>{`pub mod sqlite;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>sqlite</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>delete_task</code>, <code>error</code>, <code>find_tasks_by_list</code>, <code>save_task</code>, <code>task_row</code>, <code>update_task</code>, <code>sqlite_task_repository</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/mod.rs">{`mod delete_task;
mod error;
mod find_tasks_by_list;
mod save_task;
mod task_row;
mod update_task;

pub mod sqlite_task_repository;
`}</Code>
              <p>Declare os módulos do adaptador. Comece a implementação pelos erros e pela conversão das linhas.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Comece pelos arquivos que cada query precisa importar. Converta os registros para valores do domínio antes de expor a resposta ao caso de uso.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/error.rs</code>}>
              <p>Os casos de uso esperam erros do contrato. Converta as falhas do SQL antes de usar o operador de propagação nas operações do repositório.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/error.rs" checkpoint>{`use crate::{
    features::task::app::interfaces::task_repository::TaskRepositoryError,
    infra::database::sqlite::sql::{QueryFailure, classify},
};

impl From<sqlx::Error> for TaskRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy(Box::new(error)),
            QueryFailure::Constraint => Self::ConstraintViolation(Box::new(error)),
            QueryFailure::Persistence => Self::Persistence(Box::new(error)),
        }
    }
}
`}</Code>
              <p>O adaptador converte o erro do SQLx no erro de persistência da camada de aplicação de tarefa. Por isso uma query pode usar ? depois do await e manter a causa disponível.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/task_row.rs</code>}>
              <p>O SQLite devolve os campos em tipos compatíveis com suas colunas. Crie um tipo de leitura que possa transformar a linha em valores válidos do domínio.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/task_row.rs" checkpoint>{`use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
};

#[derive(sqlx::FromRow)]
pub struct TaskRow {
    id: String,
    list_id: String,
    name: String,
    description: Option<String>,
}

impl TaskRow {
    pub fn into_task(self) -> Result<Task, TaskRepositoryError> {
        let id: TaskId = self
            .id
            .parse()
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;
        let list_id: ListId = self
            .list_id
            .parse()
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;
        let name = TaskName::try_from(self.name)
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;
        let description = self
            .description
            .map(TaskDescription::try_from)
            .transpose()
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;

        Ok(Task {
            id,
            list_id,
            name,
            description,
        })
    }
}
`}</Code>
              <p>FromRow lê as colunas do SQLite e constrói a representação de tarefa. Em seguida, o método de conversão valida os campos com os tipos de domínio. Assim um registro antigo ou corrompido pode produzir um erro controlado.</p>
            </Subchapter>
            <CodeExample language="text" title="A descrição atravessa duas representações">{`NULL no SQLite → None na linha → None na Task
Texto no SQLite → Some(texto) → Some(TaskDescription validada)
`}</CodeExample>
            <p>O mapeamento valida uma descrição quando ela existe. A ausência de descrição continua sendo um valor normal.</p>
            <Glossary terms={["sqlx", "fallible_conversion", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Na criação, faça a lista participar da condição de inserção. Na consulta, separe lista invisível de lista visível com página vazia. A mesma instrução observa os dois lados do relacionamento.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/save_task.rs</code>}>
              <p>Na gravação, os campos recebidos da aplicação precisam chegar ao banco em parâmetros. Observe como o repositório devolve o resultado da escrita.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/save_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepositoryError},
        domain::task::Task,
    },
    features::user::domain::user_id::UserId,
};

pub async fn save_task(
    pool: &SqlitePool,
    owner_id: UserId,
    task: &Task,
) -> Result<SaveTaskOutcome, TaskRepositoryError> {
    let description = task
        .description
        .as_ref()
        .map(|description| description.as_str());

    let inserted = sqlx::query(
        "INSERT INTO tasks (id, list_id, name, description)
         SELECT ?1, ?2, ?3, ?4
         WHERE EXISTS (SELECT 1 FROM lists WHERE id = ?2 AND owner_id = ?5)",
    )
    .bind(task.id.to_string())
    .bind(task.list_id.to_string())
    .bind(task.name.as_str())
    .bind(description)
    .bind(owner_id.to_string())
    .execute(pool)
    .await?;

    if inserted.rows_affected() == 0 {
        Ok(SaveTaskOutcome::ListNotFound)
    } else {
        Ok(SaveTaskOutcome::Created)
    }
}
`}</Code>
              <p>A inserção depende de o SELECT encontrar a lista daquela conta. Se a condição falhar, nenhuma tarefa é criada. Assim o vínculo só nasce para uma lista visível ao usuário.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/find_tasks_by_list.rs</code>}>
              <p>A leitura começa pelas condições da consulta. Em seguida, acompanhe como o código distingue uma linha retornada, uma lista de resultados e uma falha de persistência.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/find_tasks_by_list.rs" checkpoint>{`use sqlx::{FromRow, Row, SqlitePool};

use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::TaskRepositoryError, domain::task::Task,
            infra::repositories::sqlite::task_row::TaskRow,
        },
    },
    shared::pagination::Pagination,
};

pub const SQL: &str =
    "SELECT tasks_page.id, tasks_page.list_id, tasks_page.name, tasks_page.description
             FROM lists
             LEFT JOIN (
                 SELECT id, list_id, name, description FROM tasks
                 WHERE list_id = ?1
                 ORDER BY name, id LIMIT ?2 OFFSET ?3
             ) AS tasks_page ON tasks_page.list_id = lists.id
             WHERE lists.id = ?1 AND lists.owner_id = ?4
             ORDER BY tasks_page.name, tasks_page.id";

pub async fn find_tasks_by_list(
    pool: &SqlitePool,
    owner_id: UserId,
    list_id: ListId,
    pagination: Pagination,
) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
    let rows = sqlx::query(SQL)
        .bind(list_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .bind(owner_id.to_string())
        .fetch_all(pool)
        .await?;

    let Some(first) = rows.first() else {
        return Ok(None);
    };

    // Uma lista existente sem tarefas produz uma linha com as colunas nulas.
    if first.try_get::<Option<&str>, _>("id")?.is_none() {
        return Ok(Some(Vec::new()));
    }

    rows.iter()
        .map(|row| TaskRow::from_row(row)?.into_task())
        .collect::<Result<Vec<_>, _>>()
        .map(Some)
}
`}</Code>
              <p>Imagine uma lista de Lia com duas tarefas e a página seguinte já vazia. A subconsulta pega até limit + 1 tarefas daquele list_id, em ordem de nome e, em caso de empate, ID. Os parâmetros ?2 e ?3 controlam a página. O SELECT externo parte de lists e exige que a lista ?1 seja de quem fez a requisição (?4). O LEFT JOIN conserva a lista mesmo sem resultado na subconsulta. Com zero linhas, a lista está invisível para a conta e o retorno é None. Quando a lista fica visível mas a página está vazia, o id da tarefa vem nulo e o retorno é Some com um vetor vazio. Quando há tarefas, FromRow lê cada linha, into_task valida os campos e collect para no primeiro erro. O ORDER BY externo mantém a mesma ordem na resposta da instrução.</p>
            </Subchapter>
            <CodeExample language="text" title="Como distinguir lista vazia de lista inacessível">{`Lista do usuário + tarefas → linhas de tarefas
Lista do usuário sem tarefas → lista existe, página vazia
Lista de outra conta → lista inacessível
`}</CodeExample>
            <p>Se a consulta devolvesse só uma coleção de tarefas, os dois últimos casos ficariam indistinguíveis. A operação também indica a existência de uma lista acessível.</p>
            <Glossary terms={["sql_parameters", "foreign_key", "sql_index", "pagination", "user_authorization"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>A escrita também precisa repetir a verificação da lista. Se a conversão após UPDATE falhar, o código deve sair com erro antes de confirmar o novo estado.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/update_task.rs</code>}>
              <p>Uma alteração precisa encontrar um registro que a conta pode usar e devolver o resultado da escrita. Observe como os valores de entrada chegam até essa decisão.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/update_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::task::{
        app::interfaces::task_repository::{DescriptionChange, TaskRepositoryError},
        domain::{task::Task, task_id::TaskId, task_name::TaskName},
        infra::repositories::sqlite::task_row::TaskRow,
    },
    features::user::domain::user_id::UserId,
};

pub async fn update_task(
    pool: &SqlitePool,
    owner_id: UserId,
    id: TaskId,
    name: &TaskName,
    description: &DescriptionChange,
) -> Result<Option<Task>, TaskRepositoryError> {
    let (change_description, description) = match description {
        DescriptionChange::Keep => (false, None),
        DescriptionChange::Clear => (true, None),
        DescriptionChange::Set(value) => (true, Some(value.as_str())),
    };

    let mut transaction = pool.begin().await?;

    let row = sqlx::query_as::<_, TaskRow>(
        "UPDATE tasks
         SET name = ?1, description = CASE WHEN ?2 THEN ?3 ELSE description END
         WHERE id = ?4
         AND EXISTS (
             SELECT 1 FROM lists WHERE lists.id = tasks.list_id AND owner_id = ?5
         )
         RETURNING id, list_id, name, description",
    )
    .bind(name.as_str())
    .bind(change_description)
    .bind(description)
    .bind(id.to_string())
    .bind(owner_id.to_string())
    .fetch_optional(&mut *transaction)
    .await?;
    let updated = row.map(TaskRow::into_task).transpose()?;

    transaction.commit().await?;
    Ok(updated)
}
`}</Code>
              <p>O <code>match</code> transforma <code>DescriptionChange</code> em dois parâmetros. O primeiro diz se a descrição vai mudar. Quando ele é <code>false</code>, o <code>ELSE description</code> mantém o valor da própria linha. Quando é <code>true</code>, o <code>THEN ?3</code> grava <code>NULL</code> para <code>Clear</code> ou o texto para <code>Set</code>. A decisão acontece no mesmo <code>UPDATE</code> que troca o nome e verifica o proprietário com <code>EXISTS</code>.</p>
              <p><code>RETURNING</code> lê a linha atualizada na mesma instrução. <code>fetch_optional</code> retorna <code>None</code> quando o filtro não encontra uma tarefa da conta. Com uma linha, <code>map(TaskRow::into_task)</code> tenta reconstruir a entidade e <code>transpose()</code> move o erro para fora do <code>Option</code>. Se essa conversão falhar, <code>?</code> sai antes do <code>commit</code>. O rollback preserva o nome e a descrição anteriores.</p>
            </Subchapter>
            <CodeExample language="sql" title="A decisão da atualização vista pelo repositório">{`SET name = ?1,
    description = CASE WHEN ?2 THEN ?3 ELSE description END
`}</CodeExample>
            <p>A variável <code>?2</code> decide se a descrição deve mudar. Se for falsa, <code>ELSE description</code> preserva o valor. Se for verdadeira, <code>?3</code> carrega o texto de <code>Set</code> ou o <code>NULL</code> de <code>Clear</code>. O filtro de proprietário se aplica a todos os casos.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/delete_task.rs</code>}>
              <p>A exclusão precisa aplicar o filtro de acesso e confirmar se algum registro foi removido. Esse resultado vai informar a operação que chamou o código.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/delete_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
        domain::task_id::TaskId,
    },
    features::user::domain::user_id::UserId,
};

pub async fn delete_task(
    pool: &SqlitePool,
    owner_id: UserId,
    id: TaskId,
) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
    let affected = sqlx::query(
        "DELETE FROM tasks WHERE id = ?1
         AND EXISTS (
             SELECT 1 FROM lists WHERE lists.id = tasks.list_id AND owner_id = ?2
         )",
    )
    .bind(id.to_string())
    .bind(owner_id.to_string())
    .execute(pool)
    .await?;

    Ok(if affected.rows_affected() > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
`}</Code>
              <p>A exclusão aplica a condição de propriedade da lista na mesma instrução. A quantidade de linhas afetadas informa se o repositório devolve Deleted ou NotFound.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs</code>}>
              <p>As operações SQL já estão separadas em funções. Monte o adaptador que guarda o pool e encaminha cada método do contrato à função apropriada.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{
                DeleteTaskOutcome, DescriptionChange, SaveTaskOutcome, TaskRepository,
                TaskRepositoryError,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::{
                delete_task::delete_task, find_tasks_by_list::find_tasks_by_list,
                save_task::save_task, update_task::update_task,
            },
        },
    },
    shared::pagination::Pagination,
};

pub struct SqliteTaskRepository {
    pool: SqlitePool,
}

impl SqliteTaskRepository {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

impl TaskRepository for SqliteTaskRepository {
    async fn save(
        &self,
        owner_id: UserId,
        task: &Task,
    ) -> Result<SaveTaskOutcome, TaskRepositoryError> {
        save_task(&self.pool, owner_id, task).await
    }

    async fn find_by_list(
        &self,
        owner_id: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
        find_tasks_by_list(&self.pool, owner_id, list_id, pagination).await
    }

    async fn update(
        &self,
        owner_id: UserId,
        id: TaskId,
        name: &TaskName,
        description: &DescriptionChange,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        update_task(&self.pool, owner_id, id, name, description).await
    }

    async fn delete(
        &self,
        owner_id: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        delete_task(&self.pool, owner_id, id).await
    }
}
`}</Code>
              <p>Esta estrutura guarda o SqlitePool compartilhável. A implementação da trait distribui cada método para a função que contém a operação do banco. O caso de uso pode continuar dependendo só do contrato.</p>
            </Subchapter>
            <Glossary terms={["sql_transaction", "sql_returning", "sql_parameters", "question_mark", "trait"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Com as consultas e o adaptador prontos, prepare os arquivos usados para testar o banco real.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/features/task/infra/repositories/sqlite/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/features/task/infra/repositories/sqlite/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/mod.rs</code>}>
              <p>Registre <code>delete_task</code>, <code>error</code>, <code>find_tasks_by_list</code>, <code>save_task</code>, <code>task_row</code>, <code>update_task</code>, <code>sqlite_task_repository</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/mod.rs" checkpoint>{`mod delete_task;
mod error;
mod find_tasks_by_list;
mod save_task;
mod task_row;
mod update_task;

pub mod sqlite_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa com <code>#[cfg(test)]</code> e o módulo <code>tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>deletes</code>, <code>queries</code>, <code>query_plans</code>, <code>saves</code>, <code>support</code>, <code>updates</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/mod.rs" checkpoint>{`mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>Declare os cenários e o módulo de apoio. O próximo capítulo começa pela preparação da base de dados usada pelos testes.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Agora que as queries estão prontas, teste lista vazia, busca e escrita, ordenação e rollback. Use esses testes para conferir o comportamento antes de expor as rotas.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/support.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepository,
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository},
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
            infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
        },
    },
    shared::test_support::test_user_id,
};

pub use crate::infra::database::sqlite::test_support::owned_test_database as test_database;

pub async fn saved_task(description: Option<&str>) -> (SqlitePool, Task) {
    let database = test_database().await;
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).unwrap(),
    };
    SqliteListRepository::new(database.clone())
        .save(test_user_id(), &list)
        .await
        .expect("a lista de teste deveria ser salva");
    let task = Task {
        id: TaskId::new(),
        list_id: list.id,
        name: TaskName::try_from("Estudar Rust".to_string()).unwrap(),
        description: description.map(|text| TaskDescription::try_from(text.to_string()).unwrap()),
    };
    let outcome = SqliteTaskRepository::new(database.clone())
        .save(test_user_id(), &task)
        .await
        .expect("a tarefa de teste deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (database, task)
}
`}</Code>
              <p>As funções de apoio preparam os dados e permitem controlar o resultado do teste. Crie este arquivo antes dos cenários que vão reutilizá-lo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/deletes.rs</code>}>
              <p>Confira o que acontece com o registro escolhido e com os registros que precisam sobreviver à exclusão.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/deletes.rs" checkpoint>{`use crate::{
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                DeleteTaskOutcome, SaveTaskOutcome, TaskRepository,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::{
                sqlite_task_repository::SqliteTaskRepository,
                tests::support::{saved_task, test_database},
            },
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn deletes_only_requested_task_and_keeps_list() {
    let (database, first) = saved_task(None).await;
    let repository = SqliteTaskRepository::new(database.clone());
    let second = Task {
        id: TaskId::new(),
        list_id: first.list_id,
        name: TaskName::try_from("Outra tarefa".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    let outcome = repository
        .save(test_user_id(), &second)
        .await
        .expect("a outra tarefa deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);

    assert_eq!(
        repository
            .delete(test_user_id(), first.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteTaskOutcome::Deleted
    );

    assert_eq!(
        repository.delete(test_user_id(), first.id).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let remaining = repository
        .find_by_list(test_user_id(), first.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(remaining.len(), 1);
    assert_eq!(remaining[0].id, second.id);

    let lists = SqliteListRepository::new(database);
    assert!(
        lists
            .find_by_id(test_user_id(), first.list_id)
            .await
            .expect("a consulta da lista deveria funcionar")
            .is_some()
    );
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);
    assert_eq!(
        repository
            .delete(test_user_id(), TaskId::new())
            .await
            .expect("a exclusão de ID inexistente deveria retornar sem erro"),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn deleting_list_cascades_to_tasks() {
    let (database, task) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(test_user_id(), task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );
    let rows = sqlx::query("SELECT id FROM tasks")
        .fetch_all(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert!(rows.is_empty());
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>deletes_only_requested_task_and_keeps_list</code>, <code>missing_task_returns_not_found</code>, <code>deleting_list_cascades_to_tasks</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/queries.rs</code>}>
              <p>Monte linhas conhecidas para conferir quais voltam da consulta. Inclua casos sem resultado e dados que precisam ficar fora do filtro.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/queries.rs" checkpoint>{`use crate::{
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{
                task::Task,
                task_description::{TaskDescription, TaskDescriptionError},
                task_id::TaskId,
                task_name::TaskName,
            },
            infra::repositories::sqlite::{
                sqlite_task_repository::SqliteTaskRepository,
                tests::support::{saved_task, test_database},
            },
        },
    },
    shared::test_support::test_user_id,
};

async fn check_description_roundtrip(description: Option<&str>) {
    let (database, saved) = saved_task(description).await;
    let repository = SqliteTaskRepository::new(database);
    let tasks = repository
        .find_by_list(test_user_id(), saved.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");

    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].id, saved.id);
    assert_eq!(tasks[0].list_id, saved.list_id);
    assert_eq!(tasks[0].name, saved.name);
    assert_eq!(tasks[0].description, saved.description);
}

#[tokio::test]
async fn reads_description() {
    check_description_roundtrip(Some("Descrição\\ncom duas linhas")).await;
}

#[tokio::test]
async fn reads_absent_description() {
    check_description_roundtrip(None).await;
}

#[tokio::test]
async fn excludes_tasks_from_other_lists() {
    let (database, first) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome deveria ser válido"),
    };
    lists
        .save(test_user_id(), &other)
        .await
        .expect("a outra lista deveria ser salva");
    let tasks = SqliteTaskRepository::new(database);
    let outcome = tasks
        .save(
            test_user_id(),
            &Task {
                id: TaskId::new(),
                list_id: other.id,
                name: TaskName::try_from("Comprar pão".to_string())
                    .expect("o nome deveria ser válido"),
                description: None,
            },
        )
        .await
        .expect("a outra tarefa deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);

    let found = tasks
        .find_by_list(test_user_id(), first.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(found.len(), 1);
    assert_eq!(found[0].id, first.id);
}

#[tokio::test]
async fn existing_list_without_tasks_returns_empty() {
    let database = test_database().await;
    let lists = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).expect("o nome deveria ser válido"),
    };
    lists
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");
    let repository = SqliteTaskRepository::new(database.clone());
    let found = repository
        .find_by_list(test_user_id(), list.id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista vazia deveria existir");
    assert!(found.is_empty());
}

#[tokio::test]
async fn missing_list_returns_none() {
    let database = test_database().await;
    let id = ListId::new();
    let repository = SqliteTaskRepository::new(database.clone());
    assert!(
        repository
            .find_by_list(test_user_id(), id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn reads_all_tasks_in_name_order() {
    let (database, original) = saved_task(None).await;
    let repository = SqliteTaskRepository::new(database);
    for name in ["Zoologia", "Álgebra", "Anatomia"] {
        let outcome = repository
            .save(
                test_user_id(),
                &Task {
                    id: TaskId::new(),
                    list_id: original.list_id,
                    name: TaskName::try_from(name.to_string()).expect("o nome deveria ser válido"),
                    description: None,
                },
            )
            .await
            .expect("a tarefa deveria ser salva");
        assert_eq!(outcome, SaveTaskOutcome::Created);
    }

    let found = repository
        .find_by_list(test_user_id(), original.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    let names: Vec<_> = found.iter().map(|task| task.name.as_str()).collect();
    assert_eq!(names, ["Anatomia", "Estudar Rust", "Zoologia", "Álgebra"]);
}

#[tokio::test]
async fn deleted_list_returns_none_instead_of_empty_tasks() {
    let (database, original) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(test_user_id(), original.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );

    let repository = SqliteTaskRepository::new(database);
    assert!(
        repository
            .find_by_list(test_user_id(), original.list_id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn rejects_stored_description_above_domain_limit() {
    let (database, task) = saved_task(None).await;
    sqlx::query("UPDATE tasks SET description = ?1 WHERE id = ?2")
        .bind("a".repeat(TaskDescription::MAX_LENGTH + 1))
        .bind(task.id.to_string())
        .execute(&database)
        .await
        .expect("o registro inválido de teste deveria ser preparado");

    let error = SqliteTaskRepository::new(database.clone())
        .find_by_list(test_user_id(), task.list_id, Default::default())
        .await
        .expect_err("a descrição inválida deveria impedir a reconstrução da tarefa");
    assert!(matches!(&error, TaskRepositoryError::Persistence(_)));
    let source = std::error::Error::source(&error).expect("a causa deveria ser preservada");
    assert!(source.downcast_ref::<TaskDescriptionError>().is_some());
}
`}</Code>
              <p>Este arquivo verifica 8 cenários, entre eles <code>reads_description</code>, <code>reads_absent_description</code>, <code>excludes_tasks_from_other_lists</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["tests", "user_authorization", "foreign_key"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Os primeiros testes conferiram exclusão e consulta. Prepare agora cenários que tentam gravar e alterar tarefas, e compare os dados deixados no SQLite.</p>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/saves.rs</code>}>
              <p>Acione a escrita e confira os dados gravados. Os casos de erro devem provar que uma entrada recusada não substitui o que já existia.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/saves.rs" checkpoint>{`use crate::{
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            domain::list_id::ListId,
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::{
                sqlite_task_repository::SqliteTaskRepository,
                tests::support::{saved_task, test_database},
            },
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn saving_duplicate_task_remains_a_constraint_error() {
    let (database, task) = saved_task(Some("Descrição original")).await;
    let repository = SqliteTaskRepository::new(database);

    assert!(matches!(
        repository.save(test_user_id(), &task).await,
        Err(TaskRepositoryError::ConstraintViolation(_))
    ));

    let tasks = repository
        .find_by_list(test_user_id(), task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].description, task.description);
}

#[tokio::test]
async fn creating_task_after_list_deletion_returns_list_not_found() {
    let (database, task) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    let repository = SqliteTaskRepository::new(database.clone());

    assert_eq!(
        lists
            .delete(test_user_id(), task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );

    let result = repository
        .save(
            test_user_id(),
            &Task {
                id: TaskId::new(),
                list_id: task.list_id,
                name: TaskName::try_from("Nova tarefa".to_string()).unwrap(),
                description: None,
            },
        )
        .await
        .expect("a gravação condicional deveria funcionar");
    assert_eq!(result, SaveTaskOutcome::ListNotFound);
    let tasks = SqliteTaskRepository::new(database)
        .find_by_list(test_user_id(), task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar");
    assert!(tasks.is_none());
}

#[tokio::test]
async fn foreign_key_still_rejects_direct_insert_without_list() {
    let database = test_database().await;

    let result = sqlx::query("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
        .bind(TaskId::new().to_string())
        .bind(ListId::new().to_string())
        .bind("Estudar")
        .execute(&database)
        .await;

    assert!(result.as_ref().is_err_and(|error| matches!(
        crate::infra::database::sqlite::sql::classify(error),
        crate::infra::database::sqlite::sql::QueryFailure::Constraint
    )));
}

#[tokio::test]
async fn saves_task_with_description() {
    check_saved_description(Some("Ler sobre ownership\\nFazer exercícios")).await;
}

#[tokio::test]
async fn saves_task_without_description() {
    check_saved_description(None).await;
}

#[tokio::test]
async fn save_reports_missing_list_without_inserting_task() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database.clone());
    let task = Task {
        id: TaskId::new(),
        list_id: ListId::new(),
        name: TaskName::try_from("Estudar".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    assert_eq!(
        repository
            .save(test_user_id(), &task)
            .await
            .expect("a gravação condicional deveria funcionar"),
        SaveTaskOutcome::ListNotFound
    );
    assert!(
        repository
            .find_by_list(test_user_id(), task.list_id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
    let task_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(&database)
        .await
        .unwrap();
    assert_eq!(task_count, 0);
}

async fn check_saved_description(description: Option<&str>) {
    let (database, task) = saved_task(description).await;
    let rows = sqlx::query("SELECT name, list_id, description FROM tasks WHERE id = ?1")
        .bind(task.id.to_string())
        .fetch_all(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(
        sqlx::Row::get::<Option<&str>, _>(row, 0).expect("o nome deveria ser texto"),
        "Estudar Rust"
    );
    assert_eq!(
        sqlx::Row::get::<Option<&str>, _>(row, 1).expect("o ID deveria ser texto"),
        task.list_id.to_string()
    );
    let saved: Option<&str> = sqlx::Row::get(row, "description");
    assert_eq!(saved, description);
}
`}</Code>
              <p>Este arquivo verifica 6 cenários, entre eles <code>saving_duplicate_task_remains_a_constraint_error</code>, <code>creating_task_after_list_deletion_returns_list_not_found</code>, <code>foreign_key_still_rejects_direct_insert_without_list</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/updates.rs</code>}>
              <p>Compare os valores antes e depois da atualização. Assim fica visível que só a operação autorizada altera o campo esperado.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/updates.rs" checkpoint>{`use crate::{
    features::task::{
        app::interfaces::task_repository::{
            DescriptionChange, SaveTaskOutcome, TaskRepository, TaskRepositoryError,
        },
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::sqlite::{
            sqlite_task_repository::SqliteTaskRepository,
            tests::support::{saved_task, test_database},
        },
    },
    shared::test_support::test_user_id,
};

async fn check_update(change: DescriptionChange, expected_description: Option<&str>) {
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
    let updated = repository
        .update(test_user_id(), original.id, &name, &change)
        .await
        .expect("a atualização deveria funcionar")
        .expect("a tarefa deveria existir");

    assert_eq!(updated.id, original.id);
    assert_eq!(updated.list_id, original.list_id);
    assert_eq!(updated.name.as_str(), "Revisar Rust");
    assert_eq!(
        updated.description.as_ref().map(|value| value.as_str()),
        expected_description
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
    let description = TaskDescription::try_from("Nova descrição".to_owned()).unwrap();
    check_update(DescriptionChange::Set(description), Some("Nova descrição")).await;
}

#[tokio::test]
async fn removes_description() {
    check_update(DescriptionChange::Clear, None).await;
}

#[tokio::test]
async fn keeps_previous_description_when_requested() {
    check_update(DescriptionChange::Keep, Some("Descrição anterior")).await;
}

#[tokio::test]
async fn missing_task_returns_none() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);
    let name = TaskName::try_from("Nome".to_string()).unwrap();
    let updated = repository
        .update(
            test_user_id(),
            TaskId::new(),
            &name,
            &DescriptionChange::Keep,
        )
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
        "INSERT INTO tasks (id, list_id, name, description)
         VALUES (?1, 'id-invalido', 'Nome original', 'Descrição anterior')",
    )
    .bind(id.to_string())
    .execute(&database)
    .await
    .unwrap();

    let repository = SqliteTaskRepository::new(database.clone());
    let name = TaskName::try_from("Novo nome".to_owned()).unwrap();
    let result = repository
        .update(owner, id, &name, &DescriptionChange::Clear)
        .await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence(_))));

    let stored: (String, String) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(id.to_string())
            .fetch_one(&database)
            .await
            .unwrap();
    assert_eq!(stored.0, "Nome original");
    assert_eq!(stored.1, "Descrição anterior");
}
`}</Code>
              <p>A suíte verifica as três instruções de descrição na tarefa devolvida e numa nova consulta ao SQLite. O teste de rollback tenta trocar o nome e apagar a descrição de uma tarefa que não pode ser reconstruída. A consulta final confirma que os dois valores originais ficaram no banco.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/repositories/sqlite/tests/query_plans.rs</code>}>
              <p>Os resultados corretos também podem vir de um plano mais caro. Confira qual índice o SQLite escolhe para a consulta e se há ordenação extra.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/query_plans.rs" checkpoint>{`use crate::{
    features::task::infra::repositories::sqlite::{
        find_tasks_by_list::SQL, tests::support::test_database,
    },
    shared::test_support::TEST_USER_ID,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é a constante do repositório. Os valores continuam em bind.
    let query = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows = sqlx::query(query)
        .bind("list-id")
        .bind(51)
        .bind(100)
        .bind(TEST_USER_ID)
        .fetch_all(&database)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| sqlx::Row::get::<&str, _>(row, "detail"))
        .collect();
    let plan = details.join("\\n");
    assert!(plan.contains("tasks_list_name_id_idx"), "{plan}");
}
`}</Code>
              <p>EXPLAIN QUERY PLAN mostra se a etapa interna encontra as tarefas com o índice esperado em vez de percorrer toda a tabela. Este teste cobre a estratégia da consulta. Os testes de queries verificam separadamente quais dados ela retorna.</p>
            </Subchapter>
            <CodeExample language="text" title="Índice da listagem de tarefas">{`Lista selecionada por list_id → ordem por name e id → índice tasks_list_name_id_idx
`}</CodeExample>
            <p>O teste lê o plano escolhido para conferir se o índice atende ao caminho da consulta. Os testes de resultado verificam separadamente a propriedade e a ordem dos registros.</p>
            <Glossary terms={["memory_db", "tests", "sql_index", "sql_transaction"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 146 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/features/task/
└── mod.rs
src/features/task/infra/
└── mod.rs
src/features/task/infra/repositories/
└── mod.rs
src/features/task/infra/repositories/sqlite/
├── delete_task.rs
├── error.rs
├── find_tasks_by_list.rs
├── mod.rs
├── save_task.rs
├── sqlite_task_repository.rs
├── task_row.rs
└── update_task.rs
src/features/task/infra/repositories/sqlite/tests/
├── deletes.rs
├── mod.rs
├── queries.rs
├── query_plans.rs
├── saves.rs
├── support.rs
└── updates.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
