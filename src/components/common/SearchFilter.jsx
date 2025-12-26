"use client"

import { Search, X, SlidersHorizontal } from "lucide-react"

export default function SearchFilter({
  search,
  onSearchChange,
  placeholder = "Search...",
  filters = [],
  onClear,
  totalResults,
}) {
  const hasActiveFilters = search || filters.some((f) => f.value && f.value !== "all")

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search input */}
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-all duration-300" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-11 pr-10 py-3 rounded-2xl border border-border bg-background
              focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
              hover:border-primary/30
              transition-all duration-300 text-sm placeholder:text-muted-foreground/60"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-accent transition-all duration-300 hover:scale-110"
            >
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Filters */}
        {filters.map((filter) => (
          <div key={filter.id} className="relative group">
            <select
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="appearance-none w-full sm:w-auto min-w-[160px] pl-4 pr-11 py-3 rounded-2xl border border-border bg-background
                focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
                hover:border-primary/30
                transition-all duration-300 text-sm cursor-pointer font-medium"
            >
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <SlidersHorizontal className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        ))}
      </div>

      {/* Results info & Clear */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">{totalResults}</span> result
          {totalResults !== 1 ? "s" : ""} found
        </p>

        {hasActiveFilters && onClear && (
          <button
            onClick={onClear}
            className="text-sm text-primary hover:text-primary/80 font-semibold transition-all duration-300 flex items-center gap-1.5 hover:gap-2"
          >
            <X className="w-3.5 h-3.5" />
            Clear all filters
          </button>
        )}
      </div>
    </div>
  )
}
