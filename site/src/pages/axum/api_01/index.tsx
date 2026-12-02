import { useLocation, useNavigate } from "@solidjs/router"
import { httpHeader, httpStatus } from "@solidjs/web"
import { onSettled } from "solid-js"
import { getLessonPage, lessons } from "./course"

function CourseRedirect(props: { href: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const destination = props.href + location.search

  httpStatus(302)
  httpHeader("Location", destination)
  onSettled(() => navigate(destination + location.hash, { replace: true }))

  return null
}

export default function Api01Index() {
  return <CourseRedirect href={lessons[0].href} />
}

export function Api01DatabaseRedirect() {
  return <CourseRedirect href={getLessonPage("04-sqlite").lesson.href} />
}
