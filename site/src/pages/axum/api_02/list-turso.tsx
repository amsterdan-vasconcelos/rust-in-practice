import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Abrir o banco somente na borda",
  "Mapear textos para tipos do domínio",
  "Verificar gravação, consulta, isolamento e índices"
]

const chapters = {
  chapter1: { id: "adicione-toasty-e-turso-local", title: "1. Adicione Toasty e Turso local" },
  chapter2: { id: "declare-a-infraestrutura-do-banco-e-do-repositorio", title: "2. Declare os módulos globais do banco" },
  chapter3: { id: "crie-o-esquema-abra-a-conexao-e-classifique-os-erros", title: "3. Crie o esquema, abra a conexão e classifique os erros" },
  repositoryModules: { id: "declare-os-modulos-do-repositorio-de-listas", title: "4. Declare os módulos e prepare os erros do repositório" },
  chapter4: { id: "converta-as-linhas-e-implemente-a-criacao-e-as-consultas", title: "5. Converta as linhas e implemente a criação e as consultas" },
  chapter5: { id: "implemente-atualizacao-exclusao-e-conecte-o-contrato", title: "6. Implemente atualização, exclusão e conecte o contrato" },
  chapter6: { id: "teste-a-persistencia-com-turso-em-memoria", title: "7. Teste a persistência com Turso em memória" },
  chapter7: { id: "confira-esta-versao", title: "8. Confira esta versão" },
  chapter8: { id: "confira-os-arquivos-da-aula", title: "9. Confira os arquivos da aula" },
  chapter9: { id: "confira-sua-compreensao", title: "10. Confira sua compreensão" },
}

export default function ListTursoLesson() {
  const { lesson, total, pagination } = getLessonPage("03-list-turso")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout breadcrumbs={breadcrumbs} navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>Agora o projeto precisa de um banco real. Toasty abre a conexão e executa SQL. A crate Turso permite reconhecer os erros retornados pelo driver. Deixe os recursos opcionais padrão desligados, pois as consultas da aula usam apenas o banco local.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
thiserror = "2"
uuid = { version = "1", features = ["v4"] }

toasty = { git = "https://github.com/tokio-rs/toasty.git", rev = "674e77a4547a353aee67f8635dd2f3f496d267c5", default-features = false, features = ["turso"] }
turso = { version = "0.8.3", default-features = false }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
`}</Code>
              <p>A feature <code>turso</code> do Toasty habilita o driver local. <code>default-features = false</code> desliga as features padrão das duas crates. As features de <code>uuid</code> e <code>tokio</code> foram configuradas nas aulas de domínio e aplicação.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "toasty"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>A conexão e as migrações serão usadas pelas duas features. Comece pela estrutura de <code>src/infra/database/turso</code>.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/infra/database/turso/migrations
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/infra/database/turso/migrations</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>infra</code> no <code>main.rs</code> e siga até os módulos <code>connection</code> e <code>error</code>.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod features;
mod infra;
mod shared;

fn main() {}
`}</Code>
              <p>O novo <code>mod infra;</code> liga o código que abre o banco aos módulos da raiz. O ponto de entrada continua vazio até a aula de HTTP.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/mod.rs</code>}>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod database;
`}</Code>
              <p>O módulo <code>database</code> abriga a infraestrutura de banco compartilhada pelas features.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/mod.rs" checkpoint>{`pub mod turso;
`}</Code>
              <p>A declaração <code>turso</code> identifica a implementação de banco escolhida para este projeto.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/turso/mod.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/mod.rs" checkpoint>{`pub mod connection;
pub mod error;
`}</Code>
              <p><code>connection</code> expõe a abertura do banco. <code>error</code> expõe a função que classifica erros do driver para os repositórios.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Com os módulos globais declarados, crie a tabela de listas no script <code>0001</code> e o índice no <code>0002</code>. Depois implemente a conexão que aplica as migrações e a função que identifica violações de restrição.</p>
            <Subchapter title={<code>src/infra/database/turso/migrations/0001_create_lists.sql</code>}>
              <Code language="sql" path="src/infra/database/turso/migrations/0001_create_lists.sql" checkpoint>{`CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
);
`}</Code>
              <p>A tabela de listas guarda o UUID como texto e exige que o nome esteja presente.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/turso/migrations/0002_index_lists.sql</code>}>
              <Code language="sql" path="src/infra/database/turso/migrations/0002_index_lists.sql" checkpoint>{`CREATE INDEX IF NOT EXISTS lists_name_id_idx ON lists(name, id);
