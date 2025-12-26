import { apiClient } from "./apiClient"

export const doctorsApi = {
  async list() {
    const { data } = await apiClient.get("/doctors")
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post("/doctors", payload)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/doctors/${encodeURIComponent(id)}`, payload)
    return data
  },

  async remove(id) {
    try {
      await apiClient.delete(`/doctors/${encodeURIComponent(id)}`)
      return true
    } catch (error) {
      // json-server may return 500 but still delete successfully
      // Verify if the doctor was actually deleted
      try {
        await apiClient.get(`/doctors/${encodeURIComponent(id)}`)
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
