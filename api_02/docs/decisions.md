# Decisões e limites da API 02

[Índice](README.md) · [Comparação com API 01](api-01-comparison.md)

## Construir outra vez, com novos conceitos desde o começo

A tentativa de copiar a API 01 e trocar campos por newtypes em vários passos foi descartada. O custo de adaptar aplicação, SQL, DTOs e fixtures ao mesmo tempo atrapalhou a aula. A API 02 tem seu próprio roteiro do zero. A API 01 continua ilustrando strings e Axum puro; a API 02 introduz tipos e adaptações desde as camadas em que eles fazem sentido.

## Escopo preservado

- As features list e task têm domain, app e infra.
- Domain/app não escolhem HTTP nem banco. A infraestrutura implementa as interfaces.
- Dependências só são instaladas quando aparecem no código ou nos testes da etapa.
- Testes acompanham os conceitos e são executados antes da próxima borda.
- A organização de pastas usa mod.rs; não se ensina reorganização acidental como parte obrigatória do fluxo.
- Imports de crate são agrupados quando possível, com aliases para módulos homônimos.
- pub substitui pub(crate) por decisão didática; os campos internos dos newtypes permanecem privados.

## Erros tipados sem preservar causas

thiserror implementa Display/Error a partir de mensagens. As variantes distinguem validação, ausência de lista, busy e outras falhas. Não carregamos erros do driver em Box, não marcamos #[source] e não imprimimos eprintln!. Isso reduz os conceitos simultâneos, mas também reduz a informação de diagnóstico disponível. Preservação de causas e observabilidade ficam para outra aula.

Nem toda categoria do banco vira erro de negócio: ConstraintViolation é erro interno no contrato HTTP atual. Não há resposta 409 configurada. Busy vira 503 sem retry automático e sem promessa de Retry-After.

## Entidades e comandos

Entidades são structs de newtypes já validados. Comandos de tarefa expressam o que cada caso de uso recebe. Request/Response são DTOs da infraestrutura: não derivamos Deserialize/Serialize nos tipos do domínio para acoplar sua representação ao HTTP.

Task contém ListId. A relação precisa de integridade no momento da gravação e é definida no contrato do repositório. Não carregamos uma entidade List completa dentro da Task e não há serviço de domínio adicional.

## Descrição opcional e PUT

Some(texto) representa uma descrição presente, inclusive vazia ou só com espaços. None representa ausência. No PUT, tanto omitir quanto enviar null substituem o valor anterior por None. PUT não é PATCH e não significa manter campos omitidos. Campos desconhecidos são rejeitados para evitar que um erro de digitação passe despercebido.

## Paginação

limit entre 1 e 100, default 50; offset u32, default 0. O registro adicional permite has_more sem COUNT(*) por requisição. O índice dá ordenação por nome e ID, mas offset grande pode continuar custoso. Não há total de registros, cursor, link next, snapshot entre páginas ou comparação de texto específica do português.

## Banco e execução

Um arquivo local no diretório de execução, pool interno do Toasty e scripts iniciais idempotentes. A inicialização não envolve todos os scripts numa transação única. Os testes em disco verificam preservação de dados, mas não tornam a API uma solução de migração para qualquer esquema antigo.

## Limites que precisam aparecer no futuro site

A API não autentica nem separa dados por usuário. Usa endereço/porta e caminho do banco fixos. Não inclui configuração por ambiente, OpenAPI, CORS configurado, tracing, rate limit, política de timeout, graceful shutdown explícito, paginação por cursor, validação de versão v4 para UUID recebido, testes de carga ou teste de concorrência real.

Os testes HTTP chamam o router com Tower: não atravessam uma conexão TCP real. Testes de plano SQL não são benchmarks. O material documenta uma base didática executável, sem extrapolar as garantias que a suíte realmente verifica.
