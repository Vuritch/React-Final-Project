import { forwardRef } from "react"

const Input = forwardRef(({ className = "", label, error, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-semibold text-foreground mb-2">{label}</label>}
      <div className="relative group">
        <div
          className={`
          absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl 
          opacity-0 group-focus-within:opacity-100 blur transition-opacity duration-300
          ${error ? "from-destructive/20 to-destructive/10 opacity-100" : ""}
        `}
        />
        <input
          ref={ref}
          className={`
            w-full rounded-2xl border bg-background px-4 py-3.5 text-sm
            transition-all duration-300 focus-ring relative
            placeholder:text-muted-foreground/60
            hover:border-primary/30 hover:bg-accent/30
            ${
              error
                ? "border-destructive focus:ring-destructive/30 focus:border-destructive"
                : "border-border focus:border-primary focus:ring-primary/20 focus:bg-background"
            }
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-2 text-xs text-destructive font-medium flex items-center gap-1 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
          {error}
        </p>
      )}
    </div>
  )
})

Input.displayName = "Input"
export default Input
