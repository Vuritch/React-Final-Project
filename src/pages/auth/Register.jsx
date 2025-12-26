"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import { Heart, ArrowRight, Sparkles, UserRound, Stethoscope } from "lucide-react"
import { authApi } from "../../services/auth.api"
import { useAuth } from "../../context/AuthContext"
import { patientsApi } from "../../services/patients.api"
import { doctorsApi } from "../../services/doctors.api"

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "patient",
    age: "",
    gender: "",
    bloodType: "",
    address: "",
    emergencyContact: "",
    allergies: "",
    specialty: "",
    experience: "",
    education: "",
    consultationFee: "",
    bio: "",
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const navigate = useNavigate()
  const { login } = useAuth()

  const validateForm = () => {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = "Name is required"
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!form.password) {
      newErrors.password = "Password is required"
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone is required"
    } else if (!/^\d{10,15}$/.test(form.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Please enter a valid phone number (10-15 digits)"
    }

    if (form.role === "patient") {
      if (!form.age) {
        newErrors.age = "Age is required"
      } else if (form.age < 0 || form.age > 150) {
        newErrors.age = "Please enter a valid age"
      }
      if (!form.gender) {
        newErrors.gender = "Gender is required"
      }
    }

    if (form.role === "doctor") {
      if (!form.specialty.trim()) {
        newErrors.specialty = "Specialty is required"
      }
      if (!form.experience) {
        newErrors.experience = "Experience is required"
      } else if (form.experience < 0) {
        newErrors.experience = "Please enter valid experience"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setError("")
    setLoading(true)

    try {
      const newUser = await authApi.register(form)

      if (form.role === "patient") {
        const patientRecord = await patientsApi.create({
          name: form.name,
          email: form.email,
          phone: form.phone,
          age: Number.parseInt(form.age),
          gender: form.gender,
          bloodType: form.bloodType || "",
          address: form.address || "",
          emergencyContact: form.emergencyContact || "",
          allergies: form.allergies || "",
          notes: "",
          createdAt: new Date().toISOString().split("T")[0],
        })
        newUser.patientId = patientRecord.id
      } else if (form.role === "doctor") {
        const doctorRecord = await doctorsApi.create({
          name: form.name,
          email: form.email,
          phone: form.phone,
          specialty: form.specialty,
          experience: `${form.experience} years`,
          education: form.education || "",
          bio: form.bio || "",
          consultationFee: Number.parseInt(form.consultationFee) || 0,
          availableDays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
          workingHours: "09:00 - 17:00",
          rating: 0,
        })
        newUser.doctorId = doctorRecord.id
      }

      login(newUser)
      navigate("/")
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full pattern-dots opacity-30" />
        <div className="absolute -top-1/3 -left-1/3 w-2/3 h-2/3 bg-gradient-to-br from-success/15 to-transparent rounded-full blur-3xl animate-float" />
        <div
          className="absolute -bottom-1/3 -right-1/3 w-2/3 h-2/3 bg-gradient-to-tr from-primary/15 to-transparent rounded-full blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <div className="w-full max-w-2xl relative z-10 animate-scale-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-medical-green shadow-2xl shadow-primary/30 mb-5 animate-glow">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold gradient-text">MediCare</h1>
          <p className="text-sm text-muted-foreground mt-2 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Healthcare Excellence Platform
          </p>
        </div>

        {/* Register Card */}
        <div className="bg-card/95 backdrop-blur-xl rounded-3xl border border-border shadow-2xl p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Create Account</h2>
            <p className="text-sm text-muted-foreground mt-2">Join our healthcare management system</p>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-fade-in flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-destructive animate-pulse-soft" />
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-5">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold mb-3">Register As</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "patient" })}
                  className={`p-4 rounded-2xl border-2 transition-all duration-300 flex items-center gap-3 ${
                    form.role === "patient"
                      ? "border-primary bg-primary/10 shadow-lg shadow-primary/20"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      form.role === "patient" ? "bg-gradient-to-br from-primary to-primary/80" : "bg-muted"
                    }`}
                  >
                    <UserRound
                      className={`w-5 h-5 ${form.role === "patient" ? "text-white" : "text-muted-foreground"}`}
                    />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Patient</p>
                    <p className="text-xs text-muted-foreground">Book appointments</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "doctor" })}
                  className={`p-4 rounded-2xl border-2 transition-all duration-300 flex items-center gap-3 ${
                    form.role === "doctor"
                      ? "border-success bg-success/10 shadow-lg shadow-success/20"
                      : "border-border hover:border-success/30"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      form.role === "doctor" ? "bg-gradient-to-br from-success to-success/80" : "bg-muted"
                    }`}
                  >
                    <Stethoscope
                      className={`w-5 h-5 ${form.role === "doctor" ? "text-white" : "text-muted-foreground"}`}
                    />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">Doctor</p>
                    <p className="text-xs text-muted-foreground">Manage patients</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Common fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Full Name"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value })
                    if (errors.name) setErrors((e) => ({ ...e, name: "" }))
                  }}
                  placeholder="Enter your full name"
                  disabled={loading}
                  required
                />
                {errors.name && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.name}</p>}
              </div>
              <div>
                <Input
                  label="Phone Number"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value })
                    if (errors.phone) setErrors((e) => ({ ...e, phone: "" }))
                  }}
                  placeholder="Enter your phone number"
                  disabled={loading}
                  required
                />
                {errors.phone && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Email Address"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value })
                    if (errors.email) setErrors((e) => ({ ...e, email: "" }))
                  }}
                  placeholder="Enter your email"
                  disabled={loading}
                  required
                />
                {errors.email && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.email}</p>}
              </div>
              <div>
                <Input
                  label="Password"
                  type="password"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value })
                    if (errors.password) setErrors((e) => ({ ...e, password: "" }))
                  }}
                  placeholder="Create a password"
                  disabled={loading}
                  required
                />
                {errors.password && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.password}</p>}
              </div>
            </div>

            {form.role === "patient" && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Input
                      label="Age"
                      type="number"
                      value={form.age}
                      onChange={(e) => {
                        setForm({ ...form, age: e.target.value })
                        if (errors.age) setErrors((e) => ({ ...e, age: "" }))
                      }}
                      placeholder="Age"
                      disabled={loading}
                      required
                    />
                    {errors.age && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.age}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Gender <span className="text-destructive">*</span>
                    </label>
                    <select
                      className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus-ring hover:border-primary/30 transition-all duration-300"
                      value={form.gender}
                      onChange={(e) => {
                        setForm({ ...form, gender: e.target.value })
                        if (errors.gender) setErrors((e) => ({ ...e, gender: "" }))
                      }}
                      disabled={loading}
                      required
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {errors.gender && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.gender}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Blood Type</label>
                    <select
                      className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus-ring hover:border-primary/30 transition-all duration-300"
                      value={form.bloodType}
                      onChange={(e) => setForm({ ...form, bloodType: e.target.value })}
                      disabled={loading}
                    >
                      <option value="">Select</option>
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
                <div>
                  <Input
                    label="Address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Enter your address"
                    disabled={loading}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Input
                      label="Emergency Contact"
                      type="tel"
                      value={form.emergencyContact}
                      onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                      placeholder="Emergency contact number"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <Input
                      label="Allergies"
                      value={form.allergies}
                      onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                      placeholder="Any allergies (optional)"
                      disabled={loading}
                    />
                  </div>
                </div>
              </>
            )}

            {form.role === "doctor" && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Input
                      label="Specialty"
                      value={form.specialty}
                      onChange={(e) => {
                        setForm({ ...form, specialty: e.target.value })
                        if (errors.specialty) setErrors((e) => ({ ...e, specialty: "" }))
                      }}
                      placeholder="e.g., Cardiology, Dermatology"
                      disabled={loading}
                      required
                    />
                    {errors.specialty && (
                      <p className="text-xs text-destructive mt-1.5 font-medium">{errors.specialty}</p>
                    )}
                  </div>
                  <div>
                    <Input
                      label="Years of Experience"
                      type="number"
                      value={form.experience}
                      onChange={(e) => {
                        setForm({ ...form, experience: e.target.value })
                        if (errors.experience) setErrors((e) => ({ ...e, experience: "" }))
                      }}
                      placeholder="Years of experience"
                      disabled={loading}
                      required
                    />
                    {errors.experience && (
                      <p className="text-xs text-destructive mt-1.5 font-medium">{errors.experience}</p>
                    )}
                  </div>
                </div>
                <div>
                  <Input
                    label="Education"
                    value={form.education}
                    onChange={(e) => setForm({ ...form, education: e.target.value })}
                    placeholder="Medical school or university"
                    disabled={loading}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Input
                      label="Consultation Fee (EGP)"
                      type="number"
                      value={form.consultationFee}
                      onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                      placeholder="200"
                      disabled={loading}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Bio (Optional)</label>
                  <textarea
                    className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[100px] hover:border-primary/30 transition-all duration-300 resize-none"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Brief description of your practice and expertise"
                    disabled={loading}
                  />
                </div>
              </>
            )}

            <Button className="w-full py-3.5" disabled={loading}>
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Creating Account...
                </div>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-semibold hover:underline underline-offset-4">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
