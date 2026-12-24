import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-base shadow-xs transition-all outline-none placeholder:text-muted-foreground/80 hover:border-red-200 focus-visible:border-red-500 focus-visible:ring-3 focus-visible:ring-red-500/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-65 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15 md:text-sm dark:bg-card dark:hover:border-red-900 dark:disabled:bg-muted/70",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
