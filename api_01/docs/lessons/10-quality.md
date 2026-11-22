# 10 — Organização, Clippy e fechamento da versão

[Índice da trilha](../README.md)

Pré-requisito: [Excluir tarefas com DELETE /tasks/{id}](09-delete.md).

## Objetivo

- Conferir módulos e testes por operação
- Interpretar sugestões do Clippy
- Fixar a primeira API como curso independente

## Construção

A funcionalidade termina na aula anterior. Esta aula fecha a versão com leitura dos módulos, separação de testes e análise de qualidade.

A organização final usa `src/app/mod.rs` para declarar router e testes, `src/app/router.rs` para a composição e `src/app/tests/mod.rs` para declarar os arquivos de teste. Não deixe `app.rs` junto com `app/mod.rs`, nem `tests.rs` junto com `tests/mod.rs` representando o mesmo módulo.

```bash
cargo fmt --check
cargo clippy --all-targets
cargo test
```

`fmt` confere a escrita; Clippy analisa padrões de código; os testes verificam comportamentos. `--all-targets` inclui a análise dos testes, sem executá-los. Use `cargo test` para a execução.

As versões de código mostradas nas aulas já incluem as cinco simplificações feitas no fechamento: quatro repositórios fake inicializados com o campo de falha no próprio literal e um `Option::map` no teste do Turso. Por isso, quem seguiu os blocos completos não precisa reintroduzir o código anterior para encontrar avisos.

Antes:

```rust
let mut repository = InMemoryTaskRepository::default();
repository.fail_on_save = true;
```

Depois:

```rust
let repository = InMemoryTaskRepository {
    fail_on_save: true,
    ..Default::default()
};
```

`..Default::default()` preenche o vetor e os demais indicadores com os padrões. Não exige `mut` nesse binding. Na descrição opcional, o match que converte Some e preserva None pode ser escrito como `description.map(|text| text.to_string())`.

Confira o [contrato HTTP](../http-api.md), os [57 testes](../testing.md) e as [decisões desta versão](../decisions.md). A API 01 está concluída. A API 02 será construída do zero conforme o [guia da próxima trilha](../api-02.md).

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **57 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima decisão: [iniciar a trilha independente da API 02](../api-02.md).
