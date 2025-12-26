"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { prescriptionsApi } from "../../services/prescriptions.api"
import { doctorsApi } from "../../services/doctors.api"
import { patientsApi } from "../../services/patients.api"
import Button from "../../components/ui/Button"
import Badge from "../../components/ui/Badge"
import Modal from "../../components/ui/Modal"
import SearchFilter from "../../components/common/SearchFilter"
import Pagination from "../../components/common/Pagination"
import EmptyState from "../../components/common/EmptyState"
import { Pill, Calendar, Stethoscope, User, Eye, Clock, AlertCircle, Printer } from "lucide-react"

const PAGE_SIZE = 5

export default function PrescriptionsList() {
  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const isDoctor = user?.role === "doctor"
  const isPatient = user?.role === "patient"

  const [prescriptions, setPrescriptions] = useState([])
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [selectedPrescription, setSelectedPrescription] = useState(null)
  const [viewOpen, setViewOpen] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pr, d, p] = await Promise.all([prescriptionsApi.list(), doctorsApi.list(), patientsApi.list()])
        setPrescriptions(pr)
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

  // Filter prescriptions based on role
  const visiblePrescriptions = prescriptions.filter((p) => {
    if (isAdmin) return true
    if (isDoctor) return String(p.doctorId) === String(user.doctorId)
    if (isPatient) return String(p.patientId) === String(user.patientId)
    return false
  })

  // Apply filters
  const filteredPrescriptions = visiblePrescriptions.filter((p) => {
    const matchesStatus = statusFilter === "all" || p.status === statusFilter
    if (!search) return matchesStatus
    const patient = patients.find((pt) => String(pt.id) === String(p.patientId))
    const doctor = doctors.find((d) => String(d.id) === String(p.doctorId))
    const medicationMatch = p.medications?.some((m) => m.name.toLowerCase().includes(search.toLowerCase()))
    return (
      matchesStatus &&
      (patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
        doctor?.name?.toLowerCase().includes(search.toLowerCase()) ||
        medicationMatch)
    )
  })

  const totalPages = Math.max(1, Math.ceil(filteredPrescriptions.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const list = filteredPrescriptions.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE)

  const getPatientName = (id) => patients.find((p) => String(p.id) === String(id))?.name || `Patient #${id}`
  const getDoctorName = (id) => doctors.find((d) => String(d.id) === String(id))?.name || `Doctor #${id}`

  const openView = (prescription) => {
    setSelectedPrescription(prescription)
    setViewOpen(true)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Prescriptions</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isPatient && "View your prescriptions and medications"}
          {isDoctor && "Manage patient prescriptions"}
          {isAdmin && "View all prescriptions"}
        </p>
      </div>

      {/* Search & Filters */}
      <SearchFilter
        search={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        placeholder="Search by patient, doctor, or medication..."
        filters={[
          {
            id: "status",
            value: statusFilter,
            onChange: (v) => {
              setStatusFilter(v)
              setPage(1)
            },
            options: [
              { value: "all", label: "All Status" },
              { value: "Active", label: "Active" },
              { value: "Completed", label: "Completed" },
              { value: "Cancelled", label: "Cancelled" },
            ],
          },
        ]}
        onClear={() => {
          setSearch("")
          setStatusFilter("all")
          setPage(1)
        }}
        totalResults={filteredPrescriptions.length}
      />

      {/* Prescriptions List */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 skeleton rounded-xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={Pill}
            title="No prescriptions found"
            description={search || statusFilter !== "all" ? "Try adjusting your filters" : "No prescriptions available"}
          />
        ) : (
          <div className="divide-y divide-border">
            {list.map((prescription, idx) => (
              <div
                key={prescription.id}
                className={`p-5 hover:bg-accent/50 transition-colors animate-fade-in stagger-${idx + 1}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        prescription.status === "Active" ? "bg-success/10" : "bg-muted"
                      }`}
                    >
                      <Pill
                        className={`w-6 h-6 ${prescription.status === "Active" ? "text-success" : "text-muted-foreground"}`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge variant={prescription.status === "Active" ? "success" : "secondary"}>
                          {prescription.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {prescription.date}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm">
                        <span className="flex items-center gap-1.5">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{getPatientName(prescription.patientId)}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4 text-muted-foreground" />
                          <span>{getDoctorName(prescription.doctorId)}</span>
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {prescription.medications?.slice(0, 3).map((med, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {med.name}
                          </Badge>
                        ))}
                        {prescription.medications?.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{prescription.medications.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => openView(prescription)}>
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && filteredPrescriptions.length > PAGE_SIZE && (
        <Pagination page={pageSafe} totalPages={totalPages} onPageChange={setPage} />
      )}

      {/* View Prescription Modal */}
      <Modal open={viewOpen} title="Prescription Details" onClose={() => setViewOpen(false)} size="lg">
        {selectedPrescription && (
          <div className="space-y-6 print:p-4">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
              <div>
                <Badge variant={selectedPrescription.status === "Active" ? "success" : "secondary"} className="mb-2">
                  {selectedPrescription.status}
                </Badge>
                <p className="text-sm text-muted-foreground">Prescribed on {selectedPrescription.date}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handlePrint} className="print:hidden bg-transparent">
                <Printer className="w-4 h-4 mr-1" />
                Print
              </Button>
            </div>

            {/* Patient & Doctor Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-accent/50 rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-1">Patient</p>
                <p className="font-semibold">{getPatientName(selectedPrescription.patientId)}</p>
              </div>
              <div className="bg-accent/50 rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-1">Prescribed By</p>
                <p className="font-semibold">{getDoctorName(selectedPrescription.doctorId)}</p>
              </div>
            </div>

            {/* Medications */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Pill className="w-4 h-4 text-primary" />
                Medications
              </h4>
              <div className="space-y-3">
                {selectedPrescription.medications?.map((med, i) => (
                  <div key={i} className="bg-accent/50 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h5 className="font-medium">{med.name}</h5>
                      <Badge variant="outline" className="text-xs shrink-0">
                        <Clock className="w-3 h-3 mr-1" />
                        {med.duration}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <p>
                        <strong>Dosage:</strong> {med.dosage}
                      </p>
                      <p>
                        <strong>Instructions:</strong> {med.instructions}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            {selectedPrescription.notes && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
                <p className="text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                  <span>{selectedPrescription.notes}</span>
                </p>
              </div>
            )}

            <div className="flex justify-end print:hidden">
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
