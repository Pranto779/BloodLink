import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-xl border border-input bg-white px-3.5 py-2 text-base shadow-xs transition-all outline-none file:inline-flex file:h-7 file:rounded-md file:border-0 file:bg-red-50 file:px-2 file:text-sm file:font-semibold file:text-red-700 placeholder:text-muted-foreground/80 hover:border-red-200 focus-visible:border-red-500 focus-visible:ring-3 focus-visible:ring-red-500/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-65 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15 md:text-sm dark:bg-card dark:file:bg-red-950/40 dark:file:text-red-300 dark:hover:border-red-900 dark:focus-visible:border-red-500 dark:disabled:bg-muted/70",
        className
      )}
      {...props}
    />
  )
}

export { Input }
