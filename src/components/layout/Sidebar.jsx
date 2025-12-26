"use client"

import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  X,
  FileText,
  Pill,
  User,
  CalendarPlus,
  Heart,
  Sparkles,
  ChevronRight,
  Bell,
} from "lucide-react"

function LinkItem({ to, children, icon: Icon, onClick, badge }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-medium transition-all duration-300 group relative overflow-hidden ${
          isActive
            ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-xl shadow-primary/25"
            : "text-muted-foreground hover:bg-accent hover:text-foreground hover:translate-x-1"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <div
              className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/10 animate-shimmer"
              style={{ backgroundSize: "200% 100%" }}
            />
          )}
          <div
            className={`
            w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 relative z-10
            ${isActive ? "bg-white/20" : "bg-primary/10 group-hover:bg-primary/20 group-hover:scale-110"}
          `}
          >
            <Icon className={`w-4.5 h-4.5 transition-all duration-300 ${isActive ? "text-white" : "text-primary"}`} />
          </div>
          <span className="flex-1 relative z-10">{children}</span>
          {badge && (
            <span className="px-2.5 py-1 text-xs rounded-full bg-warning text-warning-foreground font-bold shadow-lg shadow-warning/25 animate-pulse-soft relative z-10">
              {badge}
            </span>
          )}
          <ChevronRight
            className={`w-4 h-4 transition-all duration-300 relative z-10 ${
              isActive
                ? "text-white/70 opacity-100"
                : "text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
            }`}
          />
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar({ user, onClose, pendingCount = 0 }) {
  const isAdmin = user?.role === "admin"
  const isDoctor = user?.role === "doctor"
  const isPatient = user?.role === "patient"

  return (
    <aside className="w-72 h-screen bg-card/80 backdrop-blur-2xl border-r border-border flex flex-col animate-slide-in-left relative overflow-hidden">
      <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-success/10 rounded-full blur-3xl pointer-events-none" />

      {/* Logo Header */}
      <div className="p-6 border-b border-border relative">
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary via-primary to-medical-teal flex items-center justify-center shadow-xl shadow-primary/30 animate-glow relative">
              <Heart className="w-6 h-6 text-primary-foreground animate-heartbeat" />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">MediCare</h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-primary animate-pulse-soft" />
                Healthcare Excellence
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl hover:bg-accent lg:hidden transition-all duration-300 hover:rotate-90 hover:scale-110"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto relative z-10">
        <p className="px-4 py-3 text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
          <span className="w-8 h-px bg-gradient-to-r from-primary to-transparent" />
          Main Menu
        </p>

        <LinkItem to="/" icon={LayoutDashboard} onClick={onClose}>
          Dashboard
        </LinkItem>

        {(isAdmin || isDoctor) && (
          <LinkItem to="/patients" icon={Users} onClick={onClose}>
            Patients
          </LinkItem>
        )}

        {isAdmin && (
          <LinkItem to="/doctors" icon={Stethoscope} onClick={onClose}>
            Doctors
          </LinkItem>
        )}

        <LinkItem
          to="/appointments"
          icon={Calendar}
          onClick={onClose}
          badge={isDoctor && pendingCount > 0 ? pendingCount : null}
        >
          Appointments
        </LinkItem>

        {isPatient && (
          <LinkItem to="/appointments/book" icon={CalendarPlus} onClick={onClose}>
            Book Appointment
          </LinkItem>
        )}

        <p className="px-4 py-3 mt-6 text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
          <span className="w-8 h-px bg-gradient-to-r from-primary to-transparent" />
          Records
        </p>

        <LinkItem to="/medical-records" icon={FileText} onClick={onClose}>
          Medical Records
        </LinkItem>

        <LinkItem to="/prescriptions" icon={Pill} onClick={onClose}>
          Prescriptions
        </LinkItem>

        <p className="px-4 py-3 mt-6 text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
          <span className="w-8 h-px bg-gradient-to-r from-primary to-transparent" />
          Account
        </p>

        <LinkItem to="/notifications" icon={Bell} onClick={onClose}>
          Notifications
        </LinkItem>

        <LinkItem to="/profile" icon={User} onClick={onClose}>
          My Profile
        </LinkItem>
      </nav>

      <div className="p-4 border-t border-border relative z-10">
        <div className="p-4 rounded-2xl bg-gradient-to-br from-accent to-accent/50 border border-primary/10 relative overflow-hidden group transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
          <div className="absolute inset-0 pattern-grid opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="flex items-center gap-3 relative z-10">
            <div className="relative">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary to-success animate-spin-slow opacity-50 blur-sm" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-bold text-lg shadow-lg relative">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse-soft shadow-lg shadow-success/50" />
                {user?.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
