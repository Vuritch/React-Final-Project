import { apiClient } from "./apiClient"

export const patientsApi = {
  async list() {
    const { data } = await apiClient.get("/patients")
    return data
  },

  async get(id) {
    const { data } = await apiClient.get(`/patients/${encodeURIComponent(id)}`)
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post("/patients", payload)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/patients/${encodeURIComponent(id)}`, payload)
    return data
  },

  async remove(id) {
    const encodedId = encodeURIComponent(id)

    try {
      // Attempt the delete - json-server may return 500 but still delete successfully
      await apiClient.delete(`/patients/${encodedId}`)
      return true
    } catch (error) {
      // If delete returns error, verify if patient was actually deleted
      try {
        await apiClient.get(`/patients/${encodedId}`)
        // Patient still exists, deletion failed
        throw new Error("Failed to delete patient")
      } catch (getError) {
        // 404 means patient was deleted successfully despite the error
        if (getError.response && getError.response.status === 404) {
          return true
        }
        // Other error, deletion failed
        throw error
      }
    }
  },
}
