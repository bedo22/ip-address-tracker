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
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <dt className="text-xs font-bold tracking-[0.1em] text-gray-400 uppercase">{term}</dt>
      <dd className="m-0 text-[26px] leading-[30px] font-medium text-gray-950 md:max-w-[210px]">
        {children}
      </dd>
    </div>
  )
}

export { DescriptionItem }
