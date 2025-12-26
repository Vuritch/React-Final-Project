"use client"

import Button from "../ui/Button"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"

export default function Pagination({ page, totalPages, onPageChange, showInfo = true }) {
  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 p-4 bg-card/50 rounded-2xl border border-border">
      {showInfo && (
        <p className="text-sm text-muted-foreground order-2 sm:order-1">
          Page <span className="font-bold text-foreground">{page}</span> of{" "}
          <span className="font-bold text-foreground">{totalPages}</span>
        </p>
      )}

      <div className="flex items-center gap-1.5 order-1 sm:order-2">
        {/* First page */}
        <Button
          variant="ghost"
          size="sm"
          disabled={!canPrev}
          onClick={() => onPageChange(1)}
          className="hidden sm:flex rounded-xl"
        >
          <ChevronsLeft className="w-4 h-4" />
        </Button>

        {/* Previous */}
        <Button
          variant="ghost"
          size="sm"
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
          className="rounded-xl"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline ml-1">Prev</span>
        </Button>

        {/* Page numbers - desktop only */}
        <div className="hidden md:flex items-center gap-1.5">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum
            if (totalPages <= 5) {
              pageNum = i + 1
            } else if (page <= 3) {
              pageNum = i + 1
            } else if (page >= totalPages - 2) {
              pageNum = totalPages - 4 + i
            } else {
              pageNum = page - 2 + i
            }

            return (
              <Button
                key={pageNum}
                variant={page === pageNum ? "default" : "ghost"}
                size="sm"
                onClick={() => onPageChange(pageNum)}
                className={`w-10 h-10 rounded-xl ${page === pageNum ? "shadow-lg shadow-primary/25" : ""}`}
              >
                {pageNum}
              </Button>
            )
          })}
        </div>

        {/* Mobile page indicator */}
        <span className="md:hidden px-4 py-2 text-sm font-bold bg-accent rounded-xl">
          {page} / {totalPages}
        </span>

        {/* Next */}
        <Button
          variant="ghost"
          size="sm"
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
          className="rounded-xl"
        >
          <span className="hidden sm:inline mr-1">Next</span>
          <ChevronRight className="w-4 h-4" />
        </Button>

        {/* Last page */}
        <Button
          variant="ghost"
          size="sm"
          disabled={!canNext}
          onClick={() => onPageChange(totalPages)}
          className="hidden sm:flex rounded-xl"
        >
          <ChevronsRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
