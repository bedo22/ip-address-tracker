import * as React from "react"

/**
 * One term/value pair of a description list.
 *
 * Renders the `<dt>`/`<dd>` pair as a fragment on purpose: the parent element
 * must be the `<div>` directly inside the `<dl>` (see App.tsx), otherwise the
 * list semantics fail lint/accessibility checks. Layout (flex column, gap,
 * column padding, separator) lives on that parent, not here.
 */
function DescriptionItem({ term, children }: { term: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <dt className="text-[11px] font-bold tracking-normal text-gray-400 uppercase lg:text-xs lg:tracking-[0.1em]">
        {term}
      </dt>
      <dd className="m-0 text-[20px] leading-[30px] font-medium [overflow-wrap:anywhere] text-gray-950 lg:max-w-[210px] lg:text-[26px]">
        {children}
      </dd>
    </>
  )
}

export { DescriptionItem }
