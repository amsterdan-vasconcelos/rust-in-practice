# Preparação editorial para o futuro site

[Índice](README.md) · [Metadados](course.json) · [Verificação](verification.md)

## Conteúdo pronto para consumo

course.json descreve 13 aulas com schema_version 1: ID/slug estável, ordem, pré-requisitos, objetivos, dependências, arquivos alterados e número de testes. lessons/*.md contém explicações e blocos completos. baseline.json identifica a implementação final por hashes e inventário. Os demais guias são material de consulta, e README.md é a entrada da documentação.

Esta etapa não implementa frontend, framework de publicação nem hospedagem. Markdown e JSON evitam prender o conteúdo a uma plataforma antes da definição do site.

## Marcadores dos blocos

```text
<!-- file: src/caminho/mod.rs -->
```

O marcador associa o bloco seguinte ao arquivo inteiro que ele substitui. O verificador o usa para reconstruir a aula. O site pode oferecer abas, árvore e botão de copiar a partir dele. Um arquivo não listado numa aula mantém o conteúdo anterior. Não extraia código Rust com regexes que ignorem o marcador: um bloco explicativo não é necessariamente um arquivo compilável.

O parser aceita rust, sql e toml nesses blocos. Não inclua Cargo.lock como um bloco de milhares de linhas; o estado completo usa o lockfile congelado do repositório na verificação.

## Sequência editorial

1. Prepare o ambiente com mise, Rust e xh. Na aula seguinte, inicie o projeto com Cargo.
2. Mostre o objetivo observável e os pré-requisitos da aula.
3. Instale apenas dependências que serão usadas naquele checkpoint.
4. Mostre domínio, depois aplicação com fake, depois adaptador concreto.
5. Apresente as duas features em passagens separadas e explicite o vínculo por ListId.
6. Explique os conceitos novos junto ao primeiro uso: erro tipado, newtype, IntoCommand, transpose, página extra e cascata.
7. Mantenha os testes visíveis junto do código, com cargo test e contagem esperada antes de avançar.
8. Mostre o estado da aula, não a árvore final completa como instrução de cópia no começo.

As aulas de aplicação apresentam o contrato final das operações da feature em um checkpoint. O site pode dividir a explicação por operação sem inventar um checkpoint compilável intermediário que não foi validado. Se precisar de uma divisão com novos totais, crie blocos/metadados e execute a trilha outra vez.

## Visualizações úteis

- Árvore de módulos e responsabilidade de mod versus use.
- Dependência invertida entre caso de uso, trait e adaptador.
- Fluxo JSON → DTO → comando tipado → entidade → SQL → response.
- None, Some("") e Some("   ") para descrição.
- Registro extra da paginação, truncate e has_more.
- Lista inexistente versus lista existente sem tarefas no LEFT JOIN.
- AppState/Arc dos serviços versus Database clonado.

Os diagramas Mermaid dos guias podem servir de base. As visualizações devem usar os nomes da aula atual e indicar que o projeto usa um pool SQLx de uma conexão com chaves estrangeiras ativas.

## Contratos e exemplos

UUIDs de exemplos são ilustrativos; o aluno deve usar os IDs realmente retornados. GET de coleções na API 02 retorna envelope paginado; GET /tasks não existe. Os erros são JSON; mensagens de rejeição nativa podem variar com a versão do Axum. Mostre os valores estáveis do contrato — status/code e mensagens próprias — sem inventar texto exato do driver.

O POST precisa de uma lista existente. PUT da tarefa remove descrição omitida e não aceita mudar list_id. A exclusão da lista remove tarefas de modo irreversível no exercício; demonstre com dados criados especificamente para ele.

## Testes, reprodução e manutenção

O site deve diferenciar unidade, SQL real, router em memória e testes de arquivo. Os 128 nomes não significam 128 requisições: alguns testes são tabelas com vários casos. Não anuncie prova de concorrência ou TCP que a suíte não executa.

Ao mudar código, revise contrato, comparação, contagens, blocos e baseline. Depois rode check_lessons.py e verifique links. IDs de aula não devem mudar apenas por edição de título; mudanças no schema_version precisam ser coordenadas com o futuro consumidor. A [verificação](verification.md) explica o procedimento e o que foi executado nesta base.
