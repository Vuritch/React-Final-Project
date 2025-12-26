"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { appointmentsApi } from "../../services/appointments.api"
import { doctorsApi } from "../../services/doctors.api"
import { prescriptionsApi } from "../../services/prescriptions.api"
import { medicalRecordsApi } from "../../services/medicalRecords.api"
import StatCard from "../../components/ui/StatCard"
import QuickAction from "../../components/ui/QuickAction"
import Badge from "../../components/ui/Badge"
import Button from "../../components/ui/Button"
import {
  Calendar,
  CheckCircle,
  Clock,
  CalendarPlus,
  FileText,
  Stethoscope,
  Pill,
  Heart,
  ArrowRight,
  Activity,
} from "lucide-react"

export default function PatientDashboard({ user }) {
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([appointmentsApi.list(), doctorsApi.list(), prescriptionsApi.list(), medicalRecordsApi.list()]).then(
      ([a, d, p, r]) => {
        setAppointments(a.filter((apt) => String(apt.patientId) === String(user.patientId)))
        setDoctors(d)
        setPrescriptions(p.filter((pr) => String(pr.patientId) === String(user.patientId)))
        setRecords(r.filter((rec) => String(rec.patientId) === String(user.patientId)))
        setLoading(false)
      },
    )
  }, [user.patientId])

  const completed = appointments.filter((a) => a.status === "Completed").length
  const upcoming = appointments.filter((a) => a.status === "Scheduled").length
  const pending = appointments.filter((a) => a.status === "Pending").length
  const upcomingList = appointments.filter((a) => a.status === "Scheduled" || a.status === "Pending")
  const activePrescriptions = prescriptions.filter((p) => p.status === "Active").length

  const getDoctorName = (id) => doctors.find((d) => String(d.id) === String(id))?.name || `Doctor #${id}`

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in relative">
        <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
        <div className="relative">
          <p className="text-sm font-semibold text-primary mb-1 flex items-center gap-2">
            <Heart className="w-4 h-4" />
            Patient Portal
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold gradient-text">Hello, {user?.name?.split(" ")[0]}!</h1>
          <p className="text-muted-foreground mt-2">Track your health journey and manage appointments</p>
        </div>
      </div>

      {/* Health Summary Card */}
      <div className="bg-gradient-to-r from-primary/10 via-medical-teal/10 to-success/10 rounded-3xl p-6 border border-border/50 animate-fade-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-medical-teal flex items-center justify-center shadow-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Health Summary</h3>
            <p className="text-sm text-muted-foreground">Your health at a glance</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-background/50 rounded-2xl p-4 text-center">
            <Calendar className="w-6 h-6 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{appointments.length}</p>
            <p className="text-xs text-muted-foreground">Total Visits</p>
          </div>
          <div className="bg-background/50 rounded-2xl p-4 text-center">
            <FileText className="w-6 h-6 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">{records.length}</p>
            <p className="text-xs text-muted-foreground">Medical Records</p>
          </div>
          <div className="bg-background/50 rounded-2xl p-4 text-center">
            <Pill className="w-6 h-6 mx-auto mb-2 text-orange-500" />
            <p className="text-2xl font-bold">{prescriptions.length}</p>
            <p className="text-xs text-muted-foreground">Prescriptions</p>
          </div>
          <div className="bg-background/50 rounded-2xl p-4 text-center">
            <CheckCircle className="w-6 h-6 mx-auto mb-2 text-success" />
            <p className="text-2xl font-bold">{completed}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard title="Upcoming" value={upcoming} icon={Clock} color="blue" delay={0} />
        <StatCard title="Pending" value={pending} icon={Calendar} color="orange" delay={100} />
        <StatCard title="Completed" value={completed} icon={CheckCircle} color="green" delay={200} />
        <StatCard title="Active Rx" value={activePrescriptions} icon={Pill} color="teal" delay={300} />
      </div>

      {/* Quick Actions */}
      <div className="animate-slide-in-up" style={{ animationDelay: "200ms" }}>
        <h2 className="text-xl font-bold mb-5">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <QuickAction
            icon={CalendarPlus}
            label="Book Appointment"
            onClick={() => navigate("/appointments/book")}
            color="blue"
          />
          <QuickAction
            icon={Calendar}
            label="My Appointments"
            onClick={() => navigate("/appointments")}
            color="green"
          />
          <QuickAction
            icon={FileText}
            label="Medical Records"
            onClick={() => navigate("/medical-records")}
            color="teal"
          />
          <QuickAction icon={Pill} label="Prescriptions" onClick={() => navigate("/prescriptions")} color="orange" />
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="animate-slide-in-up" style={{ animationDelay: "300ms" }}>
        <div className="bg-card rounded-3xl border border-border shadow-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-primary/10 to-transparent">
            <h2 className="font-bold text-lg flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/25">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              Upcoming Appointments
            </h2>
            <Badge variant="default" size="lg">
              {upcomingList.length} scheduled
            </Badge>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 skeleton rounded-2xl" />
              ))}
            </div>
          ) : upcomingList.length > 0 ? (
            <div className="divide-y divide-border">
              {upcomingList.slice(0, 3).map((apt, idx) => (
                <div
                  key={apt.id}
                  className={`px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-accent/50 transition-all duration-300 animate-fade-in stagger-${idx + 1} group cursor-pointer`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center ${apt.status === "Pending" ? "bg-gradient-to-br from-warning/20 to-warning/10" : "bg-gradient-to-br from-primary/20 to-primary/10"}`}
                    >
                      <Stethoscope
                        className={`w-7 h-7 ${apt.status === "Pending" ? "text-warning" : "text-primary"}`}
                      />
                    </div>
                    <div>
                      <p className="font-bold group-hover:text-primary transition-colors">
                        {getDoctorName(apt.doctorId)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {apt.date} at {apt.time}
                      </p>
                      {apt.reason && <p className="text-xs text-muted-foreground mt-1">{apt.reason}</p>}
                    </div>
                  </div>
                  <Badge variant={apt.status === "Pending" ? "warning" : "default"} size="lg">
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
              <p className="font-medium text-muted-foreground mb-4">No upcoming appointments</p>
              <Button onClick={() => navigate("/appointments/book")}>
                Book Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {upcomingList.length > 3 && (
            <div className="px-6 py-4 bg-accent/30 text-center border-t border-border">
              <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>
                View all appointments
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Active Prescriptions Preview */}
      {prescriptions.length > 0 && (
        <div className="animate-slide-in-up" style={{ animationDelay: "400ms" }}>
          <div className="bg-card rounded-3xl border border-border shadow-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-success/10 to-transparent">
              <h2 className="font-bold text-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success to-success/80 flex items-center justify-center shadow-lg shadow-success/25">
                  <Pill className="w-5 h-5 text-white" />
                </div>
                Active Prescriptions
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/prescriptions")}>
                View All
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
            <div className="divide-y divide-border">
              {prescriptions
                .filter((p) => p.status === "Active")
                .slice(0, 2)
                .map((rx, idx) => (
                  <div key={rx.id} className={`px-6 py-5 animate-fade-in stagger-${idx + 1}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Prescribed by{" "}
                          <span className="font-semibold text-foreground">{getDoctorName(rx.doctorId)}</span> on{" "}
                          {rx.date}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {rx.medications?.slice(0, 3).map((med, i) => (
                            <Badge key={i} variant="outline" size="lg">
                              {med.name}
                            </Badge>
                          ))}
                          {rx.medications?.length > 3 && (
                            <Badge variant="secondary">+{rx.medications.length - 3} more</Badge>
                          )}
                        </div>
                      </div>
                      <Badge variant="success" size="lg">
                        Active
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Medical Records */}
      {records.length > 0 && (
        <div className="animate-slide-in-up" style={{ animationDelay: "500ms" }}>
          <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 shadow-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-gradient-to-r from-blue-500/10 to-transparent">
              <h2 className="font-bold text-lg flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-500/80 flex items-center justify-center shadow-lg">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                Recent Medical Records
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/medical-records")}>
                View All
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
            <div className="divide-y divide-border/50">
              {records.slice(0, 3).map((record, idx) => (
                <div
                  key={record.id}
                  className={`px-6 py-5 hover:bg-accent/30 transition-all duration-300 animate-fade-in`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">{record.date}</Badge>
                        <span className="text-sm text-muted-foreground">by {getDoctorName(record.doctorId)}</span>
                      </div>
                      <p className="font-semibold">{record.diagnosis}</p>
                      {record.symptoms && (
                        <p className="text-sm text-muted-foreground mt-1">Symptoms: {record.symptoms}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
