# Verificação e reprodução da documentação

[Índice](README.md) · [Ferramenta](check_lessons.py) · [Baseline](baseline.json)

## Verificar a API concluída

Na pasta api_02:

```bash
cargo fmt --check
cargo test
cargo clippy --all-targets -- -D warnings
cargo test -- --list
```

Resultado esperado desta base: **128 testes aprovados**, formatação correta e Clippy sem avisos. Os testes HTTP usam Tower; a suíte também contém testes do Turso em memória e três testes da abertura/conexões, incluindo arquivos em disco.

## Reconstruir as aulas

A ferramenta de autoria exige Python 3 e uma toolchain Rust com Cargo, rustfmt e Clippy. Ela usa apenas a biblioteca padrão do Python, sem pip nem outra dependência de autoria.

```bash
python3 docs/check_lessons.py
```

Quando as dependências já estiverem no cache:

```bash
python3 docs/check_lessons.py --offline
```

Reaproveitar compilação ou limitar a leitura até uma aula:

```bash
python3 docs/check_lessons.py --offline --target-dir /tmp/api02-course-target
python3 docs/check_lessons.py --offline --until 05-list-http
```

A opção --project-root permite conferir o baseline contra outra cópia da API; os documentos continuam sendo lidos da pasta do próprio script. A ferramenta cria e remove uma pasta temporária do exercício. Ela não altera src/ nem usa o todo.db do projeto. Se --target-dir for passado, os artefatos de compilação desse diretório permanecem para a próxima execução.

## O que o verificador faz

1. Confere os hashes dos fontes, scripts SQL e manifestos da API contra baseline.json.
2. Valida ordem, pré-requisitos e lista de arquivos de course.json.
3. Lê os marcadores file das aulas e substitui cada arquivo completo num projeto temporário.
4. Roda cargo fmt --check e cargo test em cada checkpoint, comparando a contagem esperada.
5. No checkpoint completo, copia o Cargo.lock documentado para fixar as dependências da base.
6. No final, roda Clippy com -D warnings, confere os nomes dos 128 testes e compara todos os arquivos do baseline.

A ferramenta não executa cargo add nem os comandos curl. Os comandos de instalação são orientações para o aluno; os arquivos completos definem o manifesto verificado. Os intervalos em Cargo.toml permitem novas resoluções; Cargo.lock congela a resolução concluída. Dependências de versões iniciais precisam estar disponíveis para --offline funcionar; se não estiverem, rode sem --offline.

## Checkpoints efetivamente verificados

| Aula | Testes aprovados |
| --- | --- |
| 00-project | 0 |
| 01-list-domain | 5 |
| 02-list-application | 25 |
| 03-list-turso | 37 |
| 04-list-services | 38 |
| 05-list-http | 54 |
| 06-task-domain | 62 |
| 07-task-application | 77 |
| 08-task-turso | 102 |
| 09-task-services | 103 |
| 10-task-http | 128 |
| 11-quality | 128 |

O verificador reconstrói todos os checkpoints, roda o Clippy final e compara o
inventário de testes e o conteúdo dos arquivos com o baseline. Os exemplos curl
são um roteiro manual de uso por TCP.

## Manutenção da base

Se um hash divergir, não atualize o baseline apenas para apagar o erro. Primeiro descubra se houve mudança legítima de código ou um bloco antigo. Atualize os testes, os arquivos completos das aulas, os totais/metadados e os guias afetados. O baseline contém hashes de src/, Cargo.toml e Cargo.lock; não congela o texto dos próprios guias.

A API 01 tem sua própria trilha e seus próprios checkpoints. Não troque suas contagens pela quantidade atual da API 02. Se uma decisão anterior falava em copiar a API 01 para migrar aos poucos, a trilha atual da API 02 substitui essa estratégia.

## Verificação editorial

Confirme links locais, nomes de arquivos com mod.rs e tabelas de rotas antes de publicar o site. Não confunda o código final de arquitetura com o estado da aula inicial. Blocos explicativos sem marcador file não devem ser instalados como arquivos pelo site. Quando uma aula mudar, execute a reconstrução completa para detectar efeitos nos capítulos seguintes.

## Conferência cruzada entre as versões

A API 01 tem 57 testes e a API 02 tem 128. Cada trilha começa com um
projeto e um banco próprios.

A existência de tests.rs em um arquivo folha não é um erro: na API 02, infra/turso/database/tests.rs não tem uma pasta tests/ correspondente. Quando há subarquivos, os testes usam tests/mod.rs. A organização documentada distingue testes inline, módulos por operação e helpers de preparação.
