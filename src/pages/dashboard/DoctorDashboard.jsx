"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { appointmentsApi } from "../../services/appointments.api"
import { patientsApi } from "../../services/patients.api"
import StatCard from "../../components/ui/StatCard"
import QuickAction from "../../components/ui/QuickAction"
import Badge from "../../components/ui/Badge"
import Button from "../../components/ui/Button"
import {
  Calendar,
  CheckCircle,
  Clock,
  Users,
  FileText,
  User,
  AlertCircle,
  Pill,
  Stethoscope,
  ArrowRight,
  Phone,
} from "lucide-react"

export default function DoctorDashboard({ user }) {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [records, setRecords] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      appointmentsApi.list(),
      patientsApi.list(),
      import("../../services/medicalRecords.api").then((m) => m.medicalRecordsApi.list()),
      import("../../services/prescriptions.api").then((m) => m.prescriptionsApi.list()),
    ]).then(([a, p, r, pr]) => {
      setAppointments(a.filter((apt) => String(apt.doctorId) === String(user.doctorId)))
      setPatients(p)
      setRecords(r.filter((rec) => String(rec.doctorId) === String(user.doctorId)))
      setPrescriptions(pr.filter((presc) => String(presc.doctorId) === String(user.doctorId)))
      setLoading(false)
    })
  }, [user.doctorId])

  const completed = appointments.filter((a) => a.status === "Completed").length
  const scheduled = appointments.filter((a) => a.status === "Scheduled").length
  const pending = appointments.filter((a) => a.status === "Pending").length
  const today = new Date().toISOString().split("T")[0]
  const todayAppointments = appointments.filter((a) => a.date === today && a.status !== "Cancelled")
  const pendingAppointments = appointments.filter((a) => a.status === "Pending")

  const getPatientName = (id) => patients.find((p) => String(p.id) === String(id))?.name || `Patient #${id}`

  const myPatientIds = [...new Set(appointments.map((a) => a.patientId))]
  const myPatients = patients.filter((p) => myPatientIds.includes(String(p.id)) || myPatientIds.includes(p.id))

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in relative">
        <div className="absolute -top-4 -left-4 w-24 h-24 bg-success/10 rounded-full blur-2xl" />
        <div className="relative">
          <p className="text-sm font-semibold text-primary mb-1 flex items-center gap-2">
            <Stethoscope className="w-4 h-4" />
            Doctor Portal
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold gradient-text">Welcome, Dr. {user?.name?.split(" ")[0]}</h1>
          <p className="text-muted-foreground mt-2">Manage your appointments and patient care</p>
        </div>
      </div>

      {pending > 0 && (
        <div className="bg-gradient-to-r from-warning/15 to-warning/5 border border-warning/30 rounded-3xl p-5 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-warning/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-warning to-warning/80 flex items-center justify-center shadow-lg shadow-warning/25">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-foreground text-lg">
                {pending} Pending Request{pending > 1 ? "s" : ""}
              </p>
              <p className="text-sm text-muted-foreground mb-4">Patients are waiting for your confirmation</p>
              <Button size="sm" onClick={() => navigate("/appointments")}>
                Review Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
        <StatCard title="Today" value={todayAppointments.length} icon={Calendar} color="blue" delay={0} />
        <StatCard title="Pending" value={pending} icon={Clock} color="orange" delay={100} />
        <StatCard title="Scheduled" value={scheduled} icon={CheckCircle} color="green" delay={200} />
        <StatCard title="Completed" value={completed} icon={CheckCircle} color="teal" delay={300} />
        <StatCard title="My Patients" value={myPatients.length} icon={Users} color="purple" delay={400} />
      </div>

      {/* Quick Actions */}
      <div className="animate-slide-in-up" style={{ animationDelay: "200ms" }}>
        <h2 className="text-xl font-bold mb-5">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <QuickAction icon={Users} label="My Patients" onClick={() => navigate("/patients")} color="blue" />
          <QuickAction icon={Calendar} label="Appointments" onClick={() => navigate("/appointments")} color="green" />
          <QuickAction
            icon={FileText}
            label="Medical Records"
            onClick={() => navigate("/medical-records")}
            color="teal"
          />
          <QuickAction icon={Pill} label="Prescriptions" onClick={() => navigate("/prescriptions")} color="orange" />
        </div>
      </div>

      {pendingAppointments.length > 0 && (
        <div className="animate-slide-in-up" style={{ animationDelay: "250ms" }}>
          <div className="bg-card rounded-3xl border border-border shadow-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-warning/10 to-transparent">
              <h2 className="font-bold text-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-warning to-warning/80 flex items-center justify-center shadow-lg shadow-warning/25">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                Pending Requests
              </h2>
              <Badge variant="warning" size="lg">
                {pendingAppointments.length} waiting
              </Badge>
            </div>
            <div className="divide-y divide-border">
              {pendingAppointments.slice(0, 3).map((apt, idx) => (
                <div
                  key={apt.id}
                  className={`px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-accent/50 transition-all duration-300 animate-fade-in stagger-${idx + 1} group cursor-pointer`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-warning/20 to-warning/10 flex items-center justify-center">
                      <User className="w-7 h-7 text-warning" />
                    </div>
                    <div>
                      <p className="font-bold group-hover:text-primary transition-colors">
                        {getPatientName(apt.patientId)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {apt.date} at {apt.time}
                      </p>
                      {apt.reason && <p className="text-xs text-muted-foreground mt-1">{apt.reason}</p>}
                    </div>
                  </div>
                  <Button size="sm" onClick={() => navigate("/appointments")}>
                    Review
                  </Button>
                </div>
              ))}
            </div>
            {pendingAppointments.length > 3 && (
              <div className="px-6 py-4 bg-accent/30 text-center border-t border-border">
                <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>
                  View all {pendingAppointments.length} requests
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Today's Schedule */}
      <div className="animate-slide-in-up" style={{ animationDelay: "300ms" }}>
        <div className="bg-card rounded-3xl border border-border shadow-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-success/10 to-transparent">
            <h2 className="font-bold text-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success to-success/80 flex items-center justify-center shadow-lg shadow-success/25">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              {"Today's Schedule"}
            </h2>
            <Badge variant="success" size="lg">
              {todayAppointments.length} appointments
            </Badge>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 skeleton rounded-2xl" />
              ))}
            </div>
          ) : todayAppointments.length > 0 ? (
            <div className="divide-y divide-border">
              {todayAppointments.map((apt, idx) => (
                <div
                  key={apt.id}
                  className={`px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-accent/50 transition-all duration-300 animate-fade-in stagger-${idx + 1} group cursor-pointer`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-success/20 to-success/10 flex items-center justify-center">
                      <User className="w-7 h-7 text-success" />
                    </div>
                    <div>
                      <p className="font-bold group-hover:text-primary transition-colors">
                        {getPatientName(apt.patientId)}
                      </p>
                      <p className="text-sm text-muted-foreground">{apt.time || "Time not set"}</p>
                    </div>
                  </div>
                  <Badge
                    variant={apt.status === "Completed" ? "success" : apt.status === "Pending" ? "warning" : "default"}
                    size="lg"
                  >
                    {apt.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium">No appointments scheduled for today</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Enjoy your free time!</p>
            </div>
          )}
        </div>
      </div>

      {/* My Patients */}
      {myPatients.length > 0 && (
        <div className="animate-slide-in-up" style={{ animationDelay: "400ms" }}>
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 shadow-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-primary/10 to-transparent">
              <h2 className="font-bold text-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/25">
                  <Users className="w-5 h-5 text-white" />
                </div>
                My Patients
              </h2>
              <Badge variant="default" size="lg">
                {myPatients.length} patients
              </Badge>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myPatients.slice(0, 6).map((patient, idx) => (
                  <div
                    key={patient.id}
                    className="bg-accent/50 rounded-2xl p-4 hover:bg-accent transition-all duration-300 animate-fade-in cursor-pointer group"
                    style={{ animationDelay: `${idx * 50}ms` }}
                    onClick={() => navigate(`/patients/${patient.id}`)}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <span className="font-bold text-primary text-lg">{patient.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate group-hover:text-primary transition-colors">
                          {patient.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {patient.gender}, {patient.age} years
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3" />
                      {patient.phone}
                    </div>
                    {patient.notes && (
                      <p className="text-xs text-muted-foreground mt-2 bg-background/50 rounded-lg px-2 py-1 truncate">
                        {patient.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              {myPatients.length > 6 && (
                <div className="mt-4 text-center">
                  <Button variant="ghost" size="sm" onClick={() => navigate("/patients")}>
                    View all {myPatients.length} patients
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
