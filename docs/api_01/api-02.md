# Preparação para a API 02

[Índice da API 01](README.md) · [Trilha atual da API 02](../../practice/axum/api_02/docs/README.md)

A decisão atual é construir as duas APIs do zero, em cursos independentes. A API 01 é o pré-requisito conceitual da API 02; seus fontes não são copiados para depois migrar os campos gradualmente. A tentativa anterior de migrar um clone por newtypes foi descartada por concentrar alterações em muitas camadas ao mesmo tempo.

## Como continuar depois da API 01

1. Termine e teste a API 01: ela permanece com strings, Axum nativo, uma feature task e 57 testes.
2. Abra a [documentação da API 02](../../practice/axum/api_02/docs/README.md).
3. Crie outro projeto em uma pasta de estudo nova. Não sobrescreva as APIs concluídas.
4. Siga as aulas: listas e seus newtypes primeiro, aplicação com fake depois, Turso e HTTP por último. Repita o fluxo para tarefas.
5. Instale apenas as dependências indicadas na etapa e execute os testes antes de avançar.

A API 02 inclui list e task, newtypes, erros tipados, adaptadores próprios do Axum e paginação. Sua versão concluída tem 128 testes. A estratégia anterior de copiar uma base e migrá-la por partes foi substituída pela construção independente descrita nesta orientação e na trilha da API 02.

## Comparar sem alterar a primeira aula

Use a [comparação detalhada entre as versões](../../practice/axum/api_02/docs/api-01-comparison.md) para mostrar as diferenças de assinatura, JSON, estado, erros e persistência. A API 01 continua útil justamente por apresentar menos conceitos simultâneos; não a transforme retroativamente em uma API com newtypes ou extratores próprios.

A API 02 possui seus próprios arquivos completos de aula, metadados, baseline e verificador. Não troque as contagens históricas da API 01 pelos totais da API 02.
