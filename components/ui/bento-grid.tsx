import { cn } from "@/lib/utils"

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) => {
  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-3", className)}>{children}</div>
  )
}

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
  action,
}: {
  className?: string
  title?: string | React.ReactNode
  description?: string | React.ReactNode
  header?: React.ReactNode
  icon?: React.ReactNode
  action?: React.ReactNode
}) => {
  return (
    <div
      className={cn(
        "group/bento relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-border bg-card p-5 text-card-foreground transition-colors duration-200 hover:border-accent/50",
        className,
      )}
    >
      {header && <div className="relative overflow-hidden rounded-xl">{header}</div>}
      <div className="flex flex-1 flex-col justify-end">
        {icon && (
          <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-secondary text-accent">
            {icon}
          </div>
        )}
        <div className="font-serif text-xl leading-tight tracking-tight">{title}</div>
        <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</div>
      </div>
      {action && <div className="flex items-center">{action}</div>}
    </div>
  )
}
