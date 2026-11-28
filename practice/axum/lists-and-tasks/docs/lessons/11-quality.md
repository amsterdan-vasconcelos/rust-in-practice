# 13 — Verificação final e preparação editorial

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Rodar qualidade sobre a implementação completa
- Comparar fontes, inventário e documentação
- Manter conteúdo e site futuros em sincronia

## Construção e decisões

Não há novos arquivos de produção nesta aula. Revise a direção das dependências, o inventário de testes e a distinção entre prova unitária e integração. Execute fmt, test e clippy. A documentação da API 02 registra a versão concluída; mudanças futuras exigem atualizar as aulas e o baseline.

## Comandos

Execute os comandos na pasta `lists-and-tasks`.

Nenhuma dependência nova nesta aula.

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

Este checkpoint mantém os arquivos da aula anterior.

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
cargo clippy --all-targets -- -D warnings
```

Resultado esperado: **128 testes aprovados**.

## Confira sua compreensão

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. O que cargo fmt --check faz nesta última aula?

- **A.** Reescreve a formatação de todos os arquivos
- **B.** Confere a formatação sem editar os arquivos
- **C.** Roda os casos de teste que tratam formatação

<details>
<summary>Ver resposta</summary>

**B.** --check informa diferenças. cargo fmt é o comando que aplica a formatação.

</details>

### 2. O que --all-targets acrescenta à execução do Clippy?

- **A.** Inclui os alvos do projeto, como o binário e os testes
- **B.** Executa todos os testes do banco antes de analisar
- **C.** Confere todas as versões do Rust instaladas

<details>
<summary>Ver resposta</summary>

**A.** A opção amplia a análise aos alvos do pacote. A execução dos testes fica a cargo de cargo test.

</details>

### 3. Qual é o efeito de -D warnings no comando do Clippy?

- **A.** Esconder os avisos e mostrar só os erros de compilação
- **B.** Registrar os avisos sem afetar o resultado do comando
- **C.** Tratar os avisos como erros e fazer a checagem falhar

<details>
<summary>Ver resposta</summary>

**C.** Com -D warnings, uma checagem bem-sucedida exige que a análise termine sem avisos.

</details>
