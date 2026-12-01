# Autenticação e autorização

[Índice da documentação](README.md) · [Exemplos HTTP](http-api.md#cadastro-login-e-logout)

Na API 03, as listas e tarefas ficam vinculadas ao usuário que se autenticou.
A feature `user` segue a estrutura `domain → app → infra`.

## 1. Domínio e aplicação

1. Os newtypes em `features/user/domain` validam nome, email e senha. O email é
   normalizado, a senha preserva o texto original e o hash é um valor opaco.
2. `SignUp` recebe um comando validado, pede o hash ao contrato `PasswordHasher`
   e grava pelo `UserRepository`. O caso de uso trata email duplicado a partir
   do resultado da gravação, que tem uma restrição única no banco.
3. `SignIn` procura o usuário pelo email, verifica a senha com o hasher e
   devolve um `UserId`. Email inexistente e senha incorreta têm a mesma resposta
   pública. Quando o email é desconhecido, o caso de uso verifica a senha
   contra um hash fictício com os mesmos parâmetros Argon2id. Essa verificação
   diminui a diferença de tempo entre as duas falhas. O email desconhecido
   continua retornando credenciais inválidas. Teste esses fluxos com fakes
   antes de conectar SQLite e Argon2.

## 2. Infraestrutura e emissão do JWT

`UserServices` monta os casos de uso com o repositório SQLite e o adaptador
Argon2. O hash Argon2id inclui um salt aleatório e é o valor persistido. As
respostas HTTP de cadastro e login expõem apenas os campos de seus DTOs.

Ao autenticar, o handler de `POST /signin` usa `Sessions` para abrir uma sessão e `JwtIssuer` assina o acesso com HS256.
`sub` contém o ID do usuário, o campo obrigatório `sid` identifica a sessão, e `jti` identifica
a emissão e `exp` marca a expiração do JWT, em até 15 minutos. O conteúdo pode
ser lido por quem tiver o token. O login também entrega um refresh token aleatório.

`JWT_SECRET` usa uma string aleatória de 64 dígitos hexadecimais. Uma troca de
segredo invalida os tokens assinados com o valor anterior. A API usa Bearer no
cabeçalho `Authorization` e documenta esse esquema no OpenAPI.

## 3. Proteger rotas e filtrar recursos

1. `app/router.rs` monta um grupo para as rotas de listas, tarefas e logout.
   `route_layer` aplica o middleware nesse grupo. Cadastro, login, health e
   OpenAPI ficam fora desse grupo. `POST /refresh` também fica fora e autentica
   a requisição pelo refresh token no corpo.
2. `infra/http/authentication.rs` extrai o Bearer, valida assinatura, algoritmo,
   expiração e identificadores, e verifica se a sessão ainda está ativa. Se o token
   passar, o middleware coloca o `UserId` e o token validado nas extensões da
   requisição e chama o handler.
3. O handler extrai o `UserId` com `Extension` e o passa como primeiro parâmetro
   do caso de uso. Cada repositório inclui esse ID na consulta ou escrita.
4. Listas têm `owner_id` e tarefas têm `list_id`. O dono da tarefa é obtido
   pela lista. As mutações conferem o dono no próprio SQL. Um recurso de
   outra conta recebe o mesmo `404` de um recurso inexistente.

Cada lista nasce com o ID do usuário autenticado em `owner_id`. O banco exige esse campo e valida a relação com `users.id`. [Esquema inicial](persistence.md#migrations)

## 4. Renovar o acesso

A sessão começa no login e tem prazo fixo de sete dias. A tabela
`refresh_sessions` guarda o ID da sessão, a conta, o prazo e o hash SHA-256 do
refresh token aleatório. O valor original só é enviado ao cliente.

1. Quando o JWT expirar, envie o refresh token em JSON a `POST /refresh`.
2. O servidor calcula o hash e, numa transação, troca o hash anterior pelo
   de um novo refresh token, desde que a sessão esteja no prazo.
3. A resposta entrega um novo JWT e um novo refresh token. Guarde o par novo
   para a próxima requisição e a próxima renovação. Se duas renovações usarem
   o mesmo token, só uma pode consumi-lo.
4. A troca deixa o prazo original da sessão intacto. O novo JWT dura até 15
   minutos ou até esse prazo, o que ocorrer primeiro. Quando a sessão expirar,
   faça login de novo.

## 5. Logout

`POST /signout` usa o JWT de uma sessão ativa. Apagar a sessão no SQLite
invalida o refresh token e todos os JWTs ligados ao mesmo `sid`, inclusive após
reiniciar a API com o mesmo banco. Outros logins da conta têm seus próprios IDs
de sessão e continuam ativos.

JWTs sem `sid` recebem `401`. O login emite um JWT vinculado a uma sessão e o refresh token correspondente.

## Testes que acompanham a aula

- Domínio e aplicação verificam validação, cadastro e login com fakes.
- Adaptadores verificam Argon2, SQLite, migrations e índices.
- O router verifica JWT inválido, expirado ou ausente, o token emitido no login,
  acesso entre duas contas, rotação concorrente, expiração da sessão, revogação
  persistente e contrato OpenAPI.
- Os testes de TCP que escrevem recursos obtêm um token por cadastro e login reais.

```sh
cargo test --quiet --bin todo-api app::tests::authentication
cargo test --quiet --bin todo-api app::tests::ownership
cargo test --quiet --bin todo-api app::tests::refresh
cargo test --quiet --bin todo-api app::tests::signout
```
