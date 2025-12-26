"use client"

import { X, AlertTriangle } from "lucide-react"
import Button from "../ui/Button"

export default function ConfirmDialog({
  open,
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
}) {
  const isDialogOpen = open ?? isOpen
  const dialogMessage = message ?? description

  if (!isDialogOpen) return null

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm()
    }
  }

  const handleClose = () => {
    if (onClose) {
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-foreground/20 backdrop-blur-md" onClick={handleClose} />

      {/* Dialog */}
      <div className="relative bg-card/95 backdrop-blur-xl border border-border rounded-3xl shadow-2xl max-w-md w-full p-8 animate-scale-in">
        {/* Decorative top border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-destructive via-destructive/50 to-destructive rounded-t-3xl" />

        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-xl hover:bg-accent transition-all duration-300 hover:rotate-90"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-destructive/20 to-destructive/10 flex items-center justify-center mb-5 mx-auto">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>

        {/* Content */}
        <div className="text-center">
          <h3 className="text-xl font-bold mb-3">{title}</h3>
          <p className="text-sm text-muted-foreground mb-8 leading-relaxed">{dialogMessage}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={handleClose} className="min-w-[100px] bg-transparent">
            {cancelText}
          </Button>
          <Button variant={variant} onClick={handleConfirm} className="min-w-[100px]">
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  )
}