`}</Code>
              <p>O índice acompanha os campos usados para filtrar ou ordenar a página.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/turso/connection.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/connection.rs" checkpoint>{`use toasty::{Connection, Db, Error, sql};

pub async fn open_database(path: &str) -> Result<Db, Error> {
    let database = Db::builder()
        .models(toasty::models!(crate::*))
        .connect(&format!("turso:{path}"))
        .await?;
    let mut connection = connect(&database).await?;

    for statement in [
        include_str!("migrations/0001_create_lists.sql"),
        include_str!("migrations/0002_index_lists.sql"),
    ] {
        sql::statement(statement).exec(&mut connection).await?;
    }

    Ok(database)
}

pub async fn connect(database: &Db) -> Result<Connection, Error> {
    let mut connection = database.connection().await?;
    sql::statement("PRAGMA foreign_keys = ON")
        .exec(&mut connection)
        .await?;
    Ok(connection)
}
`}</Code>
              <p><code>open_database</code> prepara o banco na inicialização e devolve um <code>Db</code> para os serviços compartilharem. <code>connect</code> pega uma <code>Connection</code> específica desse banco e a configura para executar SQL. O <code>Db</code> dá acesso ao conjunto de conexões, e a <code>Connection</code> é a que usamos para enviar os comandos.</p>
              <ol>
                <li><strong>Configure o Toasty.</strong> <code>Db::builder()</code> começa a configuração. <code>models!(crate::*)</code> reúne os modelos do Toasty registrados no projeto, como <code>ListRow</code>, que será implementado mais adiante nesta aula. A chamada <code>.connect(&amp;format!("turso:&#123;path&#125;"))</code> escolhe o driver Turso pelo prefixo <code>turso:</code>. Com <code>todo.db</code>, o banco usa um arquivo. Com <code>:memory:</code>, os testes usam um banco em memória.</li>
                <li><strong>Ative as chaves estrangeiras.</strong> O helper <code>connect(&amp;database)</code> obtém uma conexão do pool e executa <code>PRAGMA foreign_keys = ON</code>. Esse ajuste vale para a conexão que recebeu o comando. Por isso, repetimos o ajuste sempre que o helper pega uma conexão. A regra será usada quando uma tarefa referenciar uma lista e quando a exclusão da lista remover suas tarefas em cascata.</li>
                <li><strong>Execute os scripts em ordem.</strong> <code>include_str!</code> lê o arquivo na compilação, usando um caminho relativo a <code>connection.rs</code>, e incorpora o conteúdo como texto. O <code>for</code> envia cada comando SQL pela mesma conexão com <code>sql::statement(...).exec(&amp;mut connection)</code>. A tabela vem antes do índice porque o índice depende dela. Ao reabrir o banco, <code>IF NOT EXISTS</code> preserva a tabela e o índice existentes. A sequência vem da lista escrita na função. <a href="https://doc.rust-lang.org/std/macro.include_str.html">Documentação de include_str!</a></li>
                <li><strong>Propague as falhas.</strong> Em cada <code>.await?</code>, <code>await</code> espera a operação terminar e <code>?</code> devolve o erro imediatamente se ela falhar. A função só chega a <code>Ok(database)</code> depois de executar os dois scripts.</li>
              </ol>
            </Subchapter>
            <Subchapter title={<code>src/infra/database/turso/error.rs</code>}>
              <Code language="rust" path="src/infra/database/turso/error.rs" checkpoint>{`use std::error::Error as _;

use toasty::Error;

