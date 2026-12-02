import type { JSX } from "@solidjs/web"
import { createContext, useContext } from "solid-js"
import { Badge } from "~/components/ui/badge"
import { Card, CardDescription, CardTitle } from "~/components/ui/card"

type Status = "available" | "coming-soon"
type Content = { children: JSX.Element }

const StatusContext = createContext<() => Status>()

function Root(props: Content & { status: Status }) {
  return (
    <StatusContext value={() => props.status}>
      <Card class={
        "flex h-full flex-col items-start gap-[.65rem] rounded-2xl border p-[1.15rem] text-left select-text sm:min-h-[12.8rem] lg:min-h-[13.6rem] " +
        (props.status === "available" ? "border-rust-line bg-surface ring-0 group-hover:border-rust" : "border-line bg-rust-tint")
      }>
        {props.children}
      </Card>
    </StatusContext>
  )
}

function Header(props: Content) {
  return <div class="flex w-full items-center justify-between gap-[.45rem]">{props.children}</div>
}

function Label(props: Content) {
  return <span class="font-mono text-sm leading-[1.4] font-medium text-rust-deep">{props.children}</span>
}

function StatusBadge() {
  const status = useContext(StatusContext)
  if (!status) throw new Error("CatalogCard.Badge precisa estar dentro de CatalogCard.Root.")

  const available = () => status() === "available"
  return (
    <Badge variant="outline" class={"rounded-md " + (available() ? "text-rust-deep" : "text-muted")}>
      {available() ? "Disponível" : "Em breve"}
    </Badge>
  )
}

function Title(props: Content) {
  return (
    <CardTitle role="heading" aria-level={3} class="mt-[.4rem] font-heading text-[1.4rem] font-bold tracking-[-.04em]">
      {props.children}
    </CardTitle>
  )
}

function Description(props: Content) {
  return <CardDescription class="text-base leading-[1.55] text-muted">{props.children}</CardDescription>
}

function Action(props: Content) {
  return (
    <span class="mt-auto py-1 text-[.9rem] font-[710] text-rust-deep underline underline-offset-[.2em] group-hover:decoration-[.15em]">
      {props.children}
    </span>
  )
}

function Link(props: Content & { href: string }) {
  return (
    <a
      class="group block h-full min-w-0 rounded-2xl select-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      href={props.href}
      draggable="false"
      onClick={(event) => {
        const selection = window.getSelection()
        if (event.detail > 0 && selection && !selection.isCollapsed && selection.containsNode(event.currentTarget, true)) {
          event.preventDefault()
        }
      }}
    >
      {props.children}
    </a>
  )
}

export const CatalogCard = { Root, Header, Label, Badge: StatusBadge, Title, Description, Action, Link }
