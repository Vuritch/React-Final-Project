"use client"

import { Link } from "react-router-dom"
import Button from "../../components/ui/Button"
import { Home, ArrowLeft, Heart, Sparkles } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full pattern-dots opacity-30" />
        <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="text-center animate-scale-in relative z-10">
        <div className="relative mb-10">
          <h1 className="text-[150px] sm:text-[200px] font-bold text-muted/10 leading-none select-none">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-primary to-medical-green flex items-center justify-center animate-float shadow-2xl shadow-primary/30">
              <Heart className="w-14 h-14 text-white" />
            </div>
          </div>
        </div>

        <h2 className="text-3xl sm:text-4xl font-bold gradient-text mb-4">Page Not Found</h2>
        <p className="text-muted-foreground max-w-md mx-auto mb-10 text-lg">
          {"The page you're looking for doesn't exist or has been moved. Let's get you back on track."}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button variant="outline" onClick={() => window.history.back()} size="lg">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
          <Link to="/">
            <Button size="lg">
              <Home className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <p className="text-sm text-muted-foreground mt-12 flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          MediCare Healthcare Platform
        </p>
      </div>
    </div>
  )
}
