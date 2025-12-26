import { apiClient } from "./apiClient"

export const prescriptionsApi = {
  async list() {
    const { data } = await apiClient.get("/prescriptions")
    return data
  },

  async getById(id) {
    const { data } = await apiClient.get(`/prescriptions/${encodeURIComponent(id)}`)
    return data
  },

  async getByPatient(patientId) {
    const { data } = await apiClient.get(`/prescriptions?patientId=${encodeURIComponent(patientId)}`)
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post("/prescriptions", payload)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/prescriptions/${encodeURIComponent(id)}`, payload)
    return data
  },

  async remove(id) {
    await apiClient.delete(`/prescriptions/${encodeURIComponent(id)}`)
  },
}
