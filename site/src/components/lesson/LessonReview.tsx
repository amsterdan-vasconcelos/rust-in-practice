import { createSignal, For, Show } from "solid-js"

export type ReviewQuestion = {
  prompt: string
  options: readonly [string, string, string]
  correct: 0 | 1 | 2
  explanation: string
}

export function LessonReview(props: { questions: readonly ReviewQuestion[] }) {
  return (
    <>
      <p>Escolha uma alternativa por pergunta e confirme para conferir a resposta.</p>
      <div class="grid gap-4">
        <For each={props.questions}>{(question, index) => (
          <ReviewItem question={question} number={index() + 1} />
        )}</For>
      </div>
    </>
  )
}

function ReviewItem(props: { question: ReviewQuestion; number: number }) {
  const [selected, setSelected] = createSignal<number>()
  const [confirmed, setConfirmed] = createSignal(false)

  return (
    <fieldset class="min-w-0 rounded-xl border border-line bg-surface px-4 pb-4 sm:px-5">
      <legend class="max-w-full px-1 font-semibold leading-normal text-ink">
        {props.number}. {props.question.prompt}
      </legend>
      <div class="mt-2 grid gap-1">
        <For each={props.question.options}>{(option, index) => {
          const correct = () => confirmed() && index() === props.question.correct
          const incorrect = () => confirmed() && index() === selected() && !correct()

          return (
            <label
              class={[
                "flex items-start gap-2 rounded-md border px-2 py-1",
                {
                  "border-transparent": !correct() && !incorrect(),
                  "cursor-pointer hover:bg-rust-tint": !confirmed(),
                  "border-green-300 bg-green-50 text-green-950 dark:border-green-800 dark:bg-green-950 dark:text-green-100": correct(),
                  "border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950 dark:text-red-100": incorrect(),
                },
              ]}
            >
              <input
                class="mt-[.4em] size-4 shrink-0 accent-rust focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                type="radio"
                name={`review-${props.number}`}
                checked={selected() === index()}
                disabled={confirmed()}
                onChange={() => setSelected(index())}
              />
              <span>
                {option}
                <Show when={correct()}>
                  <span class="block text-sm font-semibold">Resposta correta</span>
                </Show>
                <Show when={incorrect()}>
                  <span class="block text-sm font-semibold">Sua resposta estava incorreta</span>
                </Show>
              </span>
            </label>
          )
        }}</For>
      </div>
      <button
        class="mt-3 rounded-md border border-rust-deep px-3 py-1.5 font-semibold text-rust-deep enabled:cursor-pointer enabled:hover:bg-rust-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-55"
        type="button"
        disabled={selected() === undefined || confirmed()}
        onClick={() => setConfirmed(true)}
      >
        Confirmar resposta
      </button>
      <div aria-live="polite">
        <Show when={confirmed()}>
          <p class="mt-3 font-semibold">
            {selected() === props.question.correct ? "Você acertou." : "Resposta incorreta."}
          </p>
          <p class="mt-1">{props.question.explanation}</p>
        </Show>
      </div>
    </fieldset>
  )
}
