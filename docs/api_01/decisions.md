# Decisões da API 01

[Índice](README.md) · [Próxima versão](api-02.md)

Estas decisões são parte do material de ensino. Simplificações deliberadas não devem ser substituídas silenciosamente por recursos da referência ao corrigir um detalhe desta base.

## D01 — Uma feature, sem listas

A entidade é Task com id, name e description. Não há ListId, chave estrangeira, ON DELETE CASCADE ou caso de negócio de lista inexistente. A referência mais avançada tem list e task; copiar suas operações SQL sem retirar esse vínculo mudaria o escopo da aula.

## D02 — Strings antes de newtypes

ID/nome são String; descrição é Option<String>. Task::new usa funções de validação. A entidade possui campos públicos, e a validação depende de usar o construtor. Não existe garantia de validade incorporada ao tipo do campo. Essa é uma limitação real para comparar com tipos como TaskName numa aula futura.

## D03 — Funções de validação explícitas

`validate_name` faz trim, rejeita vazio e limita a 200 valores Unicode. `validate_description` só limita a 5.000 e preserva o texto. Usar `let value = value.trim(); ... Ok(value.to_owned())` conserva as regras escolhidas. Remover trim mudaria o contrato; trocar to_owned por outra construção equivalente não deveria mudar os testes.

## D04 — Mensagens em String

Contratos e casos de uso devolvem Result com String. Não há thiserror, enum de erros por categoria, Box, source, #[from] ou eprintln para preservar/registrar causas. O `main` também devolve `String`. Na inicialização, a mensagem inclui o erro original. Nas operações do repositório, o adaptador devolve mensagens fixas.

Isso reduz conceitos agora, mas limita diagnóstico e distinção de falhas. É uma futura decisão de design, não motivo para classificar qualquer erro de String comparando pedaços de texto no handler.

## D05 — Validação na borda e no domínio

POST/PUT chamam as mesmas funções de validação no handler para responder 400. O construtor da entidade aplica as regras de novo no caso de uso. Como todos os erros são String, esse arranjo permite tratar a falha restante do caso de uso como 500 sem inspecionar mensagens.

Há repetição intencional. Uma API seguinte pode removê-la com erros tipados ou outro modelo, mas terá que manter a proteção de chamadas fora do HTTP e preservar/alterar o contrato de forma explícita.

## D06 — Axum nativo

Json, State e Path são usados diretamente. Requests usam Deserialize; respostas usam Serialize. Os erros são tuplas nativas `(StatusCode, String)`. Não há ApiJson, ApiPath, IntoCommand, ApiError, conversão global de rejeições, envelope de erros, fallback customizado ou OpenAPI.

Serde segue seu padrão de ignorar propriedades JSON extras. Path<String> não valida UUID. Esses comportamentos são pontos visíveis de comparação com a referência, não funcionalidades ocultas que já teríamos implementado.

## D07 — Casos de uso genéricos

Cada caso de uso guarda `repository: R` e exige `R: TaskRepository`. O construtor recebe a posse desse valor. O tipo concreto é escolhido na infraestrutura, e o fake de teste implementa a mesma trait. Não usamos dyn, async-trait, mocks externos ou implementação genérica para Arc.

## D08 — Clone e Arc têm funções distintas

TursoTaskRepository deriva Clone porque guarda um `toasty::Db` clonável. A montagem entrega um valor de repositório a cada caso de uso. Os valores compartilham o mesmo banco, não uma cópia de registros.

O HTTP compartilha TaskServices através de Arc. Não há AppState porque existe um só grupo de serviços. Com duas features, será possível introduzir estado comum e aliases para distinguir módulos de rotas, mas isso ainda não é necessário aqui.

## D09 — Turso local com Toasty

O Toasty gerencia as conexões. A abertura aplica o esquema de uma tabela com `CREATE TABLE IF NOT EXISTS`. O modelo da tabela fica na infraestrutura.

UPDATE e DELETE usam uma instrução filtrada por ID e contagem de linhas afetadas. Não fazem uma consulta anterior de existência. Essa escolha distingue naturalmente ausência de falha sem adicionar uma ida ao banco. Os resultados esperados usam enums: `UpdateTaskOutcome::{Updated, NotFound}` e `DeleteTaskOutcome::{Deleted, NotFound}`. Isso evita atribuir significados diferentes a `true` e `false`; falhas técnicas continuam em `Err(String)`.

## D10 — HTTP e semântica das operações

GET lista um array completo e ordenado por nome/ID. PUT substitui nome/descrição, preservando o ID. Descrição ausente ou null limpa o campo. DELETE retorna 204 vazio; repetir a exclusão retorna 404. Não há PATCH, GET individual ou paginação.

## D11 — Módulos e arquivos

Módulos por pasta usam mod.rs. Arquivos folha continuam válidos. A composição usa app/mod.rs + router.rs; testes HTTP usam app/tests/mod.rs e um arquivo por operação. A montagem services e os componentes expostos da feature usam pub por simplificação didática. Imports de crate são agrupados em um use por escopo quando possível.

A escolha por pub simplifica a exposição dos itens e não é uma exigência da Clean Architecture. A API é binária; não publicamos uma biblioteca para consumidores externos.

## D12 — Dependências só na necessidade

| Momento | Dependência | Motivo |
| --- | --- | --- |
| Domínio e contrato | Nenhuma | Regras e interface usam tipos da linguagem/biblioteca padrão |
| Caso de uso de criação | uuid | Gerar identidade |
| Testes async da aplicação | tokio como dev | Executar os testes |
| Persistência | toasty com driver turso | Abrir o banco, mapear a tabela e executar consultas |
| HTTP | axum, serde e tokio em produção | Servidor, extração e JSON |
| Testes HTTP | tower e serde_json como dev | oneshot e asserções de corpo |

## D13 — Testar antes de avançar

A trilha cresce em checkpoints: 0, 9, 9, 13, 17, 18, 24, 34, 48 e 57 testes. A aula final de qualidade mantém 57 e acrescenta Clippy à verificação. Os testes do domínio usam funções simples; aplicação usa fake; SQL e HTTP usam o banco real em memória.

Não usamos a passagem dos testes como garantia universal: não há cobertura de TCP, durabilidade em disco, migração, concorrência ou toda rejeição possível do framework. Consulte o inventário e seus limites em [testing.md](testing.md).

## O que preservar numa correção da API 01

Preserve as quatro rotas, regras de texto/ausência, camadas, mensagens de erro simples, Axum nativo e suíte existente. Uma mudança conceitual, como newtypes ou padronização HTTP, deve ser ensinada na construção independente da API 02, com motivação e testes correspondentes.
