import { forwardRef } from "react"
import { ChevronDown } from "lucide-react"

const Select = forwardRef(({ className = "", label, options = [], placeholder, error, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>}
      <div className="relative">
        <select
          ref={ref}
          className={`
            w-full appearance-none rounded-xl border bg-background px-4 py-2.5 pr-10 text-sm
            transition-all duration-300 focus-ring cursor-pointer
            ${
              error
                ? "border-destructive focus:ring-destructive/50"
                : "border-border focus:border-primary focus:ring-primary/50"
            }
            ${className}
          `}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  )
})

Select.displayName = "Select"
export default Select
