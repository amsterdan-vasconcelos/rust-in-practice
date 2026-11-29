# Rust na Prática

Rust na Prática é um site para aprender Rust construindo projetos reais. Hoje, o conteúdo é voltado à criação de APIs com Axum. Com o tempo, o site também vai abordar outros temas de Rust.

[Acesse o site Rust em Prática](https://rust-em-pratica.vercel.app/).

## Como um projeto vira aula

Primeiro, implementamos e testamos o projeto prático. Depois, usamos o código como referência para escrever as aulas, que mostram como construir o projeto do zero, em etapas, e explicam as decisões de cada uma.

Os projetos e as aulas ficam no mesmo repositório. Quando sai uma nova versão do Axum ou de outra dependência, atualizamos e validamos primeiro o projeto afetado. Em seguida, revisamos o código, os comandos e as explicações das aulas correspondentes.

## Onde fica cada parte

Os projetos práticos são agrupados por tema em [`practice/`](practice/). Os quatro projetos de API estão em [`practice/axum/`](practice/axum/).

| Projeto | Pasta |
| --- | --- |
| API 01 | [`practice/axum/tasks-api/`](practice/axum/tasks-api/) |
| API 02 | [`practice/axum/lists-and-tasks/`](practice/axum/lists-and-tasks/) |
| API 03 | [`practice/axum/authentication-and-configuration/`](practice/axum/authentication-and-configuration/) |
| API 04 | [`practice/axum/database-performance/`](practice/axum/database-performance/) |

O código do site fica em [`site/src/`](site/src/) e as páginas das aulas ficam em [`site/src/pages/`](site/src/pages/). Para instalar as dependências e rodar o site localmente, veja o [README do site](site/README.md).
