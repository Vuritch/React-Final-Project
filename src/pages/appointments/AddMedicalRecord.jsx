"use client"

import { useEffect, useState, useRef } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { appointmentsApi } from "../../services/appointments.api"
import { patientsApi } from "../../services/patients.api"
import { medicalRecordsApi } from "../../services/medicalRecords.api"
import { prescriptionsApi } from "../../services/prescriptions.api"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import Badge from "../../components/ui/Badge"
import { ArrowLeft, Save, Plus, Trash2, FileText, Pill, Activity, User, Calendar, CheckCircle } from "lucide-react"

export default function AddMedicalRecord() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [appointment, setAppointment] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  // Medical Record Form
  const [recordForm, setRecordForm] = useState({
    diagnosis: "",
    symptoms: "",
    treatment: "",
    notes: "",
    vitals: {
      bloodPressure: "",
      heartRate: "",
      temperature: "",
      weight: "",
    },
  })

  // Prescription Form
  const [addPrescription, setAddPrescription] = useState(false)
  const [medications, setMedications] = useState([{ name: "", dosage: "", duration: "", instructions: "" }])
  const [prescriptionNotes, setPrescriptionNotes] = useState("")

  const diagnosisRef = useRef(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [appointments, patients] = await Promise.all([appointmentsApi.list(), patientsApi.list()])
        const apt = appointments.find((a) => String(a.id) === String(id))
        if (apt) {
          setAppointment(apt)
          const pt = patients.find((p) => String(p.id) === String(apt.patientId))
          setPatient(pt)
        }
      } catch (error) {
        console.error("Failed to load data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id])

  useEffect(() => {
    if (!loading && diagnosisRef.current) {
      diagnosisRef.current.focus()
    }
  }, [loading])

  const addMedication = () => {
    setMedications([...medications, { name: "", dosage: "", duration: "", instructions: "" }])
  }

  const removeMedication = (index) => {
    setMedications(medications.filter((_, i) => i !== index))
  }

  const updateMedication = (index, field, value) => {
    const updated = [...medications]
    updated[index][field] = value
    setMedications(updated)
  }

  const handleSubmit = async () => {
    if (!recordForm.diagnosis) return

    setSaving(true)
    try {
      // Create Medical Record
      const record = await medicalRecordsApi.create({
        patientId: appointment.patientId,
        doctorId: user.doctorId,
        appointmentId: appointment.id,
        date: new Date().toISOString().split("T")[0],
        diagnosis: recordForm.diagnosis,
        symptoms: recordForm.symptoms,
        treatment: recordForm.treatment,
        notes: recordForm.notes,
        vitals: recordForm.vitals,
      })

      // Create Prescription if medications added
      if (addPrescription && medications.some((m) => m.name)) {
        await prescriptionsApi.create({
          patientId: appointment.patientId,
          doctorId: user.doctorId,
          medicalRecordId: record.id,
          date: new Date().toISOString().split("T")[0],
          medications: medications.filter((m) => m.name),
          notes: prescriptionNotes,
          status: "Active",
        })
      }

      // Update appointment status to Completed
      await appointmentsApi.update(appointment.id, {
        ...appointment,
        status: "Completed",
      })

      setSuccess(true)
    } catch (error) {
      console.error("Failed to save:", error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-48 skeleton rounded-lg" />
        <div className="h-64 skeleton rounded-2xl" />
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Appointment not found</p>
        <Button variant="outline" className="mt-4 bg-transparent" onClick={() => navigate("/appointments")}>
          Back to Appointments
        </Button>
      </div>
    )
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto text-center py-12 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-success" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Record Added Successfully!</h2>
        <p className="text-muted-foreground mb-6">
          The medical record {addPrescription ? "and prescription have" : "has"} been saved and the appointment has been
          marked as completed.
        </p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={() => navigate("/medical-records")}>
            View Records
          </Button>
          <Button onClick={() => navigate("/appointments")}>Back to Appointments</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Add Medical Record</h1>
          <p className="text-sm text-muted-foreground mt-1">Document the appointment findings</p>
        </div>
      </div>

      {/* Patient Info Card */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{patient?.name || "Patient"}</h3>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {appointment.date} at {appointment.time}
              </span>
              {patient?.age && <span>Age: {patient.age}</span>}
              {patient?.bloodType && <span>Blood: {patient.bloodType}</span>}
            </div>
            {patient?.allergies && (
              <Badge variant="destructive" className="mt-2">
                Allergies: {patient.allergies}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Medical Record Form */}
      <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Medical Record
        </h3>

        {/* Vitals */}
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Vital Signs
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input
              label="Blood Pressure"
              placeholder="120/80"
              value={recordForm.vitals.bloodPressure}
              onChange={(e) => setRecordForm((f) => ({ ...f, vitals: { ...f.vitals, bloodPressure: e.target.value } }))}
            />
            <Input
              label="Heart Rate (bpm)"
              placeholder="72"
              value={recordForm.vitals.heartRate}
              onChange={(e) => setRecordForm((f) => ({ ...f, vitals: { ...f.vitals, heartRate: e.target.value } }))}
            />
            <Input
              label="Temperature (°C)"
              placeholder="36.8"
              value={recordForm.vitals.temperature}
              onChange={(e) => setRecordForm((f) => ({ ...f, vitals: { ...f.vitals, temperature: e.target.value } }))}
            />
            <Input
              label="Weight (kg)"
              placeholder="70"
              value={recordForm.vitals.weight}
              onChange={(e) => setRecordForm((f) => ({ ...f, vitals: { ...f.vitals, weight: e.target.value } }))}
            />
          </div>
        </div>

        {/* Diagnosis & Symptoms */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Diagnosis <span className="text-destructive">*</span>
            </label>
            <textarea
              ref={diagnosisRef}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[100px] resize-none"
              placeholder="Enter diagnosis..."
              value={recordForm.diagnosis}
              onChange={(e) => setRecordForm((f) => ({ ...f, diagnosis: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Symptoms</label>
            <textarea
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[100px] resize-none"
              placeholder="Patient reported symptoms..."
              value={recordForm.symptoms}
              onChange={(e) => setRecordForm((f) => ({ ...f, symptoms: e.target.value }))}
            />
          </div>
        </div>

        {/* Treatment & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Treatment</label>
            <textarea
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[100px] resize-none"
              placeholder="Recommended treatment..."
              value={recordForm.treatment}
              onChange={(e) => setRecordForm((f) => ({ ...f, treatment: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Additional Notes</label>
            <textarea
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[100px] resize-none"
              placeholder="Any additional notes..."
              value={recordForm.notes}
              onChange={(e) => setRecordForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Prescription Section */}
      <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Pill className="w-5 h-5 text-primary" />
            Prescription
          </h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={addPrescription}
              onChange={(e) => setAddPrescription(e.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm">Add prescription</span>
          </label>
        </div>

        {addPrescription && (
          <div className="space-y-4 animate-fade-in">
            {medications.map((med, index) => (
              <div key={index} className="bg-accent/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Medication {index + 1}</span>
                  {medications.length > 1 && (
                    <Button variant="ghost" size="sm" onClick={() => removeMedication(index)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Medication Name"
                    placeholder="e.g., Amoxicillin 500mg"
                    value={med.name}
                    onChange={(e) => updateMedication(index, "name", e.target.value)}
                  />
                  <Input
                    label="Dosage"
                    placeholder="e.g., 1 tablet 3x daily"
                    value={med.dosage}
                    onChange={(e) => updateMedication(index, "dosage", e.target.value)}
                  />
                  <Input
                    label="Duration"
                    placeholder="e.g., 7 days"
                    value={med.duration}
                    onChange={(e) => updateMedication(index, "duration", e.target.value)}
                  />
                  <Input
                    label="Instructions"
                    placeholder="e.g., Take after meals"
                    value={med.instructions}
                    onChange={(e) => updateMedication(index, "instructions", e.target.value)}
                  />
                </div>
              </div>
            ))}

            <Button variant="outline" onClick={addMedication} className="w-full bg-transparent">
              <Plus className="w-4 h-4 mr-2" />
              Add Another Medication
            </Button>

            <div>
              <label className="block text-sm font-medium mb-1.5">Prescription Notes</label>
              <textarea
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-ring min-h-[80px] resize-none"
                placeholder="Special instructions for the patient..."
                value={prescriptionNotes}
                onChange={(e) => setPrescriptionNotes(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate("/appointments")}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!recordForm.diagnosis || saving}>
          <Save className="w-4 h-4 mr-2" />
          {saving ? "Saving..." : "Save Record"}
        </Button>
      </div>
    </div>
  )
}
