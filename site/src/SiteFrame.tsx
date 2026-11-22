import type { JSX } from "@solidjs/web"

const sourceUrl = "https://github.com/amsterdan-vasconcelos/learn-apis-axum"

export function SiteFrame(props: { page: "home" | "api-01"; children: JSX.Element }) {
  return (
    <>
      <a class="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <header class="site-header">
        <div class="container header-inner">
          <a class="brand" href="/">
            <span class="brand-mark" aria-hidden="true">{">_"}</span>
            <span>Rust em Prática<span class="brand-period">.</span></span>
          </a>
          <nav class="site-nav" aria-label="Menu principal">
            <a href="/" aria-current={props.page === "home" ? "page" : undefined}>Início</a>
            <a href="/api-01/" aria-current={props.page === "api-01" ? "page" : undefined}>API 01</a>
          </nav>
          <a class="header-source" href={sourceUrl}>GitHub</a>
        </div>
      </header>
      {props.children}
      <footer class="site-footer">
        <div class="container footer-inner">
          <a class="brand" href="/">
            <span class="brand-mark" aria-hidden="true">{">_"}</span>
            <span>Rust em Prática<span class="brand-period">.</span></span>
          </a>
          <a href={sourceUrl}>Código do projeto no GitHub</a>
        </div>
      </footer>
    </>
  )
}
