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

export default function Api02Index() {
  return <CourseRedirect href={lessons[0].href} />
}

export function Api02DatabaseRedirect() {
  const location = useLocation()
  const id = location.pathname.replace(/\/$/, "").endsWith("/list-turso") ? "03-list-sqlite" : "08-task-sqlite"
  return <CourseRedirect href={getLessonPage(id).lesson.href} />
}
