"use client"

import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import Modal from "../../components/ui/Modal"
import Badge from "../../components/ui/Badge"
import Pagination from "../../components/common/Pagination"
import SearchFilter from "../../components/common/SearchFilter"
import EmptyState from "../../components/common/EmptyState"
import ConfirmDialog from "../../components/common/ConfirmDialog"
import { patientsApi } from "../../services/patients.api"
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  Phone,
  User,
  FileText,
  Eye,
  MapPin,
  Droplet,
  AlertTriangle,
  Heart,
} from "lucide-react"

const PAGE_SIZE = 5

export default function PatientsList({ user }) {
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [gender, setGender] = useState("all")
  const [bloodType, setBloodType] = useState("all")
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState("add")
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "Male",
    bloodType: "",
    address: "",
    emergencyContact: "",
    allergies: "",
    notes: "",
  })
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [errors, setErrors] = useState({})
  const firstRef = useRef(null)

  const isAdmin = user?.role === "admin"

  useEffect(() => {
    ;(async () => {
      const data = await patientsApi.list()
      setPatients(data)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => firstRef.current?.focus(), 50)
  }, [open])

  if (user?.role === "patient") {
    return (
      <div className="rounded-3xl bg-card/80 backdrop-blur-xl border border-border/50 p-8 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-destructive/20 to-destructive/5 flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-lg font-semibold mb-2">Access Restricted</h2>
        <p className="text-sm text-muted-foreground">Patient list is not available for your role.</p>
      </div>
    )
  }

  // Get unique blood types for filter
  const bloodTypes = [...new Set(patients.map((p) => p.bloodType).filter(Boolean))]

  const filtered = patients
    .filter(
      (p) =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.phone?.includes(search) ||
        p.email?.toLowerCase().includes(search.toLowerCase()),
    )
    .filter((p) => (gender === "all" ? true : p.gender === gender))
    .filter((p) => (bloodType === "all" ? true : p.bloodType === bloodType))

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const list = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE)

  const openAdd = () => {
    setMode("add")
    setForm({
      name: "",
      email: "",
      phone: "",
      age: "",
      gender: "Male",
      bloodType: "",
      address: "",
      emergencyContact: "",
      allergies: "",
      notes: "",
    })
    setOpen(true)
  }

  const openEdit = (p) => {
    setMode("edit")
    setForm({ ...p, age: String(p.age ?? "") })
    setOpen(true)
  }

  const openDeleteConfirm = (patient) => {
    setDeleteTarget(patient)
    setConfirmOpen(true)
  }

  const remove = async () => {
    if (!deleteTarget) return

    const patientId = deleteTarget.id
    const patientName = deleteTarget.name

    setConfirmOpen(false)
    const previousTarget = deleteTarget
    setDeleteTarget(null)

    setPatients((prev) => prev.filter((x) => x.id !== patientId))

    try {
      await patientsApi.remove(patientId)
    } catch (error) {
      setPatients((prev) => [...prev, previousTarget])
      alert(`Failed to delete patient "${patientName}". Please try again.`)
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = "Name is required"
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required"
    } else if (!/^[0-9]{10,15}$/.test(form.phone.replace(/[\s-]/g, ""))) {
      newErrors.phone = "Please enter a valid phone number"
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!form.age) {
      newErrors.age = "Age is required"
    } else if (isNaN(form.age) || form.age < 0 || form.age > 150) {
      newErrors.age = "Please enter a valid age"
    }

    if (!form.gender) {
      newErrors.gender = "Gender is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const save = async () => {
    if (!validateForm()) return

    const payload = {
      ...form,
      age: Number(form.age || 0),
      createdAt: form.createdAt || new Date().toISOString().split("T")[0],
    }

    if (mode === "add") {
      const created = await patientsApi.create(payload)
      setPatients((prev) => [...prev, created])
    } else {
      const updated = await patientsApi.update(form.id, payload)
      setPatients((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    }
    setErrors({})
    setOpen(false)
  }

  const clearFilters = () => {
    setSearch("")
    setGender("all")
    setBloodType("all")
    setPage(1)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isAdmin ? "Manage patient records" : "View patient information"} - {filtered.length} total patients
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openAdd} className="w-full sm:w-auto group">
            <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
            Add Patient
          </Button>
        )}
      </div>

      {/* Search & Filters */}
      <SearchFilter
        search={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        placeholder="Search by name, phone, or email..."
        filters={[
          {
            id: "gender",
            value: gender,
            onChange: (v) => {
              setGender(v)
              setPage(1)
            },
            options: [
              { value: "all", label: "All Genders" },
              { value: "Male", label: "Male" },
              { value: "Female", label: "Female" },
            ],
          },
          {
            id: "bloodType",
            value: bloodType,
            onChange: (v) => {
              setBloodType(v)
              setPage(1)
            },
            options: [
              { value: "all", label: "All Blood Types" },
              ...bloodTypes.map((bt) => ({ value: bt, label: bt })),
            ],
          },
        ]}
        onClear={clearFilters}
        totalResults={filtered.length}
      />

      {/* Patients List */}
      <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-28 skeleton rounded-2xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No patients found"
            description={
              search || gender !== "all" || bloodType !== "all"
                ? "Try adjusting your filters"
                : "Add your first patient"
            }
            action={
              isAdmin && !search && gender === "all" && bloodType === "all" ? (
                <Button onClick={openAdd}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Patient
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="divide-y divide-border/50">
            {list.map((p, idx) => (
              <div
                key={p.id}
                className={`p-5 sm:p-6 hover:bg-accent/30 transition-all duration-300 animate-fade-in`}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0 shadow-lg">
                      <span className="text-xl font-bold text-primary">{p.name?.charAt(0).toUpperCase()}</span>
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{p.name}</h3>
                        {p.bloodType && (
                          <Badge variant="outline" className="text-xs">
                            <Droplet className="w-3 h-3 mr-1 text-red-500" />
                            {p.bloodType}
                          </Badge>
                        )}
                        {p.allergies && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Allergies
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {p.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {p.gender}, {p.age} yrs
                        </span>
                        {p.address && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {p.address.length > 30 ? p.address.substring(0, 30) + "..." : p.address}
                          </span>
                        )}
                      </div>

                      {p.notes && (
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1 bg-accent/50 rounded-lg px-2 py-1 w-fit">
                          <FileText className="w-3 h-3" />
                          {p.notes.length > 50 ? p.notes.substring(0, 50) + "..." : p.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 ml-18 lg:ml-0">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/patients/${p.id}`)} className="group">
                      <Eye className="w-4 h-4 mr-1 group-hover:scale-110 transition-transform" />
                      View
                    </Button>
                    {isAdmin && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(p)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDeleteConfirm(p)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && filtered.length > PAGE_SIZE && (
        <Pagination page={pageSafe} totalPages={totalPages} onPageChange={setPage} />
      )}

      {/* Modal - Full Form */}
      <Modal
        open={open}
        title={mode === "add" ? "Add New Patient" : "Edit Patient"}
        onClose={() => setOpen(false)}
        size="lg"
      >
        <div className="space-y-6">
          {/* Personal Information Section */}
          <div>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-primary">
              <User className="w-4 h-4" />
              Personal Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  ref={firstRef}
                  label="Full Name"
                  value={form.name}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, name: e.target.value }))
                    if (errors.name) setErrors((e) => ({ ...e, name: "" }))
                  }}
                  placeholder="Enter patient name"
                  required
                />
                {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
              </div>
              <div>
                <Input
                  label="Email Address"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, email: e.target.value }))
                    if (errors.email) setErrors((e) => ({ ...e, email: "" }))
                  }}
                  placeholder="patient@email.com"
                />
                {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
              </div>
              <div>
                <Input
                  label="Phone Number"
                  value={form.phone}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, phone: e.target.value }))
                    if (errors.phone) setErrors((e) => ({ ...e, phone: "" }))
                  }}
                  placeholder="01xxxxxxxxx"
                  required
                />
                {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
              </div>
              <div>
                <Input
                  label="Age"
                  type="number"
                  value={form.age}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, age: e.target.value }))
                    if (errors.age) setErrors((e) => ({ ...e, age: "" }))
                  }}
                  placeholder="25"
                  required
                />
                {errors.age && <p className="text-xs text-destructive mt-1">{errors.age}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Gender <span className="text-destructive">*</span>
                </label>
                <select
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus-ring transition-all duration-300 hover:border-primary/50"
                  value={form.gender}
                  onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                {errors.gender && <p className="text-xs text-destructive mt-1">{errors.gender}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Blood Type</label>
                <select
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus-ring transition-all duration-300 hover:border-primary/50"
                  value={form.bloodType}
                  onChange={(e) => setForm((f) => ({ ...f, bloodType: e.target.value }))}
                >
                  <option value="">Select Blood Type</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact Information Section */}
          <div>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-primary">
              <MapPin className="w-4 h-4" />
              Contact Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Input
                  label="Address"
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Street, City, Area"
                />
              </div>
              <div>
                <Input
                  label="Emergency Contact"
                  value={form.emergencyContact}
                  onChange={(e) => setForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                  placeholder="Emergency phone number"
                />
              </div>
            </div>
          </div>

          {/* Medical Information Section */}
          <div>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-primary">
              <Heart className="w-4 h-4" />
              Medical Information
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Input
                  label="Allergies"
                  value={form.allergies}
                  onChange={(e) => setForm((f) => ({ ...f, allergies: e.target.value }))}
                  placeholder="e.g., Penicillin, Peanuts, Latex"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Medical Notes</label>
                <textarea
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus-ring resize-none transition-all duration-300 hover:border-primary/50"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Medical history, conditions, or special notes..."
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{mode === "add" ? "Add Patient" : "Save Changes"}</Button>
          </div>
        </div>
      </Modal>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={remove}
        title="Delete Patient"
        description={`Are you sure you want to delete patient "${deleteTarget?.name}"? This action cannot be undone and will remove all associated records.`}
        confirmText="Delete Patient"
        variant="danger"
      />
    </div>
  )
}