pub fn is_constraint(error: &Error) -> bool {
    std::iter::successors(error.source(), |&source| source.source()).any(|source| {
        matches!(
            source.downcast_ref::<turso::Error>(),
            Some(turso::Error::Constraint(_))
        )
    })
}
`}</Code>
              <p>Imagine que um <code>INSERT</code> tente usar um ID que já existe em <code>lists</code>. O Turso rejeita a operação porque <code>id</code> é a chave primária. O repositório recebe um <code>toasty::Error</code>, que pode guardar o erro do Turso em sua cadeia de causas. <code>is_constraint</code> percorre essa cadeia para saber se houve uma violação de restrição.</p>
              <ol>
                <li><strong>Leia a primeira causa.</strong> <code>use std::error::Error as _;</code> traz a trait para o escopo e permite chamar <code>source()</code>. O nome <code>Error</code> na assinatura vem de <code>use toasty::Error;</code>. <code>source()</code> devolve <code>Some</code> com a causa, quando ela existe, ou <code>None</code>. <a href="https://doc.rust-lang.org/std/error/trait.Error.html#method.source">Documentação de Error::source</a></li>
                <li><strong>Siga de causa em causa.</strong> <code>successors</code> começa pelo resultado de <code>error.source()</code> e chama a função <code>|&amp;source| source.source()</code> para obter a próxima causa. O iterador entrega referências para os erros, e a função recebe uma referência ao item. O padrão <code>&amp;source</code> tira essa camada extra. Quando a próxima causa é <code>None</code>, a busca termina. <a href="https://doc.rust-lang.org/std/iter/fn.successors.html">Documentação de successors</a></li>
                <li><strong>Confira o tipo e a variante.</strong> <code>downcast_ref::&lt;turso::Error&gt;()</code> verifica se a causa tem o tipo concreto <code>turso::Error</code> e, se tiver, devolve uma referência a ela. <code>matches!</code> verifica se essa referência aponta para a variante <code>Constraint</code>. O <code>_</code> ignora o conteúdo da variante, pois aqui só importa sua categoria.</li>
              </ol>
              <p><code>any</code> retorna <code>true</code> no primeiro acerto e <code>false</code> se percorrer toda a cadeia sem encontrar essa variante. Mais adiante, o repositório usa esse resultado para devolver <code>ListRepositoryError::ConstraintViolation</code>. Assim, ele identifica uma chave primária duplicada pelo tipo do erro, sem depender do texto da mensagem.</p>
            </Subchapter>
            <Glossary terms={["result", "sql_schema", "sql_index", "include_str", "toasty", "foreign_key", "error_source", "question_mark", "async"]} />
          </Chapter>
          <Chapter {...chapters.repositoryModules}>
            <p>Com a infraestrutura global do banco pronta, passe para a feature de listas. O diretório <code>repositories/turso</code> reúne os arquivos que implementam o contrato usando esse banco.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/list/infra/repositories/turso
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/list/infra/repositories/turso</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>infra</code> na feature e siga até os módulos do repositório.</p>
            <Subchapter title={<code>src/features/list/mod.rs</code>}>
              <Code language="rust" path="src/features/list/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
pub mod infra;
`}</Code>
              <p>Além de <code>app</code> e <code>domain</code>, a feature passa a expor sua infraestrutura, onde o repositório concreto será implementado.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/mod.rs" checkpoint>{`pub mod repositories;
`}</Code>
              <p>A infraestrutura da lista começa com <code>repositories</code>. Os serviços e o HTTP serão registrados quando chegarmos a essas etapas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/mod.rs" checkpoint>{`pub mod turso;
`}</Code>
              <p>O módulo <code>turso</code> reúne a implementação de persistência escolhida para listas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/mod.rs" checkpoint>{`mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
mod update_list;

pub mod turso_list_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Os arquivos de SQL, conversão de linhas e erros ficam privados. O módulo público <code>turso_list_repository</code> expõe o adaptador, e <code>tests</code> só é declarado nas compilações de teste.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/error.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/error.rs" checkpoint>{`use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::database::turso::error::is_constraint,
};

