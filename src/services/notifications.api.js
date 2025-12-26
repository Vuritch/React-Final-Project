import { apiClient } from "./apiClient"

export const notificationsApi = {
  async list() {
    const { data } = await apiClient.get("/notifications")
    return data
  },

  async getByUser(userId) {
    const { data } = await apiClient.get(`/notifications?userId=${userId}`)
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post("/notifications", payload)
    return data
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/notifications/${id}`, payload)
    return data
  },

  async markAsRead(id) {
    const { data } = await apiClient.patch(`/notifications/${id}`, { read: true })
    return data
  },

  async remove(id) {
    await apiClient.delete(`/notifications/${id}`)
  },
}
