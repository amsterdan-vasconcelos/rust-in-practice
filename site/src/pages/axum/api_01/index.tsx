import { useNavigate } from "@solidjs/router"
import { httpHeader, httpStatus } from "@solidjs/web"
import { onSettled } from "solid-js"

const destination = "/api-01/project"

export default function Api01Index() {
  const navigate = useNavigate()

  httpStatus(302)
  httpHeader("Location", destination)
  onSettled(() => navigate(destination, { replace: true }))

  return null
}
