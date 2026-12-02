# Reprodução e verificação da documentação

[Índice](README.md) · [Ordem das aulas](../../../../site/src/pages/axum/api_01/course.ts) · [Base final](../../../../site/scripts/api-01-baseline.json)

## O que é verificado

A trilha não é somente uma sugestão de ordem. Os blocos completos de cada aula podem reconstruir o projeto cumulativamente e executar seus testes. A ferramenta de autoria lê os componentes de código marcados com checkpoint nas aulas TSX, grava em uma pasta temporária, confere a formatação, executa a suíte e compara o total com course.ts.

Antes de executar, ela confere os hashes dos fontes e manifestos da API de origem. Uma divergência interrompe a verificação e exige revisar a documentação e a base registrada. Na etapa final, ela aplica o Cargo.lock da API 01 e confere que os fontes e Cargo.toml reconstruídos são idênticos aos registrados em api-01-baseline.json. Na revisão de qualidade executa Clippy com todos os targets e avisos tratados como falha.

A ferramenta não edita src/ da API nem abre tasks.db. Os testes dos checkpoints usam seus próprios bancos em memória.

## Reexecutar

Instale as dependências do site com `pnpm install` em `site/` para que o Node possa ler os arquivos TSX. Depois, execute o verificador com Python 3 a partir da raiz do repositório.

```bash
python3 site/scripts/check-api-01-lessons.py
```

A primeira execução pode resolver/baixar dependências e compilar o SQLite. Para trabalhar com dependências já disponíveis no cache:

```bash
python3 site/scripts/check-api-01-lessons.py --offline
```

Para reaproveitar artefatos entre execuções, indique um diretório separado da pasta target usada pelo servidor:

```bash
python3 site/scripts/check-api-01-lessons.py --offline --target-dir /tmp/api01-course-target
```

Para verificar até uma aula, incluindo todos os seus pré-requisitos:

```bash
python3 site/scripts/check-api-01-lessons.py --offline --until 06-http-create
```

Os comandos de instalação dentro do texto das aulas são instruções para o aluno. A ferramenta não os executa via shell: reconstrói Cargo.toml e os fontes a partir dos blocos e usa Cargo para testar cada estado. A criação do projeto é representada pelos arquivos resultantes do cargo init.

## Ambiente registrado

Base documentada em 02/12/2026, com Rust 1.100.0, Cargo 1.100.0 e edition 2024. O lockfile do executável preserva suas versões resolvidas. Aulas intermediárias têm manifestos menores e podem resolver outras versões compatíveis disponíveis no ambiente; registre mudanças se a reprodução futura produzir diferença.

O modo de avisos como erro da revisão usa CARGO_BUILD_WARNINGS=deny, disponível no Cargo usado nesta base. Se usar uma versão anterior de Cargo, adapte a checagem de qualidade conscientemente; isso não muda os comportamentos esperados das aulas.

## Resultados desta entrega

A aula 1 prepara o ambiente antes da criação do pacote. O roteiro verifica os checkpoints Rust a partir da aula 2 e confere a igualdade dos arquivos finais com a API de referência.

| Aula | Testes |
| --- | --- |
| 02 | 0 |
| 03 | 9 |
| 04 | 9 |
| 05 | 13 |
| 06 | 17 |
| 07 | 18 |
| 08 | 24 |
| 09 | 34 |
| 10 | 48 |
| 11 | 57 |
| 12 | 57, mais Clippy |

Quando houver mudança nos fontes da API, revise os blocos de código afetados, as contagens esperadas e a base registrada.

## Limites

A reprodução verifica o código, os manifestos e os testes de cada checkpoint. Os exemplos com xh, os diagramas e a interface do site são verificados à parte.

Não publique um marcador de sucesso manualmente sem executar a checagem correspondente. Ao alterar o código final, mantenha os hashes e a documentação em sincronia por uma atualização deliberada, preservando a base histórica usada para comparação.

## Conferência editorial

A revisão da migração para SQLx conferiu nomes de testes, módulos, inventários, metadados, links e blocos de aula contra o código atual. A versão final tem 57 testes.

Ao revisar a organização dos testes, confira os módulos por operação e os helpers de preparação.
