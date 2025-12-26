"use client"

import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { doctorsApi } from "../../services/doctors.api"
import { appointmentsApi } from "../../services/appointments.api"
import { patientsApi } from "../../services/patients.api"
import { useAuth } from "../../context/AuthContext"
import Button from "../../components/ui/Button"
import Badge from "../../components/ui/Badge"
import {
  ArrowLeft,
  Stethoscope,
  Mail,
  Phone,
  Star,
  Clock,
  DollarSign,
  Award,
  GraduationCap,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  User,
  FileText,
} from "lucide-react"

export default function DoctorDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const isPatient = user?.role === "patient"

  const [doctor, setDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    const loadData = async () => {
      try {
        const [doctorsList, appointmentsList, patientsList] = await Promise.all([
          doctorsApi.list(),
          appointmentsApi.list(),
          patientsApi.list(),
        ])
        const foundDoctor = doctorsList.find((d) => String(d.id) === String(id))
        setDoctor(foundDoctor)
        setAppointments(appointmentsList.filter((a) => String(a.doctorId) === String(id)))
        setPatients(patientsList)
      } catch (error) {
        console.error("Failed to load doctor details:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id])

  const getPatientName = (patientId) => {
    const patient = patients.find((p) => String(p.id) === String(patientId))
    return patient?.name || `Patient #${patientId}`
  }

  const stats = {
    totalAppointments: appointments.length,
    completedAppointments: appointments.filter((a) => a.status === "Completed").length,
    scheduledAppointments: appointments.filter((a) => a.status === "Scheduled").length,
    cancelledAppointments: appointments.filter((a) => a.status === "Cancelled").length,
    uniquePatients: [...new Set(appointments.map((a) => a.patientId))].length,
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-32 skeleton rounded-lg" />
        <div className="h-48 skeleton rounded-3xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  if (!doctor) {
    return (
      <div className="text-center py-16 animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
          <XCircle className="w-10 h-10 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Doctor Not Found</h2>
        <p className="text-muted-foreground mb-6">The doctor you're looking for doesn't exist.</p>
        <Button onClick={() => navigate("/doctors")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Doctors
        </Button>
      </div>
    )
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: User },
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "schedule", label: "Schedule", icon: Clock },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => navigate("/doctors")} className="group">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Doctors
      </Button>

      {/* Doctor Header Card */}
      <div className="relative bg-card rounded-3xl border border-border overflow-hidden shadow-lg">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

        <div className="relative p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-4xl sm:text-5xl font-bold text-white shadow-xl">
                {doctor.name?.charAt(0).toUpperCase()}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-success flex items-center justify-center shadow-lg">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start gap-3 mb-3">
                <h1 className="text-2xl sm:text-3xl font-bold">Dr. {doctor.name}</h1>
                <Badge className="bg-primary/10 text-primary border-primary/20">
                  <Stethoscope className="w-3 h-3 mr-1" />
                  {doctor.specialty}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                {doctor.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4" />
                    {doctor.email}
                  </span>
                )}
                {doctor.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-4 h-4" />
                    {doctor.phone}
                  </span>
                )}
                {doctor.rating && (
                  <span className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    {doctor.rating} Rating
                  </span>
                )}
              </div>

              {doctor.bio && <p className="text-muted-foreground leading-relaxed max-w-2xl">{doctor.bio}</p>}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-4">
                {isPatient && (
                  <Button onClick={() => navigate("/appointments/book")} className="shadow-lg">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book Appointment
                  </Button>
                )}
                {isAdmin && (
                  <Button variant="outline" onClick={() => navigate(`/doctors`)}>
                    <FileText className="w-4 h-4 mr-2" />
                    Edit Doctor
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          icon={Calendar}
          label="Total Appointments"
          value={stats.totalAppointments}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          icon={CheckCircle}
          label="Completed"
          value={stats.completedAppointments}
          color="bg-success/10 text-success"
        />
        <StatCard
          icon={Users}
          label="Unique Patients"
          value={stats.uniquePatients}
          color="bg-blue-500/10 text-blue-500"
        />
        <StatCard
          icon={DollarSign}
          label="Consultation Fee"
          value={doctor.consultationFee ? `${doctor.consultationFee} EGP` : "N/A"}
          color="bg-amber-500/10 text-amber-500"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-muted/50 rounded-2xl overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-background/50"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Professional Info */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                Professional Information
              </h3>
              <div className="space-y-4">
                <InfoRow icon={Stethoscope} label="Specialty" value={doctor.specialty} />
                <InfoRow icon={Clock} label="Experience" value={doctor.experience} />
                <InfoRow icon={GraduationCap} label="Education" value={doctor.education} />
                <InfoRow
                  icon={DollarSign}
                  label="Consultation Fee"
                  value={doctor.consultationFee ? `${doctor.consultationFee} EGP` : "N/A"}
                />
              </div>
            </div>

            {/* Contact & Schedule */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Contact & Schedule
              </h3>
              <div className="space-y-4">
                <InfoRow icon={Mail} label="Email" value={doctor.email} />
                <InfoRow icon={Phone} label="Phone" value={doctor.phone} />
                <InfoRow icon={Clock} label="Working Hours" value={doctor.workingHours} />
                <InfoRow
                  icon={Calendar}
                  label="Available Days"
                  value={doctor.availableDays?.join(", ") || "Not specified"}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "appointments" && (
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Recent Appointments ({appointments.length})
              </h3>
            </div>
            {appointments.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No appointments found</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {appointments.slice(0, 10).map((apt) => (
                  <div key={apt.id} className="p-4 hover:bg-accent/50 transition-colors">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{getPatientName(apt.patientId)}</p>
                          <p className="text-sm text-muted-foreground">
                            {apt.date} at {apt.time}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          apt.status === "Completed"
                            ? "success"
                            : apt.status === "Scheduled"
                              ? "default"
                              : apt.status === "Cancelled"
                                ? "destructive"
                                : "secondary"
                        }
                      >
                        {apt.status}
                      </Badge>
                    </div>
                    {apt.reason && (
                      <p className="text-sm text-muted-foreground mt-2 ml-13 pl-13">
                        <span className="font-medium">Reason:</span> {apt.reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Weekly Schedule
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day) => {
                const isAvailable = doctor.availableDays?.includes(day)
                return (
                  <div
                    key={day}
                    className={`p-4 rounded-xl text-center transition-all ${
                      isAvailable
                        ? "bg-success/10 border-2 border-success/30"
                        : "bg-muted/50 border-2 border-transparent opacity-50"
                    }`}
                  >
                    <p className="text-sm font-medium mb-1">{day.slice(0, 3)}</p>
                    {isAvailable ? (
                      <CheckCircle className="w-5 h-5 mx-auto text-success" />
                    ) : (
                      <XCircle className="w-5 h-5 mx-auto text-muted-foreground" />
                    )}
                  </div>
                )
              })}
            </div>
            {doctor.workingHours && (
              <div className="mt-4 p-4 bg-primary/5 rounded-xl">
                <p className="text-sm">
                  <span className="font-medium">Working Hours:</span> {doctor.workingHours}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-accent/50 rounded-xl">
      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium truncate">{value || "Not specified"}</p>
      </div>
    </div>
  )
}
