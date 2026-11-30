import { HydrationScript, type JSX } from "@solidjs/web"
import { themeBootstrap } from "./theme"

export default function Document(props: { children: JSX.Element }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f9f7f4" />
        <script innerHTML={themeBootstrap} />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  )
}
