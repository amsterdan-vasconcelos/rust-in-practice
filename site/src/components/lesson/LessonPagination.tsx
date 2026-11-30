import { Button } from "@ui-sdk/solid/button"
import {
  Pagination,
  PaginationItem,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/solid/pagination"
import { Show } from "solid-js"

type LessonLink = {
  href: string
  title: string
  caption: string
}

const lessonLink = "grid h-full w-full content-start gap-[.38rem] rounded-[10px] border border-line bg-surface p-[.85rem] leading-[1.35] hover:border-rust-line hover:bg-rust-tint"

export function LessonPagination(props: {
  page: number
  pageCount: number
  getHref: (page: number) => string
  previous?: LessonLink
  next: LessonLink
}) {
  return (
    <Pagination
      aria-label="Sequência das aulas"
      page={props.page}
      pageCount={props.pageCount}
      getHref={props.getHref}
    >
      <PaginationList class="mt-6 flex list-none gap-[.65rem]">
        <Show when={props.previous}>
          {(previous) => (
            <PaginationItem class="min-w-0 flex-1">
              <PaginationPrevious class={lessonLink}>
                <span class="text-sm text-muted">{previous().caption}</span>
                <strong>{previous().title}</strong>
              </PaginationPrevious>
            </PaginationItem>
          )}
        </Show>
        <PaginationItem class="min-w-0 flex-1">
          <Show when={props.page < props.pageCount} fallback={
            <Button
              class={lessonLink + " text-right"}
              render={(linkProps) => <a {...linkProps} href={props.next.href} />}
            >
              <span class="text-sm text-muted">{props.next.caption}</span>
              <strong class="text-rust-deep">{props.next.title}</strong>
            </Button>
          }>
            <PaginationNext class={lessonLink + " text-right"}>
              <span class="text-sm text-muted">{props.next.caption}</span>
              <strong class="text-rust-deep">{props.next.title}</strong>
            </PaginationNext>
          </Show>
        </PaginationItem>
      </PaginationList>
    </Pagination>
  )
}
