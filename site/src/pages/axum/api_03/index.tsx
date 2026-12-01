import { useNavigate } from "@solidjs/router"
import { httpHeader, httpStatus } from "@solidjs/web"
import { onSettled } from "solid-js"
import { lessons } from "./course"

const destination = lessons[0].href

export default function Api03Index() {
  const navigate = useNavigate()

  httpStatus(302)
  httpHeader("Location", destination)
  onSettled(() => navigate(destination, { replace: true }))

  return null
}
