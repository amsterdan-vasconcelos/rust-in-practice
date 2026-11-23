# Reprodução e verificação da documentação

[Índice](README.md) · [Ordem das aulas](../../site/src/pages/axum/api_01/course.ts) · [Base final](../../site/scripts/api-01-baseline.json)

## O que é verificado

A trilha não é somente uma sugestão de ordem. Os blocos completos de cada aula podem reconstruir o projeto cumulativamente e executar seus testes. A ferramenta de autoria lê os componentes de código marcados com checkpoint nas aulas TSX, grava em uma pasta temporária, confere a formatação, executa a suíte e compara o total com course.ts.

Antes de executar, ela confere os hashes dos fontes e manifestos da API de origem. Uma divergência interrompe a verificação e exige revisar a documentação e a base registrada. Na etapa final, ela aplica o Cargo.lock da API 01 e confere que os fontes e Cargo.toml reconstruídos são idênticos aos registrados em api-01-baseline.json. Na revisão de qualidade executa Clippy com todos os targets e avisos tratados como falha.

A ferramenta não edita src/ da API nem abre tasks.db. Os testes dos checkpoints usam seus próprios bancos em memória.

## Reexecutar

Instale as dependências do site com `pnpm install` em `site/` para que o Node possa ler os arquivos TSX. Depois, execute o verificador com Python 3 a partir da raiz do repositório.

```bash
python3 site/scripts/check-api-01-lessons.py
```

A primeira execução pode resolver/baixar dependências e compilar Turso. Para trabalhar com dependências já disponíveis no cache:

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

Base documentada em 20/11/2026, com Rust 1.99.1, Cargo 1.99.1 e edition 2024. O lockfile do executável preserva suas versões resolvidas. Aulas intermediárias têm manifestos menores e podem resolver outras versões compatíveis disponíveis no ambiente; registre mudanças se a reprodução futura produzir diferença.

O modo de avisos como erro da revisão usa CARGO_BUILD_WARNINGS=deny, disponível no Cargo usado nesta base. Se usar uma versão anterior de Cargo, adapte a checagem de qualidade conscientemente; isso não muda os comportamentos esperados das aulas.

## Resultados desta entrega

O roteiro verifica os totais acumulados abaixo e a igualdade dos arquivos finais com a API de referência.

| Aula | Testes |
| --- | --- |
| 00 | 0 |
| 01 | 9 |
| 02 | 9 |
| 03 | 13 |
| 04 | 17 |
| 05 | 18 |
| 06 | 24 |
| 07 | 34 |
| 08 | 48 |
| 09 | 57 |
| 10 | 57, mais Clippy |

Quando houver mudança nos fontes da API, revise os blocos de código afetados, as contagens esperadas e a base registrada.

## Limites

Essa reprodução verifica código/manifestos e os testes de cada checkpoint. Ela não automatiza os exemplos curl com listener TCP, não cria o site e não prepara uma API 02 já evoluída. As imagens/diagramas e o comportamento da interface de ensino são verificados à parte.

Não publique um marcador de sucesso manualmente sem executar a checagem correspondente. Ao alterar o código final, mantenha os hashes e a documentação em sincronia por uma atualização deliberada, preservando a base histórica usada para comparação.

## Conferência cruzada entre as versões

A revisão de 20/11/2026 conferiu nomes de testes, módulos, inventários, metadados, links e blocos de aula contra o código atual. A API 01 tem 57 testes e a API 02 tem 128. As duas trilhas são construções independentes do zero; não há orientação ativa para copiar os fontes da primeira e migrar os campos por etapas.

A existência de tests.rs em um arquivo folha não é um erro: na API 02, infra/turso/database/tests.rs não tem uma pasta tests/ correspondente. Quando há subarquivos, os testes usam tests/mod.rs. A organização documentada distingue testes inline, módulos por operação e helpers de preparação.
