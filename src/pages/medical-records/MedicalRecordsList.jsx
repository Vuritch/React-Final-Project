"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { medicalRecordsApi } from "../../services/medicalRecords.api"
import { doctorsApi } from "../../services/doctors.api"
import { patientsApi } from "../../services/patients.api"
import Button from "../../components/ui/Button"
import Badge from "../../components/ui/Badge"
import Modal from "../../components/ui/Modal"
import SearchFilter from "../../components/common/SearchFilter"
import Pagination from "../../components/common/Pagination"
import EmptyState from "../../components/common/EmptyState"
import { FileText, Calendar, Stethoscope, User, Activity, Heart, Thermometer, Weight, Eye } from "lucide-react"

const PAGE_SIZE = 5

export default function MedicalRecordsList() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const isDoctor = user?.role === "doctor"
  const isPatient = user?.role === "patient"

  const [records, setRecords] = useState([])
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [viewOpen, setViewOpen] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [r, d, p] = await Promise.all([medicalRecordsApi.list(), doctorsApi.list(), patientsApi.list()])
        setRecords(r)
        setDoctors(d)
        setPatients(p)
      } catch (error) {
        console.error("Failed to load data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  // Filter records based on role
  const visibleRecords = records.filter((r) => {
    if (isAdmin) return true
    if (isDoctor) return String(r.doctorId) === String(user.doctorId)
    if (isPatient) return String(r.patientId) === String(user.patientId)
    return false
  })

  // Search filter
  const filteredRecords = visibleRecords.filter((r) => {
    if (!search) return true
    const patient = patients.find((p) => String(p.id) === String(r.patientId))
    const doctor = doctors.find((d) => String(d.id) === String(r.doctorId))
    return (
      patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
      doctor?.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.diagnosis?.toLowerCase().includes(search.toLowerCase())
    )
  })

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const list = filteredRecords.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE)

  const getPatientName = (id) => patients.find((p) => String(p.id) === String(id))?.name || `Patient #${id}`
  const getDoctorName = (id) => doctors.find((d) => String(d.id) === String(id))?.name || `Doctor #${id}`

  const openView = (record) => {
    setSelectedRecord(record)
    setViewOpen(true)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Medical Records</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isPatient && "View your complete medical history"}
          {isDoctor && "View and manage patient medical records"}
          {isAdmin && "Manage all medical records"}
        </p>
      </div>

      {/* Search */}
      <SearchFilter
        search={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        placeholder="Search by patient, doctor, or diagnosis..."
        onClear={() => {
          setSearch("")
          setPage(1)
        }}
        totalResults={filteredRecords.length}
      />

      {/* Records List */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 skeleton rounded-xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No medical records found"
            description={search ? "Try adjusting your search" : "No medical records available yet"}
          />
        ) : (
          <div className="divide-y divide-border">
            {list.map((record, idx) => (
              <div
                key={record.id}
                className={`p-5 hover:bg-accent/50 transition-colors animate-fade-in stagger-${idx + 1}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge variant="secondary">
                          <Calendar className="w-3 h-3 mr-1" />
                          {record.date}
                        </Badge>
                      </div>
                      <h3 className="font-semibold mb-1 line-clamp-1">{record.diagnosis}</h3>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <User className="w-4 h-4" />
                          {getPatientName(record.patientId)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4" />
                          {getDoctorName(record.doctorId)}
                        </span>
                      </div>
                      {record.symptoms && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          <strong>Symptoms:</strong> {record.symptoms}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => openView(record)}>
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && filteredRecords.length > PAGE_SIZE && (
        <Pagination page={pageSafe} totalPages={totalPages} onPageChange={setPage} />
      )}

      {/* View Record Modal */}
      <Modal open={viewOpen} title="Medical Record Details" onClose={() => setViewOpen(false)} size="lg">
        {selectedRecord && (
          <div className="space-y-6">
            {/* Header Info */}
            <div className="flex flex-wrap gap-4">
              <Badge variant="secondary" className="text-sm">
                <Calendar className="w-3 h-3 mr-1" />
                {selectedRecord.date}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Patient: <strong>{getPatientName(selectedRecord.patientId)}</strong>
              </span>
              <span className="text-sm text-muted-foreground">
                Doctor: <strong>{getDoctorName(selectedRecord.doctorId)}</strong>
              </span>
            </div>

            {/* Vitals */}
            {selectedRecord.vitals && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  Vital Signs
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-accent/50 rounded-xl p-3 text-center">
                    <Heart className="w-5 h-5 mx-auto mb-1 text-red-500" />
                    <p className="text-xs text-muted-foreground">Blood Pressure</p>
                    <p className="font-semibold">{selectedRecord.vitals.bloodPressure || "N/A"}</p>
                  </div>
                  <div className="bg-accent/50 rounded-xl p-3 text-center">
                    <Activity className="w-5 h-5 mx-auto mb-1 text-green-500" />
                    <p className="text-xs text-muted-foreground">Heart Rate</p>
                    <p className="font-semibold">{selectedRecord.vitals.heartRate || "N/A"} bpm</p>
                  </div>
                  <div className="bg-accent/50 rounded-xl p-3 text-center">
                    <Thermometer className="w-5 h-5 mx-auto mb-1 text-orange-500" />
                    <p className="text-xs text-muted-foreground">Temperature</p>
                    <p className="font-semibold">{selectedRecord.vitals.temperature || "N/A"}°C</p>
                  </div>
                  <div className="bg-accent/50 rounded-xl p-3 text-center">
                    <Weight className="w-5 h-5 mx-auto mb-1 text-blue-500" />
                    <p className="text-xs text-muted-foreground">Weight</p>
                    <p className="font-semibold">{selectedRecord.vitals.weight || "N/A"} kg</p>
                  </div>
                </div>
              </div>
            )}

            {/* Diagnosis & Symptoms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Diagnosis</h4>
                <p className="text-sm text-muted-foreground bg-accent/50 rounded-xl p-3">{selectedRecord.diagnosis}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Symptoms</h4>
                <p className="text-sm text-muted-foreground bg-accent/50 rounded-xl p-3">
                  {selectedRecord.symptoms || "Not specified"}
                </p>
              </div>
            </div>

            {/* Treatment */}
            <div>
              <h4 className="font-semibold mb-2">Treatment</h4>
              <p className="text-sm text-muted-foreground bg-accent/50 rounded-xl p-3">
                {selectedRecord.treatment || "Not specified"}
              </p>
            </div>

            {/* Notes */}
            {selectedRecord.notes && (
              <div>
                <h4 className="font-semibold mb-2">Doctor's Notes</h4>
                <p className="text-sm text-muted-foreground bg-accent/50 rounded-xl p-3">{selectedRecord.notes}</p>
              </div>
            )}

            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setViewOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
