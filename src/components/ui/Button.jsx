export default function Button({ className = "", variant = "default", size = "default", ...props }) {
  const base = `
    inline-flex items-center justify-center rounded-2xl font-semibold 
    transition-all duration-300 focus-ring
    disabled:opacity-50 disabled:pointer-events-none
    active:scale-[0.97] relative overflow-hidden
    btn-ripple
  `

  const variants = {
    default: `
      bg-gradient-to-r from-primary via-primary to-primary/90 text-primary-foreground 
      hover:from-primary/90 hover:via-primary/85 hover:to-primary/80 
      shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/35 
      hover:-translate-y-1 hover:scale-[1.02]
      before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/20 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity
    `,
    secondary: `
      bg-secondary text-secondary-foreground hover:bg-accent 
      border border-border hover:border-primary/30
      hover:shadow-lg hover:-translate-y-0.5
    `,
    danger: `
      bg-gradient-to-r from-destructive via-destructive to-destructive/90 text-white 
      hover:from-destructive/90 hover:to-destructive/80 
      shadow-xl shadow-destructive/25 hover:shadow-2xl hover:shadow-destructive/35
      hover:-translate-y-1 hover:scale-[1.02]
    `,
    ghost: "hover:bg-accent text-muted-foreground hover:text-foreground hover:scale-105",
    outline: `
      border-2 border-border bg-transparent hover:bg-accent hover:border-primary/30 text-foreground
      hover:shadow-lg hover:-translate-y-0.5
    `,
    success: `
      bg-gradient-to-r from-success via-success to-success/90 text-white 
      hover:from-success/90 hover:to-success/80 
      shadow-xl shadow-success/25 hover:shadow-2xl hover:shadow-success/35
      hover:-translate-y-1 hover:scale-[1.02]
    `,
  }

  const sizes = {
    sm: "px-4 py-2 text-xs",
    default: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  }

  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />
}
