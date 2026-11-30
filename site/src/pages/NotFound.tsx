import { httpStatus } from "@solidjs/web"
import { Alert, AlertDescription } from "~/components/ui/alert"
import { usePageMetadata } from "../usePageMetadata"

export function NotFound(props: { title: string; href: string; action: string }) {
  httpStatus(404)
  usePageMetadata(props.title + " · Rust em Prática", props.title + " no site Rust em Prática.")

  return (
    <main class="page-width pt-4 pb-[2.4rem] sm:pt-[1.55rem] sm:pb-16" id="conteudo" tabindex="-1">
      <Alert class="max-w-lg">
        <h1 class="text-base">{props.title}</h1>
        <AlertDescription><a class="underline" href={props.href}>{props.action}</a></AlertDescription>
      </Alert>
    </main>
  )
}
