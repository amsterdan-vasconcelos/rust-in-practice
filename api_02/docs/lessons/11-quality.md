# 11 — Verificação final e preparação editorial

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Rodar qualidade sobre a implementação completa
- Comparar fontes, inventário e documentação
- Manter conteúdo e site futuros em sincronia

## Construção e decisões

Não há novos arquivos de produção nesta aula. Revise a direção das dependências, o inventário de testes e a distinção entre prova unitária e integração. Execute fmt, test e clippy. A documentação da API 02 registra a versão concluída; mudanças futuras exigem atualizar as aulas e o baseline. A API 01 permanece como curso independente. Não copie esta API pronta como primeiro passo de uma terceira trilha sem decidir antes seu objetivo didático.

## Comandos

Execute dentro do projeto de estudo, exceto cargo new, que roda na pasta que receberá o projeto.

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

## Exercício de compreensão

Identifique uma garantia que os 128 testes não comprovam e como seria possível investigá-la.
