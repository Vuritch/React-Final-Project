"use client"

import { useEffect, useRef } from "react"
import { X, Sparkles } from "lucide-react"

export default function Modal({ open, title, onClose, children, size = "md" }) {
  const modalRef = useRef(null)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
      modalRef.current?.focus()
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && open) onClose()
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [open, onClose])

  if (!open) return null

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-foreground/30 backdrop-blur-xl" />

      {/* Decorative glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-float pointer-events-none" />
      <div
        className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-success/20 rounded-full blur-3xl animate-float pointer-events-none"
        style={{ animationDelay: "2s" }}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className={`
          relative w-full ${sizes[size]} 
          bg-card/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-border
          animate-scale-in overflow-hidden
        `}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-medical-teal to-success" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border bg-gradient-to-r from-accent/50 to-transparent relative">
          <div className="absolute inset-0 pattern-dots opacity-20" />
          <h2 className="text-lg font-bold flex items-center gap-2 relative z-10">
            <Sparkles className="w-5 h-5 text-primary animate-pulse-soft" />
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl hover:bg-accent text-muted-foreground hover:text-foreground transition-all duration-300 hover:rotate-90 hover:scale-110 relative z-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
