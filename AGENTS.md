# Rust na Prática

Rust na Prática é um site que ensina Rust por meio de projetos práticos. O conteúdo atual é focado em APIs com Axum. O site também receberá conteúdo sobre outros temas de Rust.

## Organização do repositório

- `practice/` reúne os projetos práticos por tema. Os quatro projetos de API com Axum ficam em `practice/axum/`, nas pastas `tasks-api/`, `lists-and-tasks/`, `authentication-and-configuration/` e `database-performance/`.
- Cada projeto prático é independente. Escreva sua documentação e suas aulas sem referenciar outros projetos práticos.
- `site/` contém o site e as aulas. Ao trabalhar nessa pasta, siga também as instruções de `site/AGENTS.md`.

## Como criamos e atualizamos as aulas

Primeiro, implementamos o projeto prático. Depois, usamos o código desse projeto como referência para escrever as aulas no site.

Mantemos os projetos no mesmo repositório para poder atualizá-los junto com as aulas. Quando uma tecnologia muda, como em uma nova versão do Axum, implemente e valide a atualização no projeto afetado primeiro. Em seguida, revise os exemplos, comandos e explicações das aulas correspondentes para que reflitam o código atualizado.
