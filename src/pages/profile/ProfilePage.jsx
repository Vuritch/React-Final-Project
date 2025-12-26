"use client"

import { useEffect, useState, useRef } from "react"
import { useAuth } from "../../context/AuthContext"
import { patientsApi } from "../../services/patients.api"
import { doctorsApi } from "../../services/doctors.api"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import Badge from "../../components/ui/Badge"
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit2,
  Save,
  X,
  Stethoscope,
  Droplet,
  AlertTriangle,
  Award,
  Clock,
  DollarSign,
} from "lucide-react"

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const nameRef = useRef(null)

  const isPatient = user?.role === "patient"
  const isDoctor = user?.role === "doctor"

  useEffect(() => {
    const loadProfile = async () => {
      try {
        if (isPatient && user.patientId) {
          const patients = await patientsApi.list()
          const patientProfile = patients.find((p) => String(p.id) === String(user.patientId))
          setProfile(patientProfile)
          setForm(patientProfile || {})
        } else if (isDoctor && user.doctorId) {
          const doctors = await doctorsApi.list()
          const doctorProfile = doctors.find((d) => String(d.id) === String(user.doctorId))
          setProfile(doctorProfile)
          setForm(doctorProfile || {})
        }
      } catch (error) {
        console.error("Failed to load profile:", error)
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [user, isPatient, isDoctor])

  useEffect(() => {
    if (editing && nameRef.current) {
      nameRef.current.focus()
    }
  }, [editing])

  const validateForm = () => {
    const newErrors = {}

    if (!form.name?.trim()) {
      newErrors.name = "Name is required"
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (isPatient) {
      if (form.phone && !/^[0-9]{10,15}$/.test(form.phone.replace(/[\s-]/g, ""))) {
        newErrors.phone = "Please enter a valid phone number"
      }

      if (form.age && (isNaN(form.age) || form.age < 0 || form.age > 150)) {
        newErrors.age = "Please enter a valid age"
      }
    }

    if (isDoctor) {
      if (!form.specialty?.trim()) {
        newErrors.specialty = "Specialty is required"
      }

      if (form.phone && !/^[0-9]{10,15}$/.test(form.phone.replace(/[\s-]/g, ""))) {
        newErrors.phone = "Please enter a valid phone number"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    try {
      if (isPatient) {
        await patientsApi.update(profile.id, form)
      } else if (isDoctor) {
        await doctorsApi.update(profile.id, form)
      }
      setProfile(form)
      setErrors({})
      setEditing(false)
    } catch (error) {
      console.error("Failed to save profile:", error)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setForm(profile)
    setErrors({})
    setEditing(false)
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-48 skeleton rounded-lg" />
        <div className="h-64 skeleton rounded-2xl" />
        <div className="h-48 skeleton rounded-2xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">My Profile</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your personal information</p>
        </div>
        {!editing ? (
          <Button onClick={() => setEditing(true)}>
            <Edit2 className="w-4 h-4 mr-2" />
            Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleCancel}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      {/* Profile Card */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        {/* Cover */}
        <div className="h-32 bg-gradient-to-r from-primary to-primary/60" />

        {/* Avatar & Basic Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-6">
            <div className="w-24 h-24 rounded-2xl bg-background border-4 border-background flex items-center justify-center text-3xl font-bold text-primary shadow-lg">
              {profile?.name?.charAt(0).toUpperCase() || user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold">{profile?.name || user?.name}</h2>
                <Badge>{user?.role}</Badge>
              </div>
              <p className="text-muted-foreground">{profile?.email || user?.email}</p>
            </div>
          </div>

          {/* Patient Profile Fields */}
          {isPatient && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Personal Information
                </h3>
                {editing ? (
                  <div className="space-y-3">
                    <div>
                      <Input
                        ref={nameRef}
                        label="Full Name"
                        value={form.name || ""}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, name: e.target.value }))
                          if (errors.name) setErrors((e) => ({ ...e, name: "" }))
                        }}
                        required
                      />
                      {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <Input
                        label="Phone"
                        value={form.phone || ""}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, phone: e.target.value }))
                          if (errors.phone) setErrors((e) => ({ ...e, phone: "" }))
                        }}
                      />
                      {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <Input
                        label="Age"
                        type="number"
                        value={form.age || ""}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, age: e.target.value }))
                          if (errors.age) setErrors((e) => ({ ...e, age: "" }))
                        }}
                      />
                      {errors.age && <p className="text-xs text-destructive mt-1">{errors.age}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Gender</label>
                      <select
                        className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus-ring"
                        value={form.gender || ""}
                        onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <InfoRow icon={Phone} label="Phone" value={profile?.phone} />
                    <InfoRow icon={Calendar} label="Age" value={profile?.age ? `${profile.age} years` : null} />
                    <InfoRow icon={User} label="Gender" value={profile?.gender} />
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-primary" />
                  Medical Information
                </h3>
                {editing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Blood Type</label>
                      <select
                        className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus-ring"
                        value={form.bloodType || ""}
                        onChange={(e) => setForm((f) => ({ ...f, bloodType: e.target.value }))}
                      >
                        <option value="">Select</option>
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bt) => (
                          <option key={bt} value={bt}>
                            {bt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Input
                      label="Allergies"
                      value={form.allergies || ""}
                      onChange={(e) => setForm((f) => ({ ...f, allergies: e.target.value }))}
                      placeholder="e.g., Penicillin, Peanuts"
                    />
                    <Input
                      label="Emergency Contact"
                      value={form.emergencyContact || ""}
                      onChange={(e) => setForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <InfoRow icon={Droplet} label="Blood Type" value={profile?.bloodType} />
                    <InfoRow icon={AlertTriangle} label="Allergies" value={profile?.allergies} />
                    <InfoRow icon={Phone} label="Emergency Contact" value={profile?.emergencyContact} />
                  </div>
                )}
              </div>

              <div className="md:col-span-2 space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  Address & Notes
                </h3>
                {editing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Address"
                      value={form.address || ""}
                      onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                    />
                    <Input
                      label="Medical Notes"
                      value={form.notes || ""}
                      onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <InfoRow icon={MapPin} label="Address" value={profile?.address} />
                    <InfoRow icon={Stethoscope} label="Medical Notes" value={profile?.notes} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Doctor Profile Fields */}
          {isDoctor && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Professional Information
                </h3>
                {editing ? (
                  <div className="space-y-3">
                    <div>
                      <Input
                        ref={nameRef}
                        label="Full Name"
                        value={form.name || ""}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, name: e.target.value }))
                          if (errors.name) setErrors((e) => ({ ...e, name: "" }))
                        }}
                        required
                      />
                      {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <Input
                        label="Specialty"
                        value={form.specialty || ""}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, specialty: e.target.value }))
                          if (errors.specialty) setErrors((e) => ({ ...e, specialty: "" }))
                        }}
                        required
                      />
                      {errors.specialty && <p className="text-xs text-destructive mt-1">{errors.specialty}</p>}
                    </div>
                    <div>
                      <Input
                        label="Phone"
                        value={form.phone || ""}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, phone: e.target.value }))
                          if (errors.phone) setErrors((e) => ({ ...e, phone: "" }))
                        }}
                      />
                      {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <InfoRow icon={Stethoscope} label="Specialty" value={profile?.specialty} />
                    <InfoRow icon={Phone} label="Phone" value={profile?.phone} />
                    <InfoRow icon={Mail} label="Email" value={profile?.email} />
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" />
                  Experience & Education
                </h3>
                {editing ? (
                  <div className="space-y-3">
                    <Input
                      label="Experience"
                      value={form.experience || ""}
                      onChange={(e) => setForm((f) => ({ ...f, experience: e.target.value }))}
                    />
                    <Input
                      label="Education"
                      value={form.education || ""}
                      onChange={(e) => setForm((f) => ({ ...f, education: e.target.value }))}
                    />
                    <Input
                      label="Consultation Fee (EGP)"
                      type="number"
                      value={form.consultationFee || ""}
                      onChange={(e) => setForm((f) => ({ ...f, consultationFee: e.target.value }))}
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <InfoRow icon={Clock} label="Experience" value={profile?.experience} />
                    <InfoRow icon={Award} label="Education" value={profile?.education} />
                    <InfoRow
                      icon={DollarSign}
                      label="Consultation Fee"
                      value={profile?.consultationFee ? `${profile.consultationFee} EGP` : null}
                    />
                  </div>
                )}
              </div>

              <div className="md:col-span-2 space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  Schedule & Bio
                </h3>
                {editing ? (
                  <div className="space-y-3">
                    <Input
                      label="Working Hours"
                      value={form.workingHours || ""}
                      onChange={(e) => setForm((f) => ({ ...f, workingHours: e.target.value }))}
                      placeholder="e.g., 09:00 - 17:00"
                    />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Bio</label>
                      <textarea
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[80px] resize-none"
                        value={form.bio || ""}
                        onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                        placeholder="Brief description about yourself..."
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <InfoRow icon={Clock} label="Working Hours" value={profile?.workingHours} />
                    {profile?.bio && (
                      <div className="bg-accent/50 rounded-xl p-4">
                        <p className="text-sm text-muted-foreground">{profile.bio}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Admin - Simple Profile */}
          {user?.role === "admin" && (
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Account Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InfoRow icon={User} label="Name" value={user?.name} />
                <InfoRow icon={Mail} label="Email" value={user?.email} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Helper component for displaying info rows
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