impl From<toasty::Error> for ListRepositoryError {
    fn from(error: toasty::Error) -> Self {
        if error.is_serialization_failure() {
            Self::Busy
        } else if is_constraint(&error) {
            Self::ConstraintViolation
        } else {
            Self::Persistence
        }
    }
}
`}</Code>
              <p>Nas operações do repositório, <code>.exec(...).await</code> pode devolver um <code>toasty::Error</code>. Como as funções retornam <code>ListRepositoryError</code>, o operador <code>?</code> usa essa implementação de <code>From</code> para converter a falha antes de propagá-la. Deixe esse módulo pronto antes de escrever <code>save_list</code>, <code>find_list</code> e <code>find_lists</code>.</p>
            </Subchapter>
            <Glossary terms={["modules", "trait", "error_source", "from_into", "enum_match"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com a conversão de erros pronta, implemente <code>ListRow</code>, que converte os dados entre o banco e o domínio. Em seguida, use esse modelo na criação e nas consultas.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/list_row.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/list_row.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[derive(Debug, toasty::Model)]
#[table = "lists"]
pub struct ListRow {
    #[key]
    id: String,
    name: String,
}

impl ListRow {
    pub fn into_list(self) -> Result<List, ListRepositoryError> {
        let id: ListId = self
            .id
            .parse()
            .map_err(|_| ListRepositoryError::Persistence)?;
        let name = ListName::try_from(self.name).map_err(|_| ListRepositoryError::Persistence)?;
        Ok(List { id, name })
    }
}
`}</Code>
              <p>Os campos vêm do banco como texto. A conversão chama os construtores do domínio e pode falhar mesmo quando a consulta SQL foi bem-sucedida.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/save_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/save_list.rs" checkpoint>{`use toasty::Db;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError, domain::list::List,
    infra::repositories::turso::list_row::ListRow,
};

pub async fn save_list(database: &Db, list: &List) -> Result<(), ListRepositoryError> {
    ListRow::create()
        .id(list.id.to_string())
        .name(list.name.as_str())
        .exec(&mut database.clone())
        .await?;
    Ok(())
}
`}</Code>
              <p>O INSERT recebe os valores por parâmetros. Assim, o nome entra como dado em vez de fazer parte do texto SQL.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/find_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/find_list.rs" checkpoint>{`use toasty::Db;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId},
    infra::repositories::turso::list_row::ListRow,
};

pub async fn find_list(database: &Db, id: ListId) -> Result<Option<List>, ListRepositoryError> {
    let row = ListRow::all()
        .filter(ListRow::fields().id().eq(id.to_string()))
        .first()
        .exec(&mut database.clone())
        .await?;
    row.map(ListRow::into_list).transpose()
}
`}</Code>
              <p><code>filter</code> limita a busca ao ID informado, e <code>first</code> devolve uma linha opcional. <code>map</code> tenta converter a linha quando ela existe. <code>transpose()</code> troca <code>Option&lt;Result&lt;...&gt;&gt;</code> por <code>Result&lt;Option&lt;...&gt;, ...&gt;</code>, mantendo a lista ausente em <code>Ok(None)</code> e uma falha de conversão em <code>Err</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/find_lists.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/find_lists.rs" checkpoint>{`use toasty::{Db, schema::Load, sql};

use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list::List,
        infra::repositories::turso::list_row::ListRow,
    },
    shared::pagination::Pagination,
};

pub const SQL: &str = "SELECT id, name FROM lists ORDER BY name, id LIMIT ?1 OFFSET ?2";

pub async fn find_lists(
    database: &Db,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sql::query(SQL)
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .exec(&mut database.clone())
        .await?;
    rows.into_iter()
        .map(|row| ListRow::load(row)?.into_list())
        .collect()
}
`}</Code>
              <p>A consulta solicita até limit + 1 linhas. Ordenar por nome e depois por ID desempata listas com nomes iguais.</p>
            </Subchapter>
            <Glossary terms={["toasty", "fallible_conversion", "from_into", "map_err", "option", "sql_order", "pagination", "async", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com a criação e as consultas prontas, implemente a atualização e a exclusão usando a mesma conversão de erros. Por último, conecte essas operações à implementação de <code>ListRepository</code>.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/update_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/update_list.rs" checkpoint>{`use crate::features::list::{
    app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
    domain::{list_id::ListId, list_name::ListName},
};

