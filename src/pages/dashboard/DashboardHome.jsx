"use client"

import { useAuth } from "../../context/AuthContext"
import AdminDashboard from "./AdminDashboard"
import DoctorDashboard from "./DoctorDashboard"
import PatientDashboard from "./PatientDashboard"
import { Activity } from "lucide-react"

export default function DashboardHome() {
  // useContext - get user from AuthContext
  const { user } = useAuth()

  // Loading state when user is not yet loaded
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px] animate-fade-in">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
            <Activity className="w-8 h-8 text-primary" />
          </div>
          <p className="text-muted-foreground">Loading user data...</p>
        </div>
      </div>
    )
  }

  // Role-based dashboard rendering
  if (user.role === "admin") return <AdminDashboard />
  if (user.role === "doctor") return <DoctorDashboard user={user} />
  return <PatientDashboard user={user} />
}
