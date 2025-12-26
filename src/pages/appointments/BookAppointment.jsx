"use client"

import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { doctorsApi } from "../../services/doctors.api"
import { appointmentsApi } from "../../services/appointments.api"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import Badge from "../../components/ui/Badge"
import { Calendar, Clock, Stethoscope, Star, DollarSign, CheckCircle, ArrowLeft, Search } from "lucide-react"

export default function BookAppointment() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("all")
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [step, setStep] = useState(1) // 1: Select Doctor, 2: Select Date/Time, 3: Confirm
  const [form, setForm] = useState({
    date: "",
    time: "",
    reason: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState({})
  const searchRef = useRef(null)

  useEffect(() => {
    doctorsApi.list().then((data) => {
      setDoctors(data)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (searchRef.current) searchRef.current.focus()
  }, [])

  const specialties = [...new Set(doctors.map((d) => d.specialty))]

  const filteredDoctors = doctors.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSpecialty = selectedSpecialty === "all" || d.specialty === selectedSpecialty
    return matchesSearch && matchesSpecialty
  })

  const handleSelectDoctor = (doctor) => {
    setSelectedDoctor(doctor)
    setStep(2)
  }

  const validateForm = () => {
    const newErrors = {}

    if (!form.date) {
      newErrors.date = "Please select a date"
    } else {
      const selectedDate = new Date(form.date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (selectedDate < today) {
        newErrors.date = "Date cannot be in the past"
      }
    }

    if (!form.time) {
      newErrors.time = "Please select a time"
    }

    if (!form.reason.trim()) {
      newErrors.reason = "Please provide a reason for the visit"
    } else if (form.reason.trim().length < 10) {
      newErrors.reason = "Please provide more details (at least 10 characters)"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setSubmitting(true)
    try {
      await appointmentsApi.create({
        patientId: user.patientId,
        doctorId: selectedDoctor.id,
        date: form.date,
        time: form.time,
        reason: form.reason,
        status: "Pending",
        notes: "",
        createdAt: new Date().toISOString().split("T")[0],
      })
      setSuccess(true)
      setErrors({})
      setStep(3)
    } catch (error) {
      console.error("Failed to book appointment:", error)
    } finally {
      setSubmitting(false)
    }
  }

  const resetBooking = () => {
    setSelectedDoctor(null)
    setStep(1)
    setForm({ date: "", time: "", reason: "" })
    setSuccess(false)
  }

  // Get minimum date (today)
  const today = new Date().toISOString().split("T")[0]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => (step > 1 ? setStep(step - 1) : navigate("/appointments"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Book Appointment</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {step === 1 && "Select a doctor to book an appointment"}
            {step === 2 && "Choose your preferred date and time"}
            {step === 3 && "Booking confirmed!"}
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2 sm:gap-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {step > s ? <CheckCircle className="w-4 h-4" /> : s}
            </div>
            {s < 3 && <div className={`w-8 sm:w-16 h-0.5 mx-2 ${step > s ? "bg-primary" : "bg-muted"}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Doctor */}
      {step === 1 && (
        <div className="space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search doctors by name or specialty..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background focus-ring"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="px-4 py-3 rounded-xl border border-border bg-background focus-ring"
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
            >
              <option value="all">All Specialties</option>
              {specialties.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Doctors Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 skeleton rounded-2xl" />
              ))}
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-12">
              <Stethoscope className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No doctors found matching your criteria</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDoctors.map((doctor, idx) => (
                <div
                  key={doctor.id}
                  className={`bg-card rounded-2xl border border-border p-5 hover:shadow-lg hover:border-primary/50 transition-all duration-300 cursor-pointer animate-fade-in group`}
                  style={{ animationDelay: `${idx * 100}ms` }}
                  onClick={() => handleSelectDoctor(doctor)}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      <Stethoscope className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{doctor.name}</h3>
                      <Badge variant="secondary" className="mt-1">
                        {doctor.specialty}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>{doctor.rating || "4.5"} rating</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{doctor.experience || "5+ years"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="w-4 h-4" />
                      <span>{doctor.consultationFee || 200} EGP</span>
                    </div>
                  </div>

                  <Button className="w-full mt-4 bg-transparent" variant="outline">
                    Select Doctor
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Select Date & Time */}
      {step === 2 && selectedDoctor && (
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Selected Doctor Card */}
          <div className="bg-card rounded-2xl border border-border p-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                <Stethoscope className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{selectedDoctor.name}</h3>
                <p className="text-muted-foreground">{selectedDoctor.specialty}</p>
                <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {selectedDoctor.workingHours || "09:00 - 17:00"}
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-3 h-3" />
                    {selectedDoctor.consultationFee || 200} EGP
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Date & Time Form */}
          <div className="bg-card rounded-2xl border border-border p-6 space-y-5">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Select Date & Time
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Preferred Date"
                  type="date"
                  min={today}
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
                  label="Preferred Time"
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
              <label className="block text-sm font-medium mb-1.5">
                Reason for Visit <span className="text-destructive">*</span>
              </label>
              <textarea
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[100px] resize-none"
                placeholder="Describe your symptoms or reason for appointment..."
                value={form.reason}
                onChange={(e) => {
                  setForm((f) => ({ ...f, reason: e.target.value }))
                  if (errors.reason) setErrors((e) => ({ ...e, reason: "" }))
                }}
              />
              {errors.reason && <p className="text-xs text-destructive mt-1">{errors.reason}</p>}
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!form.date || !form.time || !form.reason || submitting}
                className="flex-1"
              >
                {submitting ? "Booking..." : "Confirm Booking"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Confirmation */}
      {step === 3 && success && (
        <div className="max-w-lg mx-auto text-center py-8">
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6 animate-bounce-soft">
            <CheckCircle className="w-10 h-10 text-success" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Appointment Requested!</h2>
          <p className="text-muted-foreground mb-6">
            Your appointment request has been sent to {selectedDoctor?.name}. You will be notified once the doctor
            confirms your appointment.
          </p>

          <div className="bg-card rounded-2xl border border-border p-5 text-left mb-6">
            <h3 className="font-semibold mb-4">Appointment Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Doctor</span>
                <span className="font-medium">{selectedDoctor?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Specialty</span>
                <span>{selectedDoctor?.specialty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{form.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time</span>
                <span>{form.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge>Pending</Badge>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={resetBooking} className="flex-1 bg-transparent">
              Book Another
            </Button>
            <Button onClick={() => navigate("/appointments")} className="flex-1">
              View My Appointments
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
