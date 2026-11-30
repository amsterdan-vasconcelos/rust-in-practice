import alertOctagon from "~/assets/icons/alert-octagon.svg?raw"
import alertTriangle from "~/assets/icons/alert-triangle.svg?raw"
import arrowLeft from "~/assets/icons/arrow-left.svg?raw"
import arrowRight from "~/assets/icons/arrow-right.svg?raw"
import brandGithub from "~/assets/icons/brand-github.svg?raw"
import check from "~/assets/icons/check.svg?raw"
import chevronLeft from "~/assets/icons/chevron-left.svg?raw"
import chevronRight from "~/assets/icons/chevron-right.svg?raw"
import circleCheck from "~/assets/icons/circle-check.svg?raw"
import copy from "~/assets/icons/copy.svg?raw"
import dots from "~/assets/icons/dots.svg?raw"
import infoCircle from "~/assets/icons/info-circle.svg?raw"
import layoutSidebar from "~/assets/icons/layout-sidebar.svg?raw"
import loader2 from "~/assets/icons/loader-2.svg?raw"
import moonStars from "~/assets/icons/moon-stars.svg?raw"
import sunHigh from "~/assets/icons/sun-high.svg?raw"
import x from "~/assets/icons/x.svg?raw"

import { cn } from "~/lib/utils"

const icons = {
  "alert-octagon": alertOctagon,
  "alert-triangle": alertTriangle,
  "arrow-left": arrowLeft,
  "arrow-right": arrowRight,
  "brand-github": brandGithub,
  "check": check,
  "chevron-left": chevronLeft,
  "chevron-right": chevronRight,
  "circle-check": circleCheck,
  "copy": copy,
  "dots": dots,
  "info-circle": infoCircle,
  "layout-sidebar": layoutSidebar,
  "loader-2": loader2,
  "moon-stars": moonStars,
  "sun-high": sunHigh,
  "x": x
}

export function Icon(props: {
  name: keyof typeof icons
  class?: string
  "data-icon"?: "inline-start" | "inline-end"
  "data-slot"?: string
}) {
  return (
    <span
      aria-hidden="true"
      class={cn("pointer-events-none inline-flex size-4 shrink-0", props.class)}
      data-icon={props["data-icon"]}
      data-slot={props["data-slot"]}
      innerHTML={icons[props.name]}
    />
  )
}
