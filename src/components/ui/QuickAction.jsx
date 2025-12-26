"use client"

import { ArrowRight, Sparkles } from "lucide-react"

export default function QuickAction({ icon: Icon, label, onClick, color = "blue" }) {
  const colors = {
    blue: {
      bg: "bg-gradient-to-br from-primary/8 via-primary/4 to-transparent",
      hoverBg: "hover:from-primary/15 hover:via-primary/8 hover:to-primary/3",
      icon: "text-primary",
      iconBg: "bg-gradient-to-br from-primary via-primary/90 to-primary/80",
      border: "border-primary/10 hover:border-primary/30",
      glow: "hover:shadow-primary/25",
      ring: "ring-primary/20",
    },
    green: {
      bg: "bg-gradient-to-br from-success/8 via-success/4 to-transparent",
      hoverBg: "hover:from-success/15 hover:via-success/8 hover:to-success/3",
      icon: "text-success",
      iconBg: "bg-gradient-to-br from-success via-success/90 to-success/80",
      border: "border-success/10 hover:border-success/30",
      glow: "hover:shadow-success/25",
      ring: "ring-success/20",
    },
    teal: {
      bg: "bg-gradient-to-br from-medical-teal/8 via-medical-teal/4 to-transparent",
      hoverBg: "hover:from-medical-teal/15 hover:via-medical-teal/8 hover:to-medical-teal/3",
      icon: "text-medical-teal",
      iconBg: "bg-gradient-to-br from-medical-teal via-medical-teal/90 to-medical-teal/80",
      border: "border-medical-teal/10 hover:border-medical-teal/30",
      glow: "hover:shadow-medical-teal/25",
      ring: "ring-medical-teal/20",
    },
    orange: {
      bg: "bg-gradient-to-br from-warning/8 via-warning/4 to-transparent",
      hoverBg: "hover:from-warning/15 hover:via-warning/8 hover:to-warning/3",
      icon: "text-warning",
      iconBg: "bg-gradient-to-br from-warning via-warning/90 to-warning/80",
      border: "border-warning/10 hover:border-warning/30",
      glow: "hover:shadow-warning/25",
      ring: "ring-warning/20",
    },
  }

  const c = colors[color]

  return (
    <button
      onClick={onClick}
      className={`
        flex flex-col items-center gap-4 p-5 sm:p-6 
        rounded-3xl border ${c.border} ${c.bg} ${c.hoverBg}
        transition-all duration-500 hover:shadow-2xl ${c.glow}
        hover:scale-105 hover:-translate-y-2
        active:scale-100 group focus-ring relative overflow-hidden
      `}
    >
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-primary/10 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-150" />
      <div className="absolute -bottom-10 -left-10 w-20 h-20 bg-gradient-to-tr from-primary/10 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-all duration-700" />
      <Sparkles
        className={`absolute top-3 right-3 w-4 h-4 ${c.icon} opacity-0 group-hover:opacity-100 transition-all duration-300 animate-pulse-soft`}
      />

      <div className="relative">
        <div
          className={`absolute inset-0 ${c.iconBg} rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-500 scale-150`}
        />
        <div
          className={`
            w-16 h-16 rounded-2xl ${c.iconBg}
            flex items-center justify-center shadow-xl
            group-hover:scale-110 group-hover:rotate-6 transition-all duration-500
            relative
          `}
        >
          <Icon className="w-8 h-8 text-white" />
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/30 to-transparent" />
        </div>
      </div>

      <div className="flex items-center gap-2 relative z-10">
        <span className={`text-sm font-bold ${c.icon}`}>{label}</span>
        <ArrowRight
          className={`w-4 h-4 ${c.icon} opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300`}
        />
      </div>
    </button>
  )
}
