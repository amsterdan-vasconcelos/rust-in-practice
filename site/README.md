# Rust em Prática

Site local em SolidJS 2.0 para a trilha de Rust e Axum. A Home está em `/` e as aulas da API 01 estão em `/api-01/`. Cada aula tem um endereço próprio por meio do parâmetro `aula`.

Com Node.js 22.18 ou superior e pnpm, execute dentro de `site/`.

~~~sh
pnpm install --frozen-lockfile
pnpm dev
~~~

Use `pnpm check` para conferir os tipos e `pnpm build` para gerar o site estático em `dist/`.

O conteúdo vem de `api_01/docs/course.json` e `api_01/docs/lessons/`. O script `scripts/sync-course.mjs` prepara os blocos usados pelo site. Para atualizar uma aula, edite o Markdown de origem e reinicie `pnpm dev`. As definições do glossário ficam em `src/glossary.ts`.

## Imagem da Home

A ferramenta de imagens integrada gerou a peça de abertura. O arquivo final é `public/engrenagem-rust.webp`.

> Use case: product-mockup. Asset type: high-end editorial cover image for a website teaching Rust programming, vertical 4:5 composition. Create a realistic studio product photograph of a single big heavy machined steel spur gear lying at a subtle tilt on a matte charcoal black surface, with sophisticated reddish burnt orange iron oxidation and polished silver highlights across the ridges. The inside of the gear is a simple circular hole, teeth clearly mechanical, no exact brand logo. Frame a nearly complete gear, centered slightly above center in the layout, with negative space around it; its lower edge may be partly covered by website caption. Architectural overhead lighting, warm orange edge light from upper left, microtexture visible, quiet dark background #191817 with minimal noise, restrained and beautifully art-directed, rich blacks. Reference visual tone: editorial industrial design and material study. No text, letters, graphic labels, watermarks, other objects, wireframes, sparks, fire or people.
