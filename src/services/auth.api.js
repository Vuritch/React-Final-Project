import { apiClient } from "./apiClient"

export const authApi = {
  async login(email, password) {
    const { data } = await apiClient.get("/users", {
      params: { email, password },
    })

    return data[0] || null
  },

  async register(userData) {
    const { data: existingUsers } = await apiClient.get("/users", {
      params: { email: userData.email },
    })

    if (existingUsers.length > 0) {
      throw new Error("Email already exists")
    }

    // Generate unique ID
    const { data: allUsers } = await apiClient.get("/users")
    const newId = String(allUsers.length + 1)

    const newUser = {
      id: newId,
      email: userData.email,
      password: userData.password,
      role: userData.role,
      name: userData.name,
      phone: userData.phone || "",
      avatar: "",
      createdAt: new Date().toISOString(),
      ...(userData.role === "doctor" ? { doctorId: null } : {}),
      ...(userData.role === "patient" ? { patientId: null } : {}),
    }

    const { data } = await apiClient.post("/users", newUser)
    return data
  },

  async getUserById(id) {
    const { data } = await apiClient.get(`/users/${id}`)
    return data
  },
}
