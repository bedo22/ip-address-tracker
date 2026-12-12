import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Separator as SeparatorPrimitive } from "radix-ui"

const separatorVariants = cva(
  "shrink-0 data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
  {
    variants: {
      tone: {
        default: "bg-border",
        separator: "bg-separator",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
)

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  tone,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & VariantProps<typeof separatorVariants>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(separatorVariants({ tone }), className)}
      {...props}
    />
  )
}

export { Separator }
