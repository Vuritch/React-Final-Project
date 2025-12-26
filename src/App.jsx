"use client"

import { Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, useAuth } from "./context/AuthContext"
import { ThemeProvider } from "./context/ThemeContext"

import PageShell from "./components/layout/PageShell"
import Login from "./pages/auth/Login"
import Register from "./pages/auth/Register"
import NotFound from "./pages/notfound/NotFound"

import DashboardHome from "./pages/dashboard/DashboardHome"
import PatientsList from "./pages/patients/PatientsList"
import PatientDetails from "./pages/patients/PatientDetails"
import DoctorsList from "./pages/doctors/DoctorsList"
import DoctorDetails from "./pages/doctors/DoctorDetails"
import AppointmentsList from "./pages/appointments/AppointmentsList"
import BookAppointment from "./pages/appointments/BookAppointment"
import AddMedicalRecord from "./pages/appointments/AddMedicalRecord"
import MedicalRecordsList from "./pages/medical-records/MedicalRecordsList"
import PrescriptionsList from "./pages/prescriptions/PrescriptionsList"
import ProfilePage from "./pages/profile/ProfilePage"
import NotificationsList from "./pages/notifications/NotificationsList"

// Protected Route Component - uses useAuth hook (which uses useContext internally)
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" />
  }

  // Check role-based access
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />
  }

  return children
}

// Main App Routes
function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes - wrapped in PageShell layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <PageShell>
              <DashboardHome />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Patients - Admin and Doctor only */}
      <Route
        path="/patients"
        element={
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <PageShell>
              <PatientsList user={user} />
            </PageShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/patients/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "doctor"]}>
            <PageShell>
              <PatientDetails user={user} />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Doctors - Admin only for list, all roles can view details */}
      <Route
        path="/doctors"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <PageShell>
              <DoctorsList user={user} />
            </PageShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctors/:id"
        element={
          <ProtectedRoute>
            <PageShell>
              <DoctorDetails />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Appointments - All roles */}
      <Route
        path="/appointments"
        element={
          <ProtectedRoute>
            <PageShell>
              <AppointmentsList user={user} />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Book Appointment - Patient only */}
      <Route
        path="/appointments/book"
        element={
          <ProtectedRoute allowedRoles={["patient"]}>
            <PageShell>
              <BookAppointment />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Add Medical Record - Doctor only */}
      <Route
        path="/appointments/:id/add-record"
        element={
          <ProtectedRoute allowedRoles={["doctor"]}>
            <PageShell>
              <AddMedicalRecord />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Medical Records - All roles */}
      <Route
        path="/medical-records"
        element={
          <ProtectedRoute>
            <PageShell>
              <MedicalRecordsList />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Prescriptions - All roles */}
      <Route
        path="/prescriptions"
        element={
          <ProtectedRoute>
            <PageShell>
              <PrescriptionsList />
            </PageShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <PageShell>
              <NotificationsList />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* Profile - All roles */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <PageShell>
              <ProfilePage />
            </PageShell>
          </ProtectedRoute>
        }
      />

      {/* 404 Route */}
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" />} />
    </Routes>
  )
}

// Main App Component - wraps everything with Context Providers
export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppRoutes />
      </ThemeProvider>
    </AuthProvider>
  )
}
