# Rust na Prática

Rust na Prática é um site que ensina Rust por meio de projetos práticos. O conteúdo atual é focado em APIs com Axum. O site também receberá conteúdo sobre outros temas de Rust.

## Organização do repositório

- `practice/` reúne os projetos práticos por tema. Os quatro projetos de API com Axum ficam em `practice/axum/`, nas pastas `tasks-api/`, `lists-and-tasks/`, `authentication-and-configuration/` e `database-performance/`.
- Cada projeto prático é independente. Escreva sua documentação e suas aulas sem referenciar outros projetos práticos.
- `site/` contém o site e as aulas. Ao trabalhar nessa pasta, siga também as instruções de `site/AGENTS.md`.

## Estilo do código Rust

Nos arquivos Rust dos projetos práticos, declare primeiro os módulos privados, depois os públicos e, por fim, os módulos de teste sob `#[cfg(test)]`. Separe os grupos com uma linha em branco. Use também uma linha em branco entre declarações de tipos, funções e blocos `impl`. Mantenha cada atributo junto da declaração a que pertence. Agrupe os imports internos em um único `use crate::...` por escopo, inclusive nos módulos de teste. Use `crate::` também nas reexportações. Use o nome da dependência nos imports externos.

## Nomes das operações de leitura

- Em `app/usecases/`, use `get_<entidade>` para buscar um item e `list_<entidades>` para listar uma coleção. Por exemplo, `get_list.rs` define `GetList` e `list_lists.rs` define `ListLists`.
- Use `find` nas consultas do repositório, tanto no contrato quanto na implementação. No contrato, nomeie a consulta pelo critério, como `find_by_id` ou `find_all`. Nos arquivos e funções do adaptador, use nomes como `find_list` e `find_lists`.

## Como criamos e atualizamos as aulas

Primeiro, implementamos o projeto prático. Depois, usamos o código desse projeto como referência para escrever as aulas no site.

Mantemos os projetos no mesmo repositório para poder atualizá-los junto com as aulas. Quando uma tecnologia muda, como em uma nova versão do Axum, implemente e valide a atualização no projeto afetado primeiro. Em seguida, revise os exemplos, comandos e explicações das aulas correspondentes para que reflitam o código atualizado.
