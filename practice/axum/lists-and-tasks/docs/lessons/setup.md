# 01 — Prepare o ambiente com mise, Rust e xh

[Índice](../README.md)

O mise instala e seleciona versões das ferramentas. Rust e `xh` são as duas ferramentas obrigatórias da trilha. O Cargo, incluído no Rust, será usado para criar, compilar e testar a API. O `xh` enviará requisições HTTP ao servidor local.

## Instale o mise no Linux ou no WSL

Execute somente o comando do seu shell.

```bash
curl -fsSL https://mise.run/bash | sh
```

O instalador oficial do Bash coloca o mise em `~/.local/bin` e configura a ativação no `~/.bashrc`.

```bash
curl -fsSL https://mise.run/zsh | sh
```

O instalador do Zsh configura a ativação no `.zshrc`. Abra um novo terminal após instalar. Se usar outro shell, veja a configuração correspondente. [Guia oficial de instalação do mise](https://mise.jdx.dev/installing-mise.html) · [Ativação por shell](https://mise.jdx.dev/shell-setup.html)

## Instale o mise no Windows

No PowerShell, execute as duas linhas na mesma janela.

```powershell
$env:MISE_INSTALL_SHIMS_PATH = '1'
irm https://mise.run/powershell | iex
```

A primeira linha pede ao instalador que adicione ao `Path` os atalhos das ferramentas instaladas pelo mise. A segunda baixa e executa o instalador oficial. Feche e reabra o PowerShell para ler o `Path` atualizado. [Instalação oficial no PowerShell](https://mise.jdx.dev/installing-mise.html#powershell-script)

## Instale e confira as ferramentas

```bash
mise --version
mise use -g rust@stable
mise use -g xh@latest
```

O primeiro comando confere a instalação do mise. `-g` torna as ferramentas padrão para o seu usuário. `rust@stable` seleciona o Rust estável e `xh@latest` instala o cliente HTTP. [Rust no mise](https://mise.jdx.dev/lang/rust.html) · [Documentação do xh](https://github.com/ducaale/xh)

O Rust também usa as ferramentas de compilação do sistema. No Windows com MSVC, instale as ferramentas C++ do Visual Studio e o Windows SDK se ainda não estiverem presentes. No Linux, use GCC ou Clang. [Requisitos de compilação do Rust](https://doc.rust-lang.org/stable/book/ch01-01-installation.html)

```bash
rustc --version
cargo --version
xh --version
```

Use Rust 1.94 ou superior. Se os três comandos mostrarem suas versões, avance para [a criação do projeto](00-project.md).

## Confira sua compreensão

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. Quais ferramentas o curso pede que você instale com o mise?

- **A.** Rust e xh
- **B.** Rust e um servidor SQLite separado
- **C.** Cargo e Node.js

<details>
<summary>Ver resposta</summary>

**A.** Rust inclui rustc e Cargo. O xh é o cliente HTTP usado nos exercícios.

</details>

### 2. O que a opção -g faz em mise use -g rust@stable?

- **A.** Seleciona uma versão do Rust só para o terminal atual
- **B.** Registra o Rust como padrão para o seu usuário
- **C.** Cria um Cargo.toml na pasta atual

<details>
<summary>Ver resposta</summary>

**B.** A configuração global do mise deixa a ferramenta disponível antes mesmo de criar a pasta do projeto.

</details>

### 3. Qual comando confirma que o cliente HTTP do curso está disponível no terminal?

- **A.** cargo --version
- **B.** mise --version
- **C.** xh --version

<details>
<summary>Ver resposta</summary>

**C.** Esse comando pede a versão ao próprio xh. Os outros dois consultam o Cargo e o mise.

</details>
