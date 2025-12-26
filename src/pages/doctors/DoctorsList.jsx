"use client"

import { useEffect, useRef, useState } from "react"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import Modal from "../../components/ui/Modal"
import Badge from "../../components/ui/Badge"
import Pagination from "../../components/common/Pagination"
import SearchFilter from "../../components/common/SearchFilter"
import EmptyState from "../../components/common/EmptyState"
import ConfirmDialog from "../../components/common/ConfirmDialog"
import { doctorsApi } from "../../services/doctors.api"
import {
  Stethoscope,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Award,
  Star,
  Clock,
  DollarSign,
  GraduationCap,
  Calendar,
  User,
  Mail,
} from "lucide-react"

const PAGE_SIZE = 5

export default function DoctorsList({ user }) {
  const isAdmin = user?.role === "admin"
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [specialty, setSpecialty] = useState("all")
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState("add")
  const [form, setForm] = useState({
    name: "",
    email: "",
    specialty: "",
    phone: "",
    experience: "",
    education: "",
    bio: "",
    consultationFee: "",
    workingHours: "09:00 - 17:00",
    availableDays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
    rating: 0,
  })
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [errors, setErrors] = useState({})
  const [viewOpen, setViewOpen] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const firstRef = useRef(null)

  useEffect(() => {
    ;(async () => {
      const data = await doctorsApi.list()
      setDoctors(data)
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => firstRef.current?.focus(), 50)
  }, [open])

  // Get unique specialties for filter
  const specialties = [...new Set(doctors.map((d) => d.specialty))].filter(Boolean)

  const filtered = doctors
    .filter(
      (d) =>
        d.name?.toLowerCase().includes(search.toLowerCase()) ||
        d.specialty?.toLowerCase().includes(search.toLowerCase()) ||
        d.email?.toLowerCase().includes(search.toLowerCase()),
    )
    .filter((d) => (specialty === "all" ? true : d.specialty === specialty))

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const list = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE)

  const openAdd = () => {
    setMode("add")
    setForm({
      name: "",
      email: "",
      specialty: "",
      phone: "",
      experience: "",
      education: "",
      bio: "",
      consultationFee: "",
      workingHours: "09:00 - 17:00",
      availableDays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      rating: 0,
    })
    setOpen(true)
  }

  const openEdit = (d) => {
    setMode("edit")
    setForm({
      ...d,
      consultationFee: String(d.consultationFee || ""),
      availableDays: d.availableDays || ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
    })
    setOpen(true)
  }

  const openView = (d) => {
    setSelectedDoctor(d)
    setViewOpen(true)
  }

  const validateForm = () => {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = "Doctor name is required"
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (!form.specialty.trim()) {
      newErrors.specialty = "Specialty is required"
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required"
    } else if (!/^[0-9]{10,15}$/.test(form.phone.replace(/[\s-]/g, ""))) {
      newErrors.phone = "Please enter a valid phone number"
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!form.experience.trim()) {
      newErrors.experience = "Experience is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const save = async () => {
    if (!validateForm()) return

    const payload = {
      ...form,
      consultationFee: Number(form.consultationFee) || 0,
      rating: form.rating || 4.5,
    }

    if (mode === "add") {
      const created = await doctorsApi.create(payload)
      setDoctors((prev) => [...prev, created])
    } else {
      const updated = await doctorsApi.update(form.id, payload)
      setDoctors((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    }
    setErrors({})
    setOpen(false)
  }

  const openDeleteConfirm = (doctor) => {
    setDeleteTarget(doctor)
    setConfirmOpen(true)
  }

  const remove = async () => {
    if (!deleteTarget) return

    const doctorId = deleteTarget.id
    const doctorName = deleteTarget.name

    setConfirmOpen(false)
    const previousTarget = deleteTarget
    setDeleteTarget(null)

    setDoctors((prev) => prev.filter((x) => x.id !== doctorId))

    try {
      await doctorsApi.remove(doctorId)
    } catch (error) {
      console.error("Error deleting doctor:", error)
      setDoctors((prev) => [...prev, previousTarget])
      alert(`Failed to delete Dr. ${doctorName}. Please try again.`)
    }
  }

  const clearFilters = () => {
    setSearch("")
    setSpecialty("all")
    setPage(1)
  }

  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

  const toggleDay = (day) => {
    setForm((f) => ({
      ...f,
      availableDays: f.availableDays.includes(day)
        ? f.availableDays.filter((d) => d !== day)
        : [...f.availableDays, day],
    }))
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Doctors</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isAdmin ? "Manage medical staff" : "View doctors information"} - {filtered.length} total doctors
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openAdd} className="w-full sm:w-auto group">
            <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
            Add Doctor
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
        placeholder="Search by name, specialty, or email..."
        filters={[
          {
            id: "specialty",
            value: specialty,
            onChange: (v) => {
              setSpecialty(v)
              setPage(1)
            },
            options: [{ value: "all", label: "All Specialties" }, ...specialties.map((s) => ({ value: s, label: s }))],
          },
        ]}
        onClear={clearFilters}
        totalResults={filtered.length}
      />

      {/* Doctors List */}
      <div className="bg-card/80 backdrop-blur-xl rounded-3xl border border-border/50 overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-32 skeleton rounded-2xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No doctors found"
            description={search || specialty !== "all" ? "Try adjusting your filters" : "Add your first doctor"}
            action={
              isAdmin && !search && specialty === "all" ? (
                <Button onClick={openAdd}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Doctor
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="divide-y divide-border/50">
            {list.map((d, idx) => (
              <div
                key={d.id}
                className={`p-5 sm:p-6 hover:bg-accent/30 transition-all duration-300 animate-fade-in`}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-success/20 to-success/5 flex items-center justify-center shrink-0 shadow-lg">
                      <Stethoscope className="w-7 h-7 text-success" />
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{d.name}</h3>
                        <Badge variant="secondary">{d.specialty}</Badge>
                        {d.rating && (
                          <Badge variant="outline" className="text-xs">
                            <Star className="w-3 h-3 mr-1 text-yellow-500 fill-yellow-500" />
                            {d.rating}
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {d.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Award className="w-3.5 h-3.5" />
                          {d.experience}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5" />
                          {d.consultationFee || 200} EGP
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {d.workingHours || "09:00 - 17:00"}
                        </span>
                      </div>

                      {d.education && (
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1 bg-accent/50 rounded-lg px-2 py-1 w-fit">
                          <GraduationCap className="w-3 h-3" />
                          {d.education.length > 60 ? d.education.substring(0, 60) + "..." : d.education}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 ml-18 lg:ml-0">
                    <Button variant="outline" size="sm" onClick={() => openView(d)} className="group">
                      <User className="w-4 h-4 mr-1 group-hover:scale-110 transition-transform" />
                      View
                    </Button>
                    {isAdmin && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(d)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDeleteConfirm(d)}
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

      {/* Add/Edit Modal - Full Form */}
      <Modal
        open={open}
        title={mode === "add" ? "Add New Doctor" : "Edit Doctor"}
        onClose={() => setOpen(false)}
        size="lg"
      >
        <div className="space-y-6">
          {/* Personal Information */}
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
                  placeholder="Dr. John Smith"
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
                  placeholder="doctor@clinic.com"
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
                  label="Specialty"
                  value={form.specialty}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, specialty: e.target.value }))
                    if (errors.specialty) setErrors((e) => ({ ...e, specialty: "" }))
                  }}
                  placeholder="e.g., Cardiology, Dermatology"
                  required
                />
                {errors.specialty && <p className="text-xs text-destructive mt-1">{errors.specialty}</p>}
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-primary">
              <Award className="w-4 h-4" />
              Professional Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Experience"
                  value={form.experience}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, experience: e.target.value }))
                    if (errors.experience) setErrors((e) => ({ ...e, experience: "" }))
                  }}
                  placeholder="e.g., 10 years"
                  required
                />
                {errors.experience && <p className="text-xs text-destructive mt-1">{errors.experience}</p>}
              </div>
              <div>
                <Input
                  label="Consultation Fee (EGP)"
                  type="number"
                  value={form.consultationFee}
                  onChange={(e) => setForm((f) => ({ ...f, consultationFee: e.target.value }))}
                  placeholder="350"
                />
              </div>
              <div className="md:col-span-2">
                <Input
                  label="Education"
                  value={form.education}
                  onChange={(e) => setForm((f) => ({ ...f, education: e.target.value }))}
                  placeholder="Medical school, certifications, fellowships"
                />
              </div>
            </div>
          </div>

          {/* Schedule Information */}
          <div>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-primary">
              <Calendar className="w-4 h-4" />
              Schedule
            </h4>
            <div className="space-y-4">
              <div>
                <Input
                  label="Working Hours"
                  value={form.workingHours}
                  onChange={(e) => setForm((f) => ({ ...f, workingHours: e.target.value }))}
                  placeholder="09:00 - 17:00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Available Days</label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-all duration-300 ${
                        form.availableDays?.includes(day)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-border hover:border-primary/50"
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Bio</label>
            <textarea
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus-ring resize-none transition-all duration-300 hover:border-primary/50"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              placeholder="Brief description of expertise and practice..."
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{mode === "add" ? "Add Doctor" : "Save Changes"}</Button>
          </div>
        </div>
      </Modal>

      {/* View Doctor Modal */}
      <Modal open={viewOpen} title="Doctor Profile" onClose={() => setViewOpen(false)} size="lg">
        {selectedDoctor && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start gap-4 pb-4 border-b border-border">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-success/20 to-success/5 flex items-center justify-center shadow-lg">
                <Stethoscope className="w-10 h-10 text-success" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{selectedDoctor.name}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <Badge variant="secondary">{selectedDoctor.specialty}</Badge>
                  {selectedDoctor.rating && (
                    <Badge variant="outline">
                      <Star className="w-3 h-3 mr-1 text-yellow-500 fill-yellow-500" />
                      {selectedDoctor.rating} Rating
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-accent/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Phone className="w-4 h-4" />
                  <span className="text-xs">Phone</span>
                </div>
                <p className="font-medium">{selectedDoctor.phone}</p>
              </div>
              <div className="bg-accent/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Mail className="w-4 h-4" />
                  <span className="text-xs">Email</span>
                </div>
                <p className="font-medium">{selectedDoctor.email || "Not provided"}</p>
              </div>
              <div className="bg-accent/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Award className="w-4 h-4" />
                  <span className="text-xs">Experience</span>
                </div>
                <p className="font-medium">{selectedDoctor.experience}</p>
              </div>
              <div className="bg-accent/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-xs">Consultation Fee</span>
                </div>
                <p className="font-medium">{selectedDoctor.consultationFee || 200} EGP</p>
              </div>
            </div>

            {/* Education */}
            {selectedDoctor.education && (
              <div className="bg-accent/50 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <GraduationCap className="w-4 h-4" />
                  <span className="text-xs">Education</span>
                </div>
                <p className="text-sm">{selectedDoctor.education}</p>
              </div>
            )}

            {/* Schedule */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                Schedule
              </h4>
              <div className="bg-accent/50 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">
                    Working Hours: <strong>{selectedDoctor.workingHours || "09:00 - 17:00"}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map((day) => (
                    <span
                      key={day}
                      className={`px-3 py-1 text-xs rounded-xl ${
                        selectedDoctor.availableDays?.includes(day)
                          ? "bg-success/20 text-success"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bio */}
            {selectedDoctor.bio && (
              <div>
                <h4 className="text-sm font-semibold mb-3">About</h4>
                <p className="text-sm text-muted-foreground bg-accent/50 rounded-2xl p-4">{selectedDoctor.bio}</p>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-border">
              <Button variant="outline" onClick={() => setViewOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={remove}
        title="Delete Doctor"
        description={`Are you sure you want to delete Dr. ${deleteTarget?.name}? This will affect all associated appointments.`}
        confirmText="Delete Doctor"
        variant="danger"
      />
    </div>
  )
}
