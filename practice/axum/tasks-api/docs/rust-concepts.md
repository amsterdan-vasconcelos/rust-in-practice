# Conceitos de Rust encontrados na API 01

[Índice](README.md) · [Aulas em ordem](README.md#caminho-de-aula)

Este guia responde dúvidas da construção. Ele é consulta, não uma lista de conceitos para explicar todos antes de escrever a primeira tarefa.

## String, &str, trim e to_owned

String possui o texto. &str é uma referência a um trecho de texto. Em validate_name:

```rust
let value = value.trim();
```

O novo binding chamado value é um &str sobre o trecho sem espaços das extremidades. A String recebida continua existindo até o fim da função. `trim()` não modifica a String original nem devolve uma nova String.

```rust
Ok(value.to_owned())
```

Cria uma String com o trecho validado, permitindo devolvê-lo independentemente da String recebida. O código também poderia usar uma construção equivalente com to_string. Nesta base preservamos a forma que foi escolhida durante a aula.

Na descrição não fazemos trim: não é um esquecimento da validação. Preservar formatação é a regra de negócio.

## Option

`Option<String>` pode ser Some(texto) ou None. Ausência é diferente de Some(""). Requests JSON convertem description ausente ou null para None. A response sempre inclui a chave, usando null para ausência.

`match` torna os dois casos explícitos. `option.map(f)` aplica f somente ao Some e preserva None. Por exemplo:

```rust
let description = description.map(|text| text.to_string());
```

Se description for Option<&str>, o resultado é Option<String>. `as_deref()` faz outra operação: permite consultar Option<String> como Option<&str>, sem consumir a String guardada.

## Result, ?, map e map_err

Result<T, E> é Ok(valor) ou Err(erro). Os casos desta API usam E = String. Não é obrigatório que o tipo E implemente std::error::Error.

- `map` transforma somente Ok; Err passa adiante.
- `map_err` transforma somente Err; Ok passa adiante.
- `?` extrai o Ok; diante de Err, devolve a falha da função atual, usando a conversão exigida quando disponível.

```rust
let name = validate_name(request.name)
    .map_err(|message| (StatusCode::BAD_REQUEST, message))?;
```

Aqui transformamos Err(String) em Err((StatusCode, String)) antes de usar ?. No banco, `map_err(|_| "mensagem".to_string())` ignora o erro concreto e devolve mensagem fixa.

`ok_or` pertence a Option: transforma Some(valor) em Ok(valor) e None no Err informado. Ele permite ao handler traduzir a ausência da atualização para 404.

## Trait e generic R

TaskRepository descreve operações. Implementar a trait significa fornecer esses métodos para um tipo. CreateTask<R> guarda um R e a restrição R: TaskRepository garante que podemos chamar save.

O caso de uso não decide se R usa memória ou Turso. TaskServices preenche essa escolha com TursoTaskRepository. As funções async da trait usam suporte nativo de Rust, sem async-trait. O contrato atual não promete explicitamente que todo Future retornado será Send; o uso com o tipo concreto funciona nesta API. Expor a trait como biblioteca ou usá-la em abstrações de spawn pode exigir revisar essa garantia.

## Posse, empréstimos e Clone

`TaskServices::new` não pode mover o mesmo valor de repositório duas vezes. Cada construtor de caso de uso recebe seu repositório por valor e o guarda. Derivar Clone no adaptador permite entregar valores clonados que compartilham Database.

`&Task` em save/update permite consultar a entidade sem consumi-la. `&str` em delete permite consultar o ID. No fake, Task::clone copia os campos para manter os registros no vetor de teste.

`Database::clone` não copia dados do banco. `Arc::clone` compartilha a mesma instância de serviços. `Task::clone` clona os dados da entidade. Mesmo nome de trait não significa mesmo custo ou efeito para todo tipo.

## Mutex nos testes

O fake guarda `Mutex<Vec<Task>>` para alterar os registros mesmo recebendo &self. lock devolve um guard; modificar o vetor acontece através dele. Quando o guard sai de escopo, a trava é liberada. O fake não faz await enquanto mantém a trava.

Os unwrap dos testes fazem o teste falhar se a preparação ou leitura que esperamos funcionar falhar. Isso não constitui uma política de recuperação para produção. As operações reais usam Result e map_err.

## From e Into

```rust
impl From<Task> for TaskResponse {
    fn from(task: Task) -> Self {
        Self {
            id: task.id,
            name: task.name,
            description: task.description,
        }
    }
}
```

Implementar From disponibiliza Into correspondente. `TaskResponse::from(task)` e `task.into()` fazem a mesma conversão. O tipo de retorno do handler informa o destino quando usamos into. A conversão consome Task e move seus campos; não exige clone.

## mod, use e caminhos

`mod calculadora;` declara um módulo. Rust pode encontrar seu conteúdo em calculadora.rs ou calculadora/mod.rs. `use calculadora::somar;` traz o nome para um escopo; não substitui a declaração do módulo.

Uma pasta com soma.rs não cria calculadora automaticamente. O módulo calculadora precisa ser declarado e declarar seu submódulo soma. No projeto, a árvore começa em main.rs; módulos declarados ali são filhos da raiz da crate.

`crate::` começa na raiz; `super::` aponta para o módulo pai. `use ... as task_routes` cria um alias local para evitar importar dois módulos chamados routes no mesmo escopo. Nomes de funções iguais em módulos diferentes não conflitam por si.

Os imports internos são agrupados em um único `use crate::{...};` por escopo quando possível. Imports da biblioteca padrão e de dependências ficam separados por origem. `use super::*` pode permanecer nos testes para acessar os itens do módulo pai.

## Visibilidade

`mod item` é acessível no módulo que contém a declaração e nos descendentes desse módulo. `pub(crate)` permite uso na crate, respeitando os ancestrais acessíveis. `pub` permite maior exposição, mas um caminho externo exige acesso aos módulos intermediários.

Um módulo privado declarado na raiz é acessível à raiz e a todos os seus descendentes: a própria crate. Um módulo privado declarado dentro de uma feature não fica automaticamente acessível a quem está fora daquela feature.

Módulo público não torna automaticamente cada campo e função público. `pub mod services` e o tipo pub deixam a montagem disponível para app/main. Nesta versão escolhemos pub para simplificar a aula, em vez de pub(crate). A visibilidade de Rust não é autenticação HTTP.

## Reexportação e mod.rs

```rust
mod router;
pub use router::router;
```

`app/mod.rs` declara o módulo `router`. O código de composição fica em `router.rs`, e a chamada usa `app::router::router(...)`.

`#[cfg(test)] mod tests;` inclui os testes somente na compilação de testes. tests/mod.rs declara os filhos create_task, list_tasks, update_task, delete_task e support.

## State, Json, Path e async

State obtém o estado do router; Json desserializa o corpo e precisa ficar após os extractors que não consomem o body; Path lê o parâmetro da URL. São recursos nativos do Axum, não wrappers nossos.

Async permite aguardar a operação; não significa, sozinho, que ela roda em outra thread. O runtime Tokio dirige a execução. Send, quando exigido, expressa que a posse de um valor pode atravessar threads com segurança. Não há necessidade de explicar todos os detalhes de concorrência para chamar o primeiro caso de uso: retome isso quando aparecer uma exigência concreta.

## Default e Clippy

```rust
let repository = InMemoryTaskRepository {
    fail_on_save: true,
    ..Default::default()
};
```

O campo explícito começa em true; os demais são preenchidos pelo Default. O vetor começa vazio e os outros indicadores false. Essa forma evita criar uma variável mutável apenas para alterar um campo imediatamente.

Clippy encontra padrões de melhoria; cargo fmt cuida da formatação; cargo test executa comportamentos. Os três se complementam. As sugestões aplicadas no fechamento desta API mudaram a escrita dos testes, não suas regras.
