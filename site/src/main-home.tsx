import { For } from "solid-js"
import { render } from "@solidjs/web"
import { SiteFrame } from "./SiteFrame"
import "./styles.css"

const laterApis = [
  { id: "02", title: "Listas e tarefas", description: "Relacione listas e tarefas, modele valores com newtypes e pagine as consultas." },
  { id: "03", title: "Autenticação e configuração", description: "Cadastre usuários, proteja as rotas com JWT e isole os dados por conta." },
  { id: "04", title: "Desempenho do banco", description: "Use benchmarks para medir os custos das conexões e operações no Turso." },
]

function Home() {
  return (
    <SiteFrame page="home">
      <main id="conteudo" tabindex="-1" class="home-main">
        <section class="hero container" aria-labelledby="home-title">
          <div class="hero-copy">
            <p class="eyebrow hero-eyebrow">Curso prático de back-end</p>
            <h1 id="home-title">Aprenda Rust <span>criando APIs.</span></h1>
            <p class="hero-description">
              Construa quatro APIs com Rust e Axum. Comece pelas regras de domínio, teste cada etapa e chegue ao primeiro endpoint com um banco de verdade.
            </p>
            <div class="hero-actions">
              <a class="button button-primary" href="/api-01/">Começar pela API 01</a>
              <a class="button button-secondary" href="#trilhas">Ver as trilhas</a>
            </div>
            <p class="hero-facts"><strong>API 01</strong><span aria-hidden="true">/</span> 11 aulas <span aria-hidden="true">·</span> 57 testes</p>
          </div>
          <div class="hero-visual">
            <img src="/engrenagem-rust.webp" alt="" width="1060" height="1325" fetchpriority="high" />
            <div class="hero-sample" aria-hidden="true">
              <div class="sample-heading"><span class="sample-dot"></span> main.rs</div>
              <pre><code><span class="sample-keyword">fn</span> <span class="sample-symbol">main</span>() {"{"}{"\n"}{"    "}<span class="sample-macro">println!</span>(<span class="sample-string">"Hello, world!"</span>);{"\n"}{"}"}</code></pre>
            </div>
          </div>
        </section>

        <section class="curriculum-section" id="trilhas" aria-labelledby="curriculum-title">
          <div class="container">
            <div class="section-heading">
              <h2 id="curriculum-title">As quatro APIs</h2>
              <p>Cada API começa em um projeto novo. As anteriores dão a base para entender o que entra em cada etapa.</p>
            </div>
            <div class="curriculum-grid">
              <article class="api-card api-card-active">
                <div class="card-top">
                  <span class="api-number">API 01</span>
                  <span class="api-status">Disponível</span>
                </div>
                <h3>API de tarefas</h3>
                <p>Implemente o CRUD de tarefas com Axum puro e Turso local. Teste domínio, aplicação, banco e HTTP durante a construção.</p>
                <a class="text-action" href="/api-01/">Abrir a API 01</a>
              </article>
              <For each={laterApis}>{(api) => (
                <article class="api-card">
                  <div class="card-top">
                    <span class="api-number">API {api.id}</span>
                    <span class="api-status">Em breve</span>
                  </div>
                  <h3>{api.title}</h3>
                  <p>{api.description}</p>
                </article>
              )}</For>
            </div>
          </div>
        </section>
      </main>
    </SiteFrame>
  )
}

render(() => <Home />, document.getElementById("app")!)
