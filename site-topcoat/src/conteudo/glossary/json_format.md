---
label: "JSON"
description: "JSON é um formato textual para representar dados estruturados. Pode ser usado em arquivos de configuração, mensagens entre programas e requisições HTTP."
---

::: example
```json
{
  "nome": "Ana",
  "ativo": true,
  "pontos": 12,
  "idiomas": ["pt-BR", "en"],
  "apelido": null
}
```
:::

::: steps
- O exemplo é um objeto. Cada chave tem aspas duplas e está associada a um valor.
- `idiomas` é uma lista de strings. `null` é um valor explícito que pode representar ausência, conforme o significado definido pelo programa.
:::

::: references
- [RFC 8259, sintaxe dos valores JSON](https://www.rfc-editor.org/rfc/rfc8259.html#section-3)
:::

