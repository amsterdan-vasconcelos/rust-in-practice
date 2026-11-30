import { Show } from "solid-js"
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "~/components/ui/pagination"

type LessonLink = {
  href: string
  title: string
  caption: string
}

const lessonLink = "grid h-full w-full content-start justify-start gap-[.38rem] whitespace-normal rounded-[10px] border border-line bg-surface p-[.85rem] leading-[1.35] hover:border-rust-line hover:bg-rust-tint"

export function LessonPagination(props: { previous?: LessonLink; next: LessonLink }) {
  return (
    <Pagination aria-label="Sequência das aulas" class="mt-6">
      <PaginationContent class="w-full list-none items-stretch gap-[.65rem]">
        <Show when={props.previous}>
          {(previous) => (
            <PaginationItem class="min-w-0 flex-1">
              <PaginationLink href={previous().href} size={null} class={lessonLink}>
                <span class="text-sm text-muted">{previous().caption}</span>
                <strong>{previous().title}</strong>
              </PaginationLink>
            </PaginationItem>
          )}
        </Show>
        <PaginationItem class="min-w-0 flex-1">
          <PaginationLink href={props.next.href} size={null} class={lessonLink + " justify-items-end text-right"}>
            <span class="text-sm text-muted">{props.next.caption}</span>
            <strong class="text-rust-deep">{props.next.title}</strong>
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
