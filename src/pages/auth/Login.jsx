"use client"

import { useState, useRef, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import Button from "../../components/ui/Button"
import Input from "../../components/ui/Input"
import { authApi } from "../../services/auth.api"
import { Heart, Stethoscope, UserRound, Shield, ArrowRight, Sparkles, Star } from "lucide-react"
import { demoLogin } from "../../services/demoLogin"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const emailInputRef = useRef(null)
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    emailInputRef.current?.focus()
  }, [])

  const validateForm = () => {
    const newErrors = {}
    if (!email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email"
    }
    if (!password) {
      newErrors.password = "Password is required"
    } else if (password.length < 4) {
      newErrors.password = "Password must be at least 4 characters"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleLogin = async (e) => {
    e?.preventDefault()
    if (!validateForm()) return
    setError("")
    setLoading(true)
    try {
      const user = await authApi.login(email, password)
      if (!user) {
        setError("Invalid email or password")
        setLoading(false)
        return
      }
      login(user)
      navigate("/")
    } catch {
      setError("An error occurred. Please try again.")
      setLoading(false)
    }
  }

  const handleDemoLogin = async (email) => {
    setError("")
    setLoading(true)
    try {
      const user = await demoLogin(email)
      login(user)
      navigate("/")
    } catch (err) {
      setError("Demo login failed. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 pattern-dots opacity-30" />
        <div className="absolute inset-0 pattern-circles" />

        {/* Animated gradient orbs */}
        <div className="absolute -top-1/3 -right-1/3 w-[800px] h-[800px] bg-gradient-to-br from-primary/25 via-primary/10 to-transparent rounded-full blur-3xl animate-float" />
        <div
          className="absolute -bottom-1/3 -left-1/3 w-[700px] h-[700px] bg-gradient-to-tr from-success/20 via-success/5 to-transparent rounded-full blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-medical-teal/15 to-transparent rounded-full blur-3xl animate-morph" />

        {/* Floating decorative elements */}
        <div className="absolute top-20 left-20 w-4 h-4 bg-primary/30 rounded-full animate-bounce-soft" />
        <div
          className="absolute top-40 right-32 w-3 h-3 bg-success/30 rounded-full animate-bounce-soft"
          style={{ animationDelay: "0.5s" }}
        />
        <div
          className="absolute bottom-32 left-40 w-5 h-5 bg-warning/30 rounded-full animate-bounce-soft"
          style={{ animationDelay: "1s" }}
        />
        <Star className="absolute top-32 right-1/4 w-6 h-6 text-primary/20 animate-pulse-soft" />
        <Star
          className="absolute bottom-40 left-1/4 w-4 h-4 text-success/20 animate-pulse-soft"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        <div className="text-center mb-10">
          <div className="relative inline-flex">
            <div className="absolute inset-0 bg-gradient-to-br from-primary to-success rounded-3xl blur-2xl opacity-40 animate-pulse-soft" />
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-primary via-primary to-medical-teal shadow-2xl shadow-primary/40 relative animate-glow">
              <Heart className="w-12 h-12 text-white animate-heartbeat" />
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/30 to-transparent" />
            </div>
          </div>
          <h1 className="text-5xl font-bold gradient-text mt-6 animate-text-glow">MediCare</h1>
          <p className="text-sm text-muted-foreground mt-3 flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-primary animate-pulse-soft" />
            Healthcare Excellence Platform
            <Sparkles className="w-4 h-4 text-primary animate-pulse-soft" />
          </p>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary via-medical-teal to-success rounded-[2rem] opacity-20 group-hover:opacity-40 blur-lg transition-opacity duration-500" />
          <div className="bg-card/90 backdrop-blur-2xl rounded-3xl border border-border shadow-2xl p-8 space-y-6 relative">
            {/* Decorative pattern */}
            <div className="absolute inset-0 pattern-grid opacity-10 rounded-3xl" />

            <div className="text-center relative z-10">
              <h2 className="text-2xl font-bold">Welcome back</h2>
              <p className="text-sm text-muted-foreground mt-2">Sign in to your account to continue</p>
            </div>

            {error && (
              <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-fade-in flex items-center gap-2 relative z-10">
                <div className="w-2 h-2 rounded-full bg-destructive animate-pulse-soft" />
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5 relative z-10">
              <div>
                <Input
                  ref={emailInputRef}
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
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
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((e) => ({ ...e, password: "" }))
                  }}
                  placeholder="Enter your password"
                  disabled={loading}
                  required
                />
                {errors.password && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.password}</p>}
              </div>
              <Button className="w-full py-4" disabled={loading}>
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Signing in...
                  </div>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </form>

            <div className="flex items-center gap-4 relative z-10">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Quick Demo</span>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
            </div>

            <div className="grid gap-3 relative z-10">
              <DemoCard
                role="Administrator"
                email="admin@clinic.com"
                description="Full system access & control"
                icon={Shield}
                color="primary"
                onClick={() => handleDemoLogin("admin@clinic.com")}
                disabled={loading}
              />
              <DemoCard
                role="Doctor"
                email="doctor@clinic.com"
                description="Patient & appointment management"
                icon={Stethoscope}
                color="success"
                onClick={() => handleDemoLogin("doctor@clinic.com")}
                disabled={loading}
              />
              <DemoCard
                role="Patient"
                email="patient@clinic.com"
                description="View records & book appointments"
                icon={UserRound}
                color="teal"
                onClick={() => handleDemoLogin("patient@clinic.com")}
                disabled={loading}
              />
            </div>

            <p className="text-center text-sm text-muted-foreground relative z-10">
              {"Don't have an account? "}
              <Link
                to="/register"
                className="text-primary font-semibold hover:underline underline-offset-4 fancy-underline"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8 flex items-center justify-center gap-2">
          <Star className="w-3 h-3 text-primary" />
          Trusted by healthcare professionals worldwide
          <Star className="w-3 h-3 text-primary" />
        </p>
      </div>
    </div>
  )
}

function DemoCard({ role, description, icon: Icon, color, onClick, disabled }) {
  const colors = {
    primary: {
      bg: "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent",
      hover: "hover:from-primary/20 hover:via-primary/10 hover:to-primary/5",
      border: "border-primary/20 hover:border-primary/40",
      icon: "from-primary via-primary/90 to-primary/80",
      text: "text-primary",
      glow: "group-hover:shadow-primary/20",
    },
    success: {
      bg: "bg-gradient-to-r from-success/10 via-success/5 to-transparent",
      hover: "hover:from-success/20 hover:via-success/10 hover:to-success/5",
      border: "border-success/20 hover:border-success/40",
      icon: "from-success via-success/90 to-success/80",
      text: "text-success",
      glow: "group-hover:shadow-success/20",
    },
    teal: {
      bg: "bg-gradient-to-r from-medical-teal/10 via-medical-teal/5 to-transparent",
      hover: "hover:from-medical-teal/20 hover:via-medical-teal/10 hover:to-medical-teal/5",
      border: "border-medical-teal/20 hover:border-medical-teal/40",
      icon: "from-medical-teal via-medical-teal/90 to-medical-teal/80",
      text: "text-medical-teal",
      glow: "group-hover:shadow-medical-teal/20",
    },
  }

  const c = colors[color]

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center gap-4 p-4 rounded-2xl border transition-all duration-500
        ${c.bg} ${c.hover} ${c.border}
        hover:shadow-xl ${c.glow} hover:scale-[1.02] hover:-translate-y-1
        active:scale-100 disabled:opacity-50 disabled:pointer-events-none
        group relative overflow-hidden
      `}
    >
      {/* Decorative element */}
      <div className="absolute -right-8 -top-8 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative">
        <div
          className={`absolute inset-0 bg-gradient-to-br ${c.icon} rounded-xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity`}
        />
        <div
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.icon} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 relative`}
        >
          <Icon className="w-6 h-6 text-white" />
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/30 to-transparent" />
        </div>
      </div>
      <div className="flex-1 text-left relative z-10">
        <p className="font-bold text-foreground">{role}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <ArrowRight
        className={`w-5 h-5 ${c.text} opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300`}
      />
    </button>
  )
}