use toasty::{Db, sql};

pub async fn update_list(
    database: &Db,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let id = id.to_string();
    let affected = sql::statement("UPDATE lists SET name = ?1 WHERE id = ?2")
        .bind(name.as_str())
        .bind(id.as_str())
        .exec(&mut database.clone())
        .await?;

    Ok(if affected > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
`}</Code>
              <p>Os parâmetros ligam o novo nome a <code>?1</code> e o ID a <code>?2</code>. Uma linha afetada significa <code>Updated</code>. Se o <code>WHERE</code> não encontrar o ID, o resultado é <code>NotFound</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/delete_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/delete_list.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
        domain::list_id::ListId,
    },
    infra::database::turso::connection::connect,
};

use toasty::{Db, sql};

pub async fn delete_list(
    database: &Db,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let mut connection = connect(database).await?;
    let id = id.to_string();
    let affected = sql::statement("DELETE FROM lists WHERE id = ?1")
        .bind(id.as_str())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
`}</Code>
              <p><code>delete_list</code> usa <code>connect(database)</code> para ativar <code>PRAGMA foreign_keys = ON</code> na mesma conexão que executa o <code>DELETE</code>. Quando acrescentarmos a tabela de tarefas, a coluna <code>tasks.list_id</code> vai referenciar <code>lists.id</code> com <code>ON DELETE CASCADE</code>. Ao excluir uma lista, o Turso também excluirá as tarefas vinculadas a ela. Como o ajuste de chaves estrangeiras vale por conexão, o helper garante que a cascata seja aplicada no comando de exclusão.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/turso_list_repository.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/turso_list_repository.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::turso::{
            delete_list::delete_list, find_list::find_list, find_lists::find_lists,
            save_list::save_list, update_list::update_list,
        },
    },
    shared::pagination::Pagination,
};

use toasty::Db;

#[derive(Clone)]
pub struct TursoListRepository {
    database: Db,
}

impl TursoListRepository {
    pub fn new(database: Db) -> Self {
        Self { database }
    }
}

impl ListRepository for TursoListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError> {
        save_list(&self.database, list).await
    }

    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        find_lists(&self.database, pagination).await
    }

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        find_list(&self.database, id).await
    }

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        update_list(&self.database, id, name).await
    }

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        delete_list(&self.database, id).await
    }
}
`}</Code>
              <p>O adaptador guarda um <code>Db</code> e implementa <code>ListRepository</code>. Cada método repassa o banco e os argumentos à operação correspondente, de modo que os casos de uso dependam do contrato.</p>
            </Subchapter>
            <Glossary terms={["toasty", "sql_parameters", "foreign_key", "enum_match", "clone", "trait", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Com o adaptador completo, verifique a gravação, as consultas, as alterações e o uso do índice com um banco em memória.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/list/infra/repositories/turso/tests
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/list/infra/repositories/turso/tests</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare os módulos de teste e prepare o banco usado pelos cenários.</p>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/tests/mod.rs" checkpoint>{`mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>O módulo registra o apoio e os testes de gravação, consulta, plano de execução, atualização e exclusão.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/tests/support.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/tests/support.rs" checkpoint>{`use crate::infra::database::turso::connection::open_database;
use toasty::Db;

pub async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/tests/saves.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/tests/saves.rs" checkpoint>{`use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
};
#[tokio::test]
async fn saves_a_list_in_turso() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");

    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let rows = sql::query("SELECT id, name FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta SQL deveria funcionar");

    let row = rows
        .first()
        .expect("a lista salva deveria existir")
        .as_record_unwrap();
    let saved_id = row[0]
        .as_str()
        .expect("a coluna de ID deveria conter texto");
    let saved_name = row[1]
        .as_str()
        .expect("a coluna de nome deveria conter texto");

    assert_eq!(saved_id, list.id.to_string());
    assert_eq!(saved_name, "Compras");
    assert_eq!(rows.len(), 1);
}

