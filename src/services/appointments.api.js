import { apiClient } from "./apiClient"

export const appointmentsApi = {
  async list() {
    const { data } = await apiClient.get("/appointments")
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post("/appointments", payload)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/appointments/${encodeURIComponent(id)}`, payload)
    return data
  },

  async remove(id) {
    try {
      await apiClient.delete(`/appointments/${encodeURIComponent(id)}`)
      return true
    } catch (error) {
      // json-server may return 500 but still delete successfully
      // Verify if the appointment was actually deleted
      try {
        await apiClient.get(`/appointments/${encodeURIComponent(id)}`)
        // If we can still get it, deletion failed
        throw error
      } catch (verifyError) {
        // 404 means it was deleted successfully
        if (verifyError.response?.status === 404) {
          return true
        }
        // Other errors mean something went wrong
        throw error
      }
    }
  },
}
