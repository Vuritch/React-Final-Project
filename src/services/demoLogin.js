import { authApi } from "./auth.api"

const DEMO_ACCOUNTS = {
  "admin@clinic.com": "1234",
  "doctor@clinic.com": "1234",
  "patient@clinic.com": "1234",
}

/**
 * Quick demo login function
 * Automatically logs in with the demo account credentials
 */
export async function demoLogin(email) {
  try {
    const password = DEMO_ACCOUNTS[email]

    if (!password) {
      throw new Error("Invalid demo account")
    }

    // Call the auth API with demo credentials
    const user = await authApi.login(email, password)

    if (!user) {
      throw new Error("Demo login failed")
    }

    return user
  } catch (error) {
    console.error("Demo login error:", error)
    throw error
  }
}
