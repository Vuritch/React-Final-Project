export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      {Icon && (
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center mb-5 relative">
          <div className="absolute inset-0 rounded-3xl bg-primary/5 animate-pulse-soft" />
          <Icon className="w-10 h-10 text-muted-foreground relative z-10" />
        </div>
      )}
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      {description && <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>}
      {action}
    </div>
  )
}
