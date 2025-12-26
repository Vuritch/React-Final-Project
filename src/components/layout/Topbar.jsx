"use client"

import { useRef, useState, useEffect } from "react"
import Button from "../ui/Button"
import { Moon, Sun, LogOut, Bell, Search, Menu, X } from "lucide-react"

export default function Topbar({ user, logout, dark, toggleTheme, onMenuClick }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const searchInputRef = useRef(null)

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [searchOpen])

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 md:px-6 py-4 bg-card/60 backdrop-blur-2xl border-b border-border animate-slide-in-down relative overflow-hidden">
      <div className="absolute inset-0 pattern-dots opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="p-2.5 rounded-xl hover:bg-accent lg:hidden transition-all duration-300 hover:scale-110 relative z-10"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="hidden sm:block flex-1 max-w-md relative z-10">
        <div className={`relative group transition-all duration-300 ${searchFocused ? "scale-105" : ""}`}>
          <div
            className={`absolute -inset-1 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 rounded-3xl blur-lg transition-opacity duration-300 ${searchFocused ? "opacity-100" : "opacity-0"}`}
          />
          <Search
            className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-all duration-300 ${searchFocused ? "text-primary scale-110" : "text-muted-foreground"}`}
          />
          <input
            type="text"
            placeholder="Search patients, appointments..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-accent/50 border border-border 
              focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary 
              focus:bg-background transition-all duration-300 text-sm relative
              placeholder:text-muted-foreground/70"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground bg-muted rounded-lg border border-border">
            <span className="text-[10px]">⌘</span>K
          </kbd>
        </div>
      </div>

      {/* Mobile search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-xl z-50 p-4 sm:hidden animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search..."
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-accent border border-primary/20 
                  focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
              />
            </div>
            <button
              onClick={() => setSearchOpen(false)}
              className="p-3 rounded-xl hover:bg-accent transition-all duration-300 hover:rotate-90"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-1.5 relative z-10">
        {/* Mobile search button */}
        <button
          onClick={() => setSearchOpen(true)}
          className="p-2.5 rounded-xl hover:bg-accent sm:hidden transition-all duration-300"
          aria-label="Search"
        >
          <Search className="w-5 h-5 text-muted-foreground" />
        </button>

        <button
          className="relative p-2.5 rounded-xl hover:bg-accent transition-all duration-300 group"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-all duration-300 group-hover:scale-110 group-hover:rotate-12" />
          <span className="absolute top-1 right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive ring-2 ring-card" />
          </span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl hover:bg-accent transition-all duration-300 group relative overflow-hidden"
          aria-label="Toggle theme"
        >
          <div className="relative">
            {dark ? (
              <Sun className="w-5 h-5 text-muted-foreground group-hover:text-warning transition-all duration-500 group-hover:rotate-180 group-hover:scale-110" />
            ) : (
              <Moon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-all duration-500 group-hover:-rotate-12 group-hover:scale-110" />
            )}
          </div>
        </button>

        {/* Divider */}
        <div className="hidden sm:block w-px h-8 bg-gradient-to-b from-transparent via-border to-transparent mx-2" />

        <Button
          variant="danger"
          onClick={logout}
          className="hidden sm:flex items-center gap-2 shadow-lg shadow-destructive/20 btn-ripple"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </Button>

        {/* Mobile logout */}
        <button
          onClick={logout}
          className="p-2.5 rounded-xl hover:bg-destructive/10 text-destructive sm:hidden transition-all duration-300 hover:scale-110"
          aria-label="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  )
}
