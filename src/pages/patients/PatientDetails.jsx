"use client"

import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { patientsApi } from "../../services/patients.api"
import { appointmentsApi } from "../../services/appointments.api"
import { medicalRecordsApi } from "../../services/medicalRecords.api"
import { prescriptionsApi } from "../../services/prescriptions.api"
import { doctorsApi } from "../../services/doctors.api"
import Button from "../../components/ui/Button"
import Badge from "../../components/ui/Badge"
import {
  User,
  Phone,
  Calendar,
  FileText,
  ArrowLeft,
  MapPin,
  Droplet,
  AlertTriangle,
  Mail,
  Clock,
  Pill,
  CheckCircle,
  XCircle,
} from "lucide-react"

export default function PatientDetails() {
  const { id } = useParams()
  const [patient, setPatient] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [medicalRecords, setMedicalRecords] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    const loadData = async () => {
      try {
        const [patientData, appointmentsData, recordsData, prescriptionsData, doctorsData] = await Promise.all([
          patientsApi.get(id),
          appointmentsApi.list(),
          medicalRecordsApi.list(),
          prescriptionsApi.list(),
          doctorsApi.list(),
        ])
        setPatient(patientData)
        setAppointments(appointmentsData.filter((a) => String(a.patientId) === String(id)))
        setMedicalRecords(recordsData.filter((r) => String(r.patientId) === String(id)))
        setPrescriptions(prescriptionsData.filter((p) => String(p.patientId) === String(id)))
        setDoctors(doctorsData)
      } catch (error) {
        console.error("Failed to load patient data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id])

  const getDoctorName = (doctorId) => {
    const doctor = doctors.find((d) => String(d.id) === String(doctorId))
    return doctor?.name || "Unknown Doctor"
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-48 skeleton rounded-lg" />
        <div className="bg-card rounded-3xl border border-border p-8">
          <div className="h-48 skeleton rounded-2xl" />
        </div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 p-8 text-center animate-fade-in">
        <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-lg font-semibold mb-2">Patient Not Found</h2>
        <p className="text-sm text-muted-foreground mb-4">The patient you are looking for does not exist.</p>
        <Link to="/patients">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Patients
          </Button>
        </Link>
      </div>
    )
  }

  const completedAppointments = appointments.filter((a) => a.status === "Completed").length
  const scheduledAppointments = appointments.filter((a) => a.status === "Scheduled").length
  const activePrescriptions = prescriptions.filter((p) => p.status === "Active").length

  const tabs = [
    { id: "overview", label: "Overview", icon: User },
    { id: "appointments", label: "Appointments", icon: Calendar },
    { id: "records", label: "Medical Records", icon: FileText },
    { id: "prescriptions", label: "Prescriptions", icon: Pill },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back button */}
      <Link to="/patients">
        <Button variant="ghost" size="sm" className="group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Patients
        </Button>
      </Link>

      {/* Patient Header Card */}
      <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 overflow-hidden shadow-xl">
        {/* Cover */}
        <div className="h-32 bg-gradient-to-r from-primary via-primary/80 to-medical-green relative overflow-hidden">
          <div className="absolute inset-0 pattern-dots opacity-20" />
        </div>

        {/* Profile Info */}
        <div className="px-6 sm:px-8 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-12 mb-6">
            <div className="w-24 h-24 rounded-3xl bg-background border-4 border-background flex items-center justify-center text-3xl font-bold text-primary shadow-xl">
              {patient.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{patient.name}</h1>
                {patient.bloodType && (
                  <Badge variant="outline">
                    <Droplet className="w-3 h-3 mr-1 text-red-500" />
                    {patient.bloodType}
                  </Badge>
                )}
                {patient.allergies && (
                  <Badge variant="destructive">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Has Allergies
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground mt-1">Patient ID: #{patient.id}</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-accent/50 rounded-2xl p-4 text-center">
              <Calendar className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{appointments.length}</p>
              <p className="text-xs text-muted-foreground">Total Visits</p>
            </div>
            <div className="bg-accent/50 rounded-2xl p-4 text-center">
              <CheckCircle className="w-6 h-6 mx-auto mb-2 text-success" />
              <p className="text-2xl font-bold">{completedAppointments}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div className="bg-accent/50 rounded-2xl p-4 text-center">
              <FileText className="w-6 h-6 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{medicalRecords.length}</p>
              <p className="text-xs text-muted-foreground">Records</p>
            </div>
            <div className="bg-accent/50 rounded-2xl p-4 text-center">
              <Pill className="w-6 h-6 mx-auto mb-2 text-orange-500" />
              <p className="text-2xl font-bold">{activePrescriptions}</p>
              <p className="text-xs text-muted-foreground">Active Rx</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                  activeTab === tab.id ? "bg-primary text-primary-foreground shadow-lg" : "bg-accent/50 hover:bg-accent"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 p-6 sm:p-8 shadow-xl">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Patient Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <InfoCard icon={User} label="Gender" value={patient.gender} />
              <InfoCard icon={Calendar} label="Age" value={`${patient.age} years old`} />
              <InfoCard icon={Phone} label="Phone" value={patient.phone} />
              <InfoCard icon={Mail} label="Email" value={patient.email || "Not provided"} />
              <InfoCard icon={Droplet} label="Blood Type" value={patient.bloodType || "Not specified"} />
              <InfoCard icon={Phone} label="Emergency Contact" value={patient.emergencyContact || "Not provided"} />
            </div>

            {patient.address && (
              <div className="bg-accent/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm font-medium">Address</span>
                </div>
                <p>{patient.address}</p>
              </div>
            )}

            {patient.allergies && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-destructive mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-sm font-medium">Allergies</span>
                </div>
                <p className="text-destructive">{patient.allergies}</p>
              </div>
            )}

            {patient.notes && (
              <div className="bg-accent/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">Medical Notes</span>
                </div>
                <p>{patient.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* Appointments Tab */}
        {activeTab === "appointments" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Appointment History ({appointments.length})
            </h2>

            {appointments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No appointments found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((apt, idx) => (
                  <div
                    key={apt.id}
                    className="bg-accent/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          apt.status === "Completed"
                            ? "bg-success/20"
                            : apt.status === "Scheduled"
                              ? "bg-primary/20"
                              : apt.status === "Cancelled"
                                ? "bg-destructive/20"
                                : "bg-yellow-500/20"
                        }`}
                      >
                        {apt.status === "Completed" ? (
                          <CheckCircle className="w-5 h-5 text-success" />
                        ) : apt.status === "Cancelled" ? (
                          <XCircle className="w-5 h-5 text-destructive" />
                        ) : (
                          <Clock className="w-5 h-5 text-primary" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{getDoctorName(apt.doctorId)}</p>
                        <p className="text-sm text-muted-foreground">
                          {apt.date} at {apt.time}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          apt.status === "Completed"
                            ? "success"
                            : apt.status === "Cancelled"
                              ? "destructive"
                              : apt.status === "Scheduled"
                                ? "default"
                                : "secondary"
                        }
                      >
                        {apt.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Medical Records Tab */}
        {activeTab === "records" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Medical Records ({medicalRecords.length})
            </h2>

            {medicalRecords.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No medical records found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {medicalRecords.map((record, idx) => (
                  <div
                    key={record.id}
                    className="bg-accent/50 rounded-2xl p-5 animate-fade-in"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Badge variant="secondary">
                        <Calendar className="w-3 h-3 mr-1" />
                        {record.date}
                      </Badge>
                      <span className="text-sm text-muted-foreground">by {getDoctorName(record.doctorId)}</span>
                    </div>

                    <h4 className="font-semibold mb-2">{record.diagnosis}</h4>

                    {record.symptoms && (
                      <p className="text-sm text-muted-foreground mb-2">
                        <strong>Symptoms:</strong> {record.symptoms}
                      </p>
                    )}

                    {record.treatment && (
                      <p className="text-sm text-muted-foreground mb-2">
                        <strong>Treatment:</strong> {record.treatment}
                      </p>
                    )}

                    {record.vitals && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
                        {record.vitals.bloodPressure && (
                          <div className="bg-background/50 rounded-xl p-2 text-center">
                            <p className="text-xs text-muted-foreground">BP</p>
                            <p className="font-medium text-sm">{record.vitals.bloodPressure}</p>
                          </div>
                        )}
                        {record.vitals.heartRate && (
                          <div className="bg-background/50 rounded-xl p-2 text-center">
                            <p className="text-xs text-muted-foreground">Heart Rate</p>
                            <p className="font-medium text-sm">{record.vitals.heartRate} bpm</p>
                          </div>
                        )}
                        {record.vitals.temperature && (
                          <div className="bg-background/50 rounded-xl p-2 text-center">
                            <p className="text-xs text-muted-foreground">Temp</p>
                            <p className="font-medium text-sm">{record.vitals.temperature}°C</p>
                          </div>
                        )}
                        {record.vitals.weight && (
                          <div className="bg-background/50 rounded-xl p-2 text-center">
                            <p className="text-xs text-muted-foreground">Weight</p>
                            <p className="font-medium text-sm">{record.vitals.weight} kg</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Prescriptions Tab */}
        {activeTab === "prescriptions" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Pill className="w-5 h-5 text-primary" />
              Prescriptions ({prescriptions.length})
            </h2>

            {prescriptions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Pill className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No prescriptions found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {prescriptions.map((rx, idx) => (
                  <div
                    key={rx.id}
                    className="bg-accent/50 rounded-2xl p-5 animate-fade-in"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant={rx.status === "Active" ? "success" : "secondary"}>{rx.status}</Badge>
                        <span className="text-sm text-muted-foreground">{rx.date}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">by {getDoctorName(rx.doctorId)}</span>
                    </div>

                    <div className="space-y-2">
                      {rx.medications?.map((med, i) => (
                        <div key={i} className="bg-background/50 rounded-xl p-3">
                          <p className="font-medium">{med.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {med.dosage} - {med.duration}
                          </p>
                          {med.instructions && <p className="text-xs text-muted-foreground mt-1">{med.instructions}</p>}
                        </div>
                      ))}
                    </div>

                    {rx.notes && (
                      <p className="text-sm text-muted-foreground mt-3 bg-yellow-500/10 rounded-xl p-2">
                        <AlertTriangle className="w-3 h-3 inline mr-1" />
                        {rx.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-accent/50 rounded-2xl p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-medium">{value || "Not specified"}</p>
        </div>
      </div>
    </div>
  )
}
