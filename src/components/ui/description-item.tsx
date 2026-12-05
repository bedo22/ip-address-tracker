import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * One term/value pair of a description list.
 *
 * Renders as `<dt>`/`<dd>`, so a set of them inside `<dl>` reads as a
 * definition list to assistive technology and stays readable with CSS off.
 * The browser's default `dd` indent is removed here rather than at call sites.
 */
function DescriptionItem({
  term,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { term: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1", className)} {...props}>
      <dt className="text-muted-foreground text-xs font-bold tracking-wider uppercase">{term}</dt>
      <dd className="text-foreground m-0 text-xl font-medium">{children}</dd>
    </div>
  )
}

export { DescriptionItem }
