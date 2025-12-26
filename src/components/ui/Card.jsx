export function Card({ className = "", hover = false, children, ...props }) {
  return (
    <div
      className={`
        bg-card rounded-3xl border border-border shadow-xl
        relative overflow-hidden
        ${hover ? "card-hover cursor-pointer" : ""}
        ${className}
      `}
      {...props}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-medical-teal to-success opacity-50" />
      {children}
    </div>
  )
}

export function CardHeader({ className = "", children }) {
  return (
    <div className={`px-6 py-5 border-b border-border bg-gradient-to-r from-accent/50 to-transparent ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ className = "", children }) {
  return <h3 className={`text-lg font-bold ${className}`}>{children}</h3>
}

export function CardDescription({ className = "", children }) {
  return <p className={`text-sm text-muted-foreground mt-1 ${className}`}>{children}</p>
}

export function CardContent({ className = "", children }) {
  return <div className={`p-6 ${className}`}>{children}</div>
}

export function CardFooter({ className = "", children }) {
  return <div className={`px-6 py-4 border-t border-border bg-accent/30 ${className}`}>{children}</div>
}
