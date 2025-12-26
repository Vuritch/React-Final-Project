"use client"

import { useState, useEffect } from "react"
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"
import { useAuth } from "../../context/AuthContext"
import { useTheme } from "../../context/ThemeContext"
import { appointmentsApi } from "../../services/appointments.api"

export default function PageShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)

  const { user, logout } = useAuth()
  const { dark, toggleTheme } = useTheme()

  useEffect(() => {
    if (user?.role === "doctor" && user?.doctorId) {
      appointmentsApi.list().then((appointments) => {
        const pending = appointments.filter(
          (a) => String(a.doctorId) === String(user.doctorId) && a.status === "Pending",
        ).length
        setPendingCount(pending)
      })
    }
  }, [user])

  return (
    <div className="min-h-screen flex bg-background animate-fade-in relative">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-gradient-to-tr from-success/5 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed inset-y-0 left-0 z-50 lg:relative lg:z-0
        transform transition-transform duration-400 ease-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      >
        <Sidebar user={user} onClose={() => setSidebarOpen(false)} pendingCount={pendingCount} />
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Topbar
          user={user}
          logout={logout}
          dark={dark}
          toggleTheme={toggleTheme}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 md:p-8 overflow-auto animate-slide-in-up">{children}</main>
      </div>
    </div>
  )
}
