import { ArrowUp, ArrowDown, TrendingUp } from "lucide-react"

export default function StatCard({ title, value, icon: Icon, trend, trendValue, color = "blue", delay = 0 }) {
  const colors = {
    blue: {
      bg: "bg-gradient-to-br from-primary/10 via-primary/5 to-transparent",
      icon: "text-primary",
      iconBg: "bg-gradient-to-br from-primary via-primary/90 to-primary/80",
      glow: "shadow-primary/20",
      border: "border-primary/10 hover:border-primary/30",
      ring: "ring-primary/20",
    },
    green: {
      bg: "bg-gradient-to-br from-success/10 via-success/5 to-transparent",
      icon: "text-success",
      iconBg: "bg-gradient-to-br from-success via-success/90 to-success/80",
      glow: "shadow-success/20",
      border: "border-success/10 hover:border-success/30",
      ring: "ring-success/20",
    },
    teal: {
      bg: "bg-gradient-to-br from-medical-teal/10 via-medical-teal/5 to-transparent",
      icon: "text-medical-teal",
      iconBg: "bg-gradient-to-br from-medical-teal via-medical-teal/90 to-medical-teal/80",
      glow: "shadow-medical-teal/20",
      border: "border-medical-teal/10 hover:border-medical-teal/30",
      ring: "ring-medical-teal/20",
    },
    orange: {
      bg: "bg-gradient-to-br from-warning/10 via-warning/5 to-transparent",
      icon: "text-warning",
      iconBg: "bg-gradient-to-br from-warning via-warning/90 to-warning/80",
      glow: "shadow-warning/20",
      border: "border-warning/10 hover:border-warning/30",
      ring: "ring-warning/20",
    },
  }

  const c = colors[color] || colors.blue
  const isPositive = trend === "up"

  return (
    <div
      className={`
        bg-card rounded-3xl p-5 sm:p-6 border ${c.border}
        shadow-xl ${c.glow} card-hover animate-scale-in
        group relative overflow-hidden transition-all duration-500
      `}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`absolute inset-0 ${c.bg} opacity-60`} />
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-primary/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-primary/5 to-transparent rounded-full translate-y-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="relative">
            <div
              className={`absolute inset-0 ${c.iconBg} rounded-2xl blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-500`}
            />
            <div
              className={`
                w-14 h-14 rounded-2xl ${c.iconBg}
                flex items-center justify-center shadow-xl ${c.glow}
                group-hover:scale-110 group-hover:rotate-6 transition-all duration-500
                relative
              `}
            >
              <Icon className="w-7 h-7 text-white" />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/30 to-transparent" />
            </div>
          </div>
          {trendValue && (
            <div
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold
                ${isPositive ? "bg-success/15 text-success ring-1 ring-success/20" : "bg-destructive/15 text-destructive ring-1 ring-destructive/20"}
                animate-fade-in
              `}
            >
              {isPositive ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />}
              <span>{trendValue}</span>
            </div>
          )}
        </div>

        <div>
          <p className="text-4xl sm:text-5xl font-bold tracking-tight gradient-text">{value}</p>
          <p className="text-sm text-muted-foreground mt-2 font-medium flex items-center gap-2">
            {title}
            <TrendingUp
              className={`w-4 h-4 ${c.icon} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
            />
          </p>
        </div>
      </div>
    </div>
  )
}
