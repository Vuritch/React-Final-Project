"use client"

import { createContext, useContext, useState, useEffect } from "react"

// Create the context
const ThemeContext = createContext(null)

// Provider component
export function ThemeProvider({ children }) {
  // useState - for managing dark mode state
  const [dark, setDark] = useState(false)

  // useEffect - for initializing theme from localStorage and system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme")
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches

    // Use saved preference or system preference
    const isDark = savedTheme ? savedTheme === "dark" : prefersDark
    setDark(isDark)
    document.documentElement.classList.toggle("dark", isDark)
  }, [])

  // Toggle theme function
  const toggleTheme = () => {
    setDark((prev) => {
      const newValue = !prev
      document.documentElement.classList.toggle("dark", newValue)
      localStorage.setItem("theme", newValue ? "dark" : "light")
      return newValue
    })
  }

  // Set specific theme
  const setTheme = (isDark) => {
    setDark(isDark)
    document.documentElement.classList.toggle("dark", isDark)
    localStorage.setItem("theme", isDark ? "dark" : "light")
  }

  // The value object that will be available to all children
  const value = {
    dark,
    toggleTheme,
    setTheme,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// Custom hook to use the theme context
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
