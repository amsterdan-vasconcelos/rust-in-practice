import { createSignal, For, Show } from 'solid-js'
import './editor.css'

type Snippet = {
  language: string
  code: string
  highlighted: string
}

type EditorFile = Snippet & { path: string; descriptionHtml?: string }

function CopyButton(props: { code: () => string }) {
  const [result, setResult] = createSignal<{ code: string; copied: boolean }>()
  const status = () => {
    const previous = result()
    return previous?.code === props.code() ? previous : undefined
  }

  async function copy() {
    const code = props.code()
    setResult(undefined)
    try {
      await navigator.clipboard.writeText(code)
      setResult({ code, copied: true })
    } catch {
      setResult({ code, copied: false })
    }
  }

  return (
    <div class="editor-copy">
      <button class="editor-copy-button" type="button" onClick={copy}>
        <span class="editor-copy-icon" aria-hidden="true" />
        {status()?.copied ? 'Copiado' : 'Copiar código'}
      </button>
      <span
        class="editor-clipboard-status"
        data-visible={status()?.copied === false ? 'true' : undefined}
        role="status"
      >
        {status()?.copied === true ? 'Código copiado.' : ''}
        {status()?.copied === false ? 'Selecione o código para copiar manualmente.' : ''}
      </span>
    </div>
  )
}

function CodePane(props: Snippet & { label: string }) {
  const lines = () => props.code.replace(/\r?\n$/, '').split(/\r?\n/)

  return (
    <div class="editor-scroll" role="region" aria-label={props.label} tabindex="0">
      <div class="editor-content">
        <div class="editor-lines" aria-hidden="true">
          <For each={lines()}>{(_, index) => <div>{index() + 1}</div>}</For>
        </div>
        <pre>
          <code class={`language-${props.language}`} innerHTML={props.highlighted} />
        </pre>
      </div>
    </div>
  )
}

function fileLabels(files: readonly EditorFile[]) {
  const names = files.map(file => file.path.split('/').at(-1) ?? file.path)
  return files.map((file, index) => {
    const name = names[index]
    return names.indexOf(name) === names.lastIndexOf(name) ? name : file.path
  })
}

export function CodeEditor(props: { files: readonly EditorFile[] }) {
  const [selected, setSelected] = createSignal(0)
  const file = () => props.files[selected()] ?? props.files[0]
  const labels = () => fileLabels(props.files)

  return (
    <figure class="code-editor">
      <figcaption class="editor-header">
        <div class="editor-filename">
          <span class="editor-file-icon" aria-hidden="true">{'{ }'}</span>
          <span>{file()?.path}</span>
        </div>
        <CopyButton code={() => file()?.code ?? ''} />
      </figcaption>
      <Show when={props.files.length > 1}>
        <div class="editor-files" role="group" aria-label="Arquivos do bloco">
          <For each={props.files}>
            {(item, index) => (
              <button
                class="editor-file"
                type="button"
                aria-pressed={index() === selected() ? 'true' : 'false'}
                aria-label={item.path}
                title={item.path}
                onClick={() => setSelected(index())}
              >
                {labels()[index()]}
              </button>
            )}
          </For>
        </div>
      </Show>
      <Show when={file()?.descriptionHtml}>
        {note => <div class="editor-note" innerHTML={note()} />}
      </Show>
      <Show when={file()}>
        {current => (
          <CodePane
            code={current().code}
            highlighted={current().highlighted}
            label={`Código de ${current().path}`}
            language={current().language}
          />
        )}
      </Show>
    </figure>
  )
}

function snippetLabel(language: string) {
  switch (language) {
    case 'bash':
    case 'sh':
    case 'shell':
    case 'zsh':
      return 'Terminal'
    case 'rust':
      return 'Rust'
    case 'text':
    case 'plaintext':
    case '':
      return 'Exemplo'
    default:
      return language.toUpperCase()
  }
}

export function CodeBlock(props: Snippet) {
  const label = () => snippetLabel(props.language)

  return (
    <figure class="code-editor code-snippet">
      <figcaption class="editor-header">
        <div class="editor-filename">
          <span class="editor-file-icon" aria-hidden="true">{label() === 'Terminal' ? '>_' : '{ }'}</span>
          <span>{label()}</span>
        </div>
        <CopyButton code={() => props.code} />
      </figcaption>
      <CodePane code={props.code} highlighted={props.highlighted} label={label()} language={props.language} />
    </figure>
  )
}
