import { Card } from "@/components/ui/card"
import { DescriptionItem } from "@/components/ui/description-item"
import type { InfoField } from "@/lib/format-info"

interface InfoCardProps {
  fields: InfoField[]
}

/**
 * Presentational card for the four lookup values. The wrapper `<div>` per
 * field is a direct child of the `<dl>` (valid HTML for `dt`/`dd` pairs);
 * separators are CSS pseudo-elements on fields 2–4 (`info-separator`).
 */
export function InfoCard({ fields }: InfoCardProps) {
  return (
    <Card variant="floating">
      <dl className="flex flex-col gap-4.5 text-center lg:flex-row lg:gap-0 lg:text-left">
        {fields.map((field, index) => (
          <div
            key={field.term}
            className={`flex flex-1 flex-col gap-0.75 lg:gap-3 ${
              index === 1
                ? "info-separator info-separator--left lg:pl-4.25"
                : index === 2
                  ? "info-separator info-separator--center lg:pl-8.25"
                  : index === 3
                    ? "info-separator info-separator--right lg:pl-12.25"
                    : ""
            }`}
          >
            <DescriptionItem term={field.term}>{field.value}</DescriptionItem>
          </div>
        ))}
      </dl>
    </Card>
  )
}
