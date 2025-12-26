"use client"

import { createContext, useContext, useState, useEffect } from "react"

// Create the context
const AuthContext = createContext(null)

// Provider component
export function AuthProvider({ children }) {
  // useState - for managing user state
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // useEffect - for loading user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  // Login function - saves user to state and localStorage
  const login = (userData) => {
    setUser(userData)
    localStorage.setItem("user", JSON.stringify(userData))
  }

  // Logout function - clears user from state and localStorage
  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
  }

  // The value object that will be available to all children
  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Custom hook to use the auth context
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
