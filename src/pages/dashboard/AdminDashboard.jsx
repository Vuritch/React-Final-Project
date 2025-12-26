"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { patientsApi } from "../../services/patients.api"
import { doctorsApi } from "../../services/doctors.api"
import { appointmentsApi } from "../../services/appointments.api"
import { medicalRecordsApi } from "../../services/medicalRecords.api"
import { prescriptionsApi } from "../../services/prescriptions.api"
import StatCard from "../../components/ui/StatCard"
import QuickAction from "../../components/ui/QuickAction"
import Badge from "../../components/ui/Badge"
import Button from "../../components/ui/Button"
import {
  Users,
  Stethoscope,
  Calendar,
  UserPlus,
  CalendarPlus,
  Activity,
  TrendingUp,
  Clock,
  ArrowRight,
  Sparkles,
  Zap,
  FileText,
  Pill,
  CheckCircle,
  XCircle,
} from "lucide-react"

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    appointments: 0,
    records: 0,
    prescriptions: 0,
  })
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [recentAppointments, setRecentAppointments] = useState([])
  const [recentPatients, setRecentPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      patientsApi.list(),
      doctorsApi.list(),
      appointmentsApi.list(),
      medicalRecordsApi.list(),
      prescriptionsApi.list(),
    ]).then(([p, d, a, r, pr]) => {
      setStats({
        patients: p.length,
        doctors: d.length,
        appointments: a.length,
        records: r.length,
        prescriptions: pr.length,
      })
      setPatients(p)
      setDoctors(d)
      setRecentAppointments(a.slice(-5).reverse())
      setRecentPatients(p.slice(-5).reverse())
      setLoading(false)
    })
  }, [])

  const getPatientName = (id) => patients.find((p) => String(p.id) === String(id))?.name || `Patient #${id}`
  const getDoctorName = (id) => doctors.find((d) => String(d.id) === String(id))?.name || `Doctor #${id}`

  // Calculate stats
  const completedAppointments = recentAppointments.filter((a) => a.status === "Completed").length
  const pendingAppointments = recentAppointments.filter((a) => a.status === "Pending").length
  const scheduledAppointments = recentAppointments.filter((a) => a.status === "Scheduled").length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in relative">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl animate-float pointer-events-none" />
        <div
          className="absolute -top-5 left-20 w-20 h-20 bg-success/10 rounded-full blur-2xl animate-float pointer-events-none"
          style={{ animationDelay: "1s" }}
        />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-xl bg-primary/10">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm font-bold text-primary uppercase tracking-wider">Overview</p>
            <Sparkles className="w-4 h-4 text-primary animate-pulse-soft" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold gradient-text">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-3 text-lg">
            Welcome back! Here is what is happening in your clinic today.
          </p>
        </div>
      </div>

      {/* Stats Grid - Enhanced */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        <StatCard
          title="Total Patients"
          value={stats.patients}
          icon={Users}
          trend="up"
          trendValue="+12%"
          color="blue"
          delay={0}
        />
        <StatCard
          title="Active Doctors"
          value={stats.doctors}
          icon={Stethoscope}
          trend="up"
          trendValue="+3"
          color="green"
          delay={100}
        />
        <StatCard
          title="Appointments"
          value={stats.appointments}
          icon={Calendar}
          trend="up"
          trendValue="+8%"
          color="teal"
          delay={200}
        />
        <StatCard title="Medical Records" value={stats.records} icon={FileText} color="orange" delay={300} />
        <StatCard title="Prescriptions" value={stats.prescriptions} icon={Pill} color="purple" delay={400} />
      </div>

      {/* Quick Actions */}
      <div className="animate-slide-in-up" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-warning/10">
              <Zap className="w-5 h-5 text-warning" />
            </div>
            <h2 className="text-xl font-bold">Quick Actions</h2>
          </div>
          <span className="text-xs text-muted-foreground bg-accent px-3 py-1.5 rounded-full">Click to navigate</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <QuickAction icon={UserPlus} label="Add Patient" onClick={() => navigate("/patients")} color="blue" />
          <QuickAction icon={Stethoscope} label="Add Doctor" onClick={() => navigate("/doctors")} color="green" />
          <QuickAction icon={CalendarPlus} label="Schedule" onClick={() => navigate("/appointments")} color="teal" />
          <QuickAction icon={FileText} label="Records" onClick={() => navigate("/medical-records")} color="orange" />
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Appointments */}
        <div className="animate-slide-in-up" style={{ animationDelay: "300ms" }}>
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 shadow-xl overflow-hidden h-full">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-medical-teal to-success" />

            <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-accent/80 to-transparent relative">
              <h2 className="font-bold text-lg flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                Recent Appointments
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {loading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 skeleton rounded-2xl" />
                ))}
              </div>
            ) : recentAppointments.length > 0 ? (
              <div className="divide-y divide-border/50">
                {recentAppointments.map((apt, idx) => (
                  <div
                    key={apt.id}
                    className={`px-6 py-4 flex items-center justify-between hover:bg-accent/30 transition-all duration-300 animate-fade-in group cursor-pointer`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          apt.status === "Completed"
                            ? "bg-success/20"
                            : apt.status === "Cancelled"
                              ? "bg-destructive/20"
                              : apt.status === "Pending"
                                ? "bg-warning/20"
                                : "bg-primary/20"
                        }`}
                      >
                        {apt.status === "Completed" ? (
                          <CheckCircle className="w-5 h-5 text-success" />
                        ) : apt.status === "Cancelled" ? (
                          <XCircle className="w-5 h-5 text-destructive" />
                        ) : (
                          <Clock className={`w-5 h-5 ${apt.status === "Pending" ? "text-warning" : "text-primary"}`} />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                          {getPatientName(apt.patientId)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          with {getDoctorName(apt.doctorId)} - {apt.date}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        apt.status === "Completed"
                          ? "success"
                          : apt.status === "Cancelled"
                            ? "destructive"
                            : apt.status === "Pending"
                              ? "warning"
                              : "default"
                      }
                    >
                      {apt.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No recent appointments</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Patients */}
        <div className="animate-slide-in-up" style={{ animationDelay: "400ms" }}>
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 shadow-xl overflow-hidden h-full">
            <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-success/10 to-transparent">
              <h2 className="font-bold text-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success to-success/80 flex items-center justify-center shadow-lg">
                  <Users className="w-5 h-5 text-white" />
                </div>
                Recent Patients
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/patients")}>
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {loading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 skeleton rounded-2xl" />
                ))}
              </div>
            ) : recentPatients.length > 0 ? (
              <div className="divide-y divide-border/50">
                {recentPatients.map((patient, idx) => (
                  <div
                    key={patient.id}
                    className={`px-6 py-4 flex items-center justify-between hover:bg-accent/30 transition-all duration-300 animate-fade-in group cursor-pointer`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                    onClick={() => navigate(`/patients/${patient.id}`)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                        <span className="font-bold text-primary">{patient.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                          {patient.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {patient.gender}, {patient.age} yrs - {patient.phone}
                        </p>
                      </div>
                    </div>
                    {patient.bloodType && (
                      <Badge variant="outline" className="text-xs">
                        {patient.bloodType}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No patients yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Doctors Overview */}
      <div className="animate-slide-in-up" style={{ animationDelay: "500ms" }}>
        <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 shadow-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-teal-500/10 to-transparent">
            <h2 className="font-bold text-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-500/80 flex items-center justify-center shadow-lg">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              Medical Staff
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate("/doctors")}>
              Manage Doctors
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {doctors.slice(0, 4).map((doctor, idx) => (
                <div
                  key={doctor.id}
                  className="bg-accent/50 rounded-2xl p-4 hover:bg-accent transition-all duration-300 animate-fade-in cursor-pointer group"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-success/20 to-success/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Stethoscope className="w-6 h-6 text-success" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm truncate">{doctor.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{doctor.specialty}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{doctor.experience}</span>
                    {doctor.rating && (
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-yellow-500" />
                        {doctor.rating}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