#[tokio::test]
async fn rejects_a_duplicate_list_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };

    repository
        .save(&list)
        .await
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(&list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation)
    ));
}
`}</Code>
              <p>O primeiro teste consulta diretamente a linha salva para conferir os valores no banco. O segundo repete um ID e verifica se o erro do banco vira <code>ConstraintViolation</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/tests/queries.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/tests/queries.rs" checkpoint>{`use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
};
#[tokio::test]
async fn finds_saved_lists() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);

    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let lists = repository
        .find_all(Default::default())
        .await
        .expect("a listagem deveria funcionar");
    assert_eq!(lists.len(), 1);
    assert_eq!(lists[0].id, list.id);
    assert_eq!(lists[0].name, list.name);
}

#[tokio::test]
async fn rejects_invalid_data_from_database() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    sql::statement("INSERT INTO lists (id, name) VALUES (?1, ?2)")
        .bind("invalid-uuid")
        .bind("Compras")
        .exec(&mut connection)
        .await
        .expect("o registro inválido deveria ser inserido para o teste");
    let repository = TursoListRepository::new(database);

    let error = repository
        .find_all(Default::default())
        .await
        .expect_err("o UUID inválido armazenado deveria impedir a reconstrução da lista");
    assert!(matches!(&error, ListRepositoryError::Persistence));
}

