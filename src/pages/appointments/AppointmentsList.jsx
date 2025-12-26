"use client"

import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import Modal from "../../components/ui/Modal"
import Pagination from "../../components/common/Pagination"
import SearchFilter from "../../components/common/SearchFilter"
import EmptyState from "../../components/common/EmptyState"
import StatusBadge from "../../components/common/StatusBadge"
import ConfirmDialog from "../../components/common/ConfirmDialog"
import { appointmentsApi } from "../../services/appointments.api"
import { patientsApi } from "../../services/patients.api"
import { doctorsApi } from "../../services/doctors.api"
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  User,
  Stethoscope,
  Clock,
  FileText,
  CalendarPlus,
} from "lucide-react"

const PAGE_SIZE = 5

export default function AppointmentsList({ user }) {
  const navigate = useNavigate()
  const isAdmin = user?.role === "admin"
  const isDoctor = user?.role === "doctor"
  const isPatient = user?.role === "patient"

  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState("all")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState("add")
  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    date: "",
    time: "",
    status: "Scheduled",
    reason: "",
  })
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [statusChangeTarget, setStatusChangeTarget] = useState(null)
  const [statusChangeStatus, setStatusChangeStatus] = useState("")
  const [errors, setErrors] = useState({})
  const firstRef = useRef(null)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [responseNotes, setResponseNotes] = useState("")
  const [responseOpen, setResponseOpen] = useState(false)

  useEffect(() => {
    ;(async () => {
      const [a, p, d] = await Promise.all([appointmentsApi.list(), patientsApi.list(), doctorsApi.list()])
      setAppointments(a)
      setPatients(p)
      setDoctors(d)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => firstRef.current?.focus(), 50)
  }, [open])

  const visible = appointments.filter((a) => {
    if (isAdmin) return true
    if (isDoctor) return String(a.doctorId) === String(user.doctorId)
    if (isPatient) return String(a.patientId) === String(user.patientId)
    return false
  })

  const filtered = visible
    .filter((a) => (status === "all" ? true : a.status === status))
    .filter((a) => {
      if (!search) return true
      const patient = patients.find((p) => String(p.id) === String(a.patientId))
      const doctor = doctors.find((d) => String(d.id) === String(a.doctorId))
      return (
        patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
        doctor?.name?.toLowerCase().includes(search.toLowerCase()) ||
        a.reason?.toLowerCase().includes(search.toLowerCase())
      )
    })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const list = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE)

  const patientName = (id) => patients.find((p) => String(p.id) === String(id))?.name || `Patient #${id}`
  const doctorName = (id) => doctors.find((d) => String(d.id) === String(id))?.name || `Doctor #${id}`

  const pendingCount = visible.filter((a) => a.status === "Pending").length

  const openAdd = () => {
    setMode("add")
    setForm({ patientId: "", doctorId: "", date: "", time: "", status: "Scheduled", reason: "" })
    setOpen(true)
  }

  const openEdit = (a) => {
    setMode("edit")
    setForm({ ...a, patientId: String(a.patientId), doctorId: String(a.doctorId) })
    setOpen(true)
  }

  const validateForm = () => {
    const newErrors = {}

    if (!form.patientId) {
      newErrors.patientId = "Please select a patient"
    }

    if (!form.doctorId) {
      newErrors.doctorId = "Please select a doctor"
    }

    if (!form.date) {
      newErrors.date = "Date is required"
    } else {
      const selectedDate = new Date(form.date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (selectedDate < today) {
        newErrors.date = "Date cannot be in the past"
      }
    }

    if (!form.time) {
      newErrors.time = "Time is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const save = async () => {
    if (!validateForm()) return

    const payload = { ...form, patientId: form.patientId, doctorId: form.doctorId }
    if (mode === "add") {
      const created = await appointmentsApi.create(payload)
      setAppointments((prev) => [...prev, created])
    } else {
      const updated = await appointmentsApi.update(form.id, payload)
      setAppointments((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    }
    setErrors({})
    setOpen(false)
  }

  const openDeleteConfirm = (appointment) => {
    setDeleteTarget(appointment)
    setConfirmOpen(true)
  }

  const openStatusConfirm = (appointment, newStatus) => {
    setStatusChangeTarget(appointment)
    setStatusChangeStatus(newStatus)
    setConfirmOpen(true)
  }

  const openResponse = (appointment, action) => {
    setSelectedAppointment({ ...appointment, action })
    setResponseNotes("")
    setResponseOpen(true)
  }

  const handleResponse = async () => {
    if (!selectedAppointment) return
    const newStatus = selectedAppointment.action === "accept" ? "Scheduled" : "Cancelled"
    const updated = await appointmentsApi.update(selectedAppointment.id, {
      ...selectedAppointment,
      status: newStatus,
      notes: responseNotes || selectedAppointment.notes,
    })
    setAppointments((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    setResponseOpen(false)
    setSelectedAppointment(null)
  }

  const clearFilters = () => {
    setSearch("")
    setStatus("all")
    setPage(1)
  }

  const handleConfirm = async () => {
    if (deleteTarget) {
      const appointmentId = deleteTarget.id
      setConfirmOpen(false)
      const previousAppointment = deleteTarget
      setAppointments((prev) => prev.filter((x) => x.id !== appointmentId))
      try {
        await appointmentsApi.remove(appointmentId)
      } catch (error) {
        console.error("Failed to delete appointment:", error)
        setAppointments((prev) => [...prev, previousAppointment])
        alert("Failed to delete appointment. Please try again.")
      }
    } else if (statusChangeTarget) {
      try {
        const updated = await appointmentsApi.update(statusChangeTarget.id, {
          ...statusChangeTarget,
          status: statusChangeStatus,
        })
        setAppointments((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
        setConfirmOpen(false)
      } catch (error) {
        console.error("Failed to update appointment status:", error)
        setConfirmOpen(false)
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isAdmin && "Manage all appointments"}
            {isDoctor && `Manage your appointments ${pendingCount > 0 ? `(${pendingCount} pending)` : ""}`}
            {isPatient && "View and book appointments"}
          </p>
        </div>
        <div className="flex gap-2">
          {isPatient && (
            <Button onClick={() => navigate("/appointments/book")} className="w-full sm:w-auto">
              <CalendarPlus className="w-4 h-4 mr-2" />
              Book Appointment
            </Button>
          )}
          {isAdmin && (
            <Button onClick={openAdd} className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              New Appointment
            </Button>
          )}
        </div>
      </div>

      {isDoctor && pendingCount > 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center gap-3 animate-fade-in">
          <Clock className="w-5 h-5 text-yellow-600" />
          <div>
            <p className="font-medium text-yellow-700 dark:text-yellow-400">
              You have {pendingCount} pending appointment request{pendingCount > 1 ? "s" : ""}
            </p>
            <p className="text-sm text-yellow-600 dark:text-yellow-500">Please review and respond to them</p>
          </div>
        </div>
      )}

      <SearchFilter
        search={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        placeholder="Search appointments..."
        filters={[
          {
            id: "status",
            value: status,
            onChange: (v) => {
              setStatus(v)
              setPage(1)
            },
            options: [
              { value: "all", label: "All Status" },
              { value: "Pending", label: "Pending" },
              { value: "Scheduled", label: "Scheduled" },
              { value: "Completed", label: "Completed" },
              { value: "Cancelled", label: "Cancelled" },
            ],
          },
        ]}
        onClear={clearFilters}
        totalResults={filtered.length}
      />

      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 skeleton rounded-xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No appointments found"
            description={
              search || status !== "all"
                ? "Try adjusting your filters"
                : isPatient
                  ? "Book your first appointment"
                  : "No appointments yet"
            }
            action={
              isPatient && !search && status === "all" ? (
                <Button onClick={() => navigate("/appointments/book")}>
                  <CalendarPlus className="w-4 h-4 mr-2" />
                  Book Appointment
                </Button>
              ) : isAdmin && !search && status === "all" ? (
                <Button onClick={openAdd}>
                  <Plus className="w-4 h-4 mr-2" />
                  New Appointment
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="divide-y divide-border">
            {list.map((a, idx) => (
              <div
                key={a.id}
                className={`p-4 sm:p-5 hover:bg-accent/50 transition-colors duration-200 animate-fade-in stagger-${idx + 1}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`
                      w-12 h-12 rounded-xl flex items-center justify-center shrink-0
                      ${a.status === "Completed" ? "bg-success/10" : a.status === "Cancelled" ? "bg-destructive/10" : a.status === "Pending" ? "bg-yellow-500/10" : "bg-primary/10"}
                    `}
                    >
                      <Calendar
                        className={`w-6 h-6 ${a.status === "Completed" ? "text-success" : a.status === "Cancelled" ? "text-destructive" : a.status === "Pending" ? "text-yellow-600" : "text-primary"}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <StatusBadge status={a.status} />
                        <span className="text-xs text-muted-foreground">
                          {a.date} at {a.time}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm">
                        <span className="flex items-center gap-1.5">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{patientName(a.patientId)}</span>
                        </span>
                        <span className="hidden sm:inline text-muted-foreground">with</span>
                        <span className="flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{doctorName(a.doctorId)}</span>
                        </span>
                      </div>
                      {a.reason && <p className="text-sm text-muted-foreground mt-2">{a.reason}</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 ml-16 lg:ml-0">
                    {isAdmin && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(a)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDeleteConfirm(a)}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {isDoctor && a.status === "Pending" && (
                      <>
                        <Button variant="success" size="sm" onClick={() => openResponse(a, "accept")}>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Accept
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => openResponse(a, "reject")}>
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                    {isDoctor && a.status === "Scheduled" && (
                      <>
                        <Button variant="success" size="sm" onClick={() => openStatusConfirm(a, "Completed")}>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Complete
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/appointments/${a.id}/add-record`)}
                        >
                          <FileText className="w-4 h-4 mr-1" />
                          Add Record
                        </Button>
                      </>
                    )}
                    {isPatient && (a.status === "Pending" || a.status === "Scheduled") && (
                      <Button variant="danger" size="sm" onClick={() => openStatusConfirm(a, "Cancelled")}>
                        <XCircle className="w-4 h-4 mr-1" />
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {!loading && filtered.length > PAGE_SIZE && (
        <Pagination page={pageSafe} totalPages={totalPages} onPageChange={setPage} />
      )}

      <Modal open={open} title={mode === "add" ? "New Appointment" : "Edit Appointment"} onClose={() => setOpen(false)}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Patient <span className="text-destructive">*</span>
              </label>
              <select
                ref={firstRef}
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus-ring"
                value={form.patientId}
                onChange={(e) => {
                  setForm((f) => ({ ...f, patientId: e.target.value }))
                  if (errors.patientId) setErrors((e) => ({ ...e, patientId: "" }))
                }}
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {errors.patientId && <p className="text-xs text-destructive mt-1">{errors.patientId}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Doctor <span className="text-destructive">*</span>
              </label>
              <select
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus-ring"
                value={form.doctorId}
                onChange={(e) => {
                  setForm((f) => ({ ...f, doctorId: e.target.value }))
                  if (errors.doctorId) setErrors((e) => ({ ...e, doctorId: "" }))
                }}
              >
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} - {d.specialty}
                  </option>
                ))}
              </select>
              {errors.doctorId && <p className="text-xs text-destructive mt-1">{errors.doctorId}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Input
                label="Date"
                type="date"
                value={form.date}
                onChange={(e) => {
                  setForm((f) => ({ ...f, date: e.target.value }))
                  if (errors.date) setErrors((e) => ({ ...e, date: "" }))
                }}
                required
              />
              {errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}
            </div>
            <div>
              <Input
                label="Time"
                type="time"
                value={form.time}
                onChange={(e) => {
                  setForm((f) => ({ ...f, time: e.target.value }))
                  if (errors.time) setErrors((e) => ({ ...e, time: "" }))
                }}
                required
              />
              {errors.time && <p className="text-xs text-destructive mt-1">{errors.time}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Status</label>
            <select
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus-ring"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="Pending">Pending</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <Input
            label="Reason"
            value={form.reason}
            onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
            placeholder="Reason for visit"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{mode === "add" ? "Create Appointment" : "Save Changes"}</Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={responseOpen}
        title={selectedAppointment?.action === "accept" ? "Accept Appointment" : "Reject Appointment"}
        onClose={() => setResponseOpen(false)}
      >
        {selectedAppointment && (
          <div className="space-y-4">
            <div className="bg-accent/50 rounded-xl p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Patient</p>
                  <p className="font-medium">{patientName(selectedAppointment.patientId)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Date & Time</p>
                  <p className="font-medium">
                    {selectedAppointment.date} at {selectedAppointment.time}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Reason</p>
                  <p className="font-medium">{selectedAppointment.reason || "Not specified"}</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                {selectedAppointment.action === "accept" ? "Notes (optional)" : "Reason for rejection"}
              </label>
              <textarea
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[100px] resize-none"
                placeholder={
                  selectedAppointment.action === "accept"
                    ? "Add any notes for the appointment..."
                    : "Please provide a reason for rejecting this appointment..."
                }
                value={responseNotes}
                onChange={(e) => setResponseNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={() => setResponseOpen(false)}>
                Cancel
              </Button>
              <Button variant={selectedAppointment.action === "accept" ? "default" : "danger"} onClick={handleResponse}>
                {selectedAppointment.action === "accept" ? "Accept Appointment" : "Reject Appointment"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title={deleteTarget ? "Delete Appointment" : "Change Appointment Status"}
        description={
          deleteTarget
            ? `Are you sure you want to delete this appointment? This action cannot be undone.`
            : `Are you sure you want to change the status of this appointment to ${statusChangeStatus}?`
        }
        confirmText={deleteTarget ? "Delete Appointment" : `Change to ${statusChangeStatus}`}
        variant={deleteTarget ? "danger" : statusChangeStatus === "Cancelled" ? "danger" : "success"}
      />
    </div>
  )
}
