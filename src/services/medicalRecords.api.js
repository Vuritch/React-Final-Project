import { apiClient } from "./apiClient"

export const medicalRecordsApi = {
  async list() {
    const { data } = await apiClient.get("/medicalRecords")
    return data
  },

  async getById(id) {
    const { data } = await apiClient.get(`/medicalRecords/${encodeURIComponent(id)}`)
    return data
  },

  async getByPatient(patientId) {
    const { data } = await apiClient.get(`/medicalRecords?patientId=${encodeURIComponent(patientId)}`)
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post("/medicalRecords", payload)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/medicalRecords/${encodeURIComponent(id)}`, payload)
    return data
  },

  async remove(id) {
    await apiClient.delete(`/medicalRecords/${encodeURIComponent(id)}`)
  },
}
