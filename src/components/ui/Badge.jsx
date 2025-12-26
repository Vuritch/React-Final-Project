export default function Badge({ variant = "default", size = "default", className = "", children }) {
  const variants = {
    default:
      "bg-gradient-to-r from-primary/15 to-primary/10 text-primary border-primary/20 shadow-sm shadow-primary/10",
    secondary: "bg-secondary text-secondary-foreground border-border",
    success:
      "bg-gradient-to-r from-success/15 to-success/10 text-success border-success/20 shadow-sm shadow-success/10",
    warning:
      "bg-gradient-to-r from-warning/15 to-warning/10 text-warning border-warning/20 shadow-sm shadow-warning/10",
    destructive:
      "bg-gradient-to-r from-destructive/15 to-destructive/10 text-destructive border-destructive/20 shadow-sm shadow-destructive/10",
    outline: "bg-transparent text-foreground border-border hover:bg-accent transition-colors",
  }

  const sizes = {
    sm: "px-2.5 py-0.5 text-xs",
    default: "px-3 py-1 text-xs",
    lg: "px-4 py-1.5 text-sm",
  }

  return (
    <span
      className={`
        inline-flex items-center font-semibold rounded-full border
        transition-all duration-300 hover:scale-105
        ${variants[variant]} ${sizes[size]} ${className}
      `}
    >
      {children}
    </span>
  )
}