#[tokio::test]
async fn finds_list_by_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let found = repository
        .find_by_id(list.id)
        .await
        .expect("a busca por ID deveria funcionar")
        .expect("a lista salva deveria existir");
    assert_eq!(found.id, list.id);
    assert_eq!(found.name, list.name);
}

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    assert!(
        repository
            .find_all(Default::default())
            .await
            .expect("a listagem vazia deveria funcionar")
            .is_empty()
    );
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    assert!(
        repository
            .find_by_id(ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}
`}</Code>
              <p>Os testes conferem buscas por ID, listagem vazia e lista ausente. Também inserem dados inválidos diretamente no banco para verificar se o repositório rejeita uma linha que não consegue reconstruir como <code>List</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/tests/query_plans.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/tests/query_plans.rs" checkpoint>{`use toasty::sql;

use crate::features::list::infra::repositories::turso::{
    find_lists::SQL, tests::support::test_database,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let rows = sql::query(format!("EXPLAIN QUERY PLAN {SQL}"))
        .bind(51)
        .bind(100)
        .exec(&mut connection)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| {
            row.as_record_unwrap()[3]
                .as_str()
                .expect("o detalhe deveria ser texto")
        })
        .collect();
    let plan = details.join("\\n");
    assert!(plan.contains("lists_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
`}</Code>
              <p>Um <strong>plano de consulta</strong> descreve como o banco pretende executar um comando SQL. O teste usa <code>EXPLAIN QUERY PLAN</code> com o mesmo <code>SELECT</code> de <code>find_lists</code>. As linhas retornadas descrevem o plano. O teste lê a quarta coluna de cada linha, que contém o detalhe da etapa, e junta esses textos em <code>plan</code>. <a href="https://sqlite.org/eqp.html">Documentação de EXPLAIN QUERY PLAN</a></p>
              <p>A consulta pede <code>ORDER BY name, id</code>. Como o índice <code>lists_name_id_idx</code> já organiza as entradas por nome e usa o ID para desempatar, o Turso pode percorrê-lo nessa ordem e evitar uma etapa extra de ordenação.</p>
              <ol>
                <li><code>assert!(plan.contains("lists_name_id_idx"), "&#123;plan&#125;")</code> verifica se o Turso escolheu o índice esperado.</li>
                <li><code>assert!(!plan.contains("ORDER BY"), "&#123;plan&#125;")</code> verifica se o plano ficou sem uma etapa separada de ordenação. O <code>ORDER BY name, id</code> continua no <code>SELECT</code>, onde define a ordem dos resultados.</li>
              </ol>
              <p>Se uma dessas condições falhar, o teste mostra o texto do plano. Assim, ele pode detectar que a listagem deixou de usar o índice mesmo quando os testes que conferem a ordem dos dados continuam passando.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/tests/updates.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/tests/updates.rs" checkpoint>{`use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
};
#[tokio::test]
async fn updates_list_name() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(&other).await.unwrap();

    let name = ListName::try_from("Escola".to_string()).expect("o novo nome deveria ser válido");
    assert_eq!(
        repository
            .update_name(list.id, &name)
            .await
            .expect("a atualização deveria funcionar"),
        UpdateListOutcome::Updated
    );
    let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
        .bind(list.id.to_string())
        .exec(&mut connection)
        .await
        .expect("a consulta do nome atualizado deveria funcionar");
    let row = rows
        .first()
        .expect("a lista atualizada deveria existir")
        .as_record_unwrap();
    let name = row[0]
        .as_str()
        .expect("a coluna de nome deveria conter texto");
    assert_eq!(name, "Escola");
    let all = repository.find_all(Default::default()).await.unwrap();
    assert_eq!(all.len(), 2);
    let preserved = all.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
}

#[tokio::test]
async fn update_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    let name =
        ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
    assert_eq!(
        repository
            .update_name(ListId::new(), &name)
            .await
            .expect("a atualização por ID inexistente deveria retornar sem erro"),
        UpdateListOutcome::NotFound
    );
}
`}</Code>
              <p>O teste consulta a linha após a atualização para confirmar o novo nome. Com um ID ausente, espera <code>NotFound</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/repositories/turso/tests/deletes.rs</code>}>
              <Code language="rust" path="src/features/list/infra/repositories/turso/tests/deletes.rs" checkpoint>{`use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
};
#[tokio::test]
async fn deletes_existing_list() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(&other).await.unwrap();

    assert_eq!(
        repository
            .delete(list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );

    let rows = sql::query("SELECT id FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta após exclusão deveria funcionar");
    assert_eq!(rows.len(), 1);
    let remaining_id = rows[0].as_record_unwrap()[0].as_str().unwrap();
    assert_eq!(remaining_id, other.id.to_string());
    assert_eq!(
        repository.delete(list.id).await.unwrap(),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn delete_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    assert_eq!(
        repository
            .delete(ListId::new())
            .await
            .expect("a exclusão por ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}
`}</Code>
              <p>Os testes verificam se a lista escolhida some e se o repositório devolve <code>NotFound</code> ao tentar excluir um ID que não existe.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "sql_index", "sql_order", "pagination", "foreign_key", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter7}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 37 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter8}>
            <p>A árvore destaca os arquivos criados ou substituídos nesta aula. Mantenha os demais arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
├── Cargo.toml
└── src/
    ├── features/
    │   └── list/
    │       ├── infra/
    │       │   ├── mod.rs
    │       │   └── repositories/
    │       │       ├── mod.rs
    │       │       └── turso/
    │       │           ├── delete_list.rs
    │       │           ├── error.rs
    │       │           ├── find_list.rs
    │       │           ├── find_lists.rs
    │       │           ├── list_row.rs
    │       │           ├── mod.rs
    │       │           ├── save_list.rs
    │       │           ├── tests/
    │       │           │   ├── deletes.rs
    │       │           │   ├── mod.rs
    │       │           │   ├── queries.rs
    │       │           │   ├── query_plans.rs
    │       │           │   ├── saves.rs
    │       │           │   ├── support.rs
    │       │           │   └── updates.rs
    │       │           ├── turso_list_repository.rs
    │       │           └── update_list.rs
    │       └── mod.rs
    ├── infra/
    │   ├── database/
    │   │   ├── mod.rs
    │   │   └── turso/
    │   │       ├── connection.rs
    │   │       ├── error.rs
    │   │       ├── migrations/
    │   │       │   ├── 0001_create_lists.sql
    │   │       │   └── 0002_index_lists.sql
    │   │       └── mod.rs
    │   └── mod.rs
    └── main.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter9}>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
