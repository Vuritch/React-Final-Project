"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { notificationsApi } from "../../services/notifications.api"
import Button from "../../components/ui/Button"
import Badge from "../../components/ui/Badge"
import Pagination from "../../components/common/Pagination"
import EmptyState from "../../components/common/EmptyState"
import { Bell, Calendar, FileText, CheckCircle, Pill, Settings, Clock, Trash2, MailOpen } from "lucide-react"

const PAGE_SIZE = 8

export default function NotificationsList() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(1)

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const data = await notificationsApi.list()
        // Filter notifications for current user
        const userNotifications = data.filter((n) => String(n.userId) === String(user?.id) || n.userId === "all")
        setNotifications(userNotifications.sort((a, b) => new Date(b.date) - new Date(a.date)))
      } catch (error) {
        console.error("Failed to load notifications:", error)
      } finally {
        setLoading(false)
      }
    }
    loadNotifications()
  }, [user])

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "all") return true
    if (filter === "unread") return !n.read
    return n.type === filter
  })

  const totalPages = Math.max(1, Math.ceil(filteredNotifications.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const list = filteredNotifications.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE)

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = async (notification) => {
    try {
      await notificationsApi.update(notification.id, { ...notification, read: true })
      setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)))
    } catch (error) {
      console.error("Failed to mark as read:", error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const unread = notifications.filter((n) => !n.read)
      await Promise.all(unread.map((n) => notificationsApi.update(n.id, { ...n, read: true })))
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch (error) {
      console.error("Failed to mark all as read:", error)
    }
  }

  const deleteNotification = async (id) => {
    try {
      await notificationsApi.remove(id)
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    } catch (error) {
      console.error("Failed to delete notification:", error)
    }
  }

  const getIcon = (type) => {
    switch (type) {
      case "appointment":
        return Calendar
      case "reminder":
        return Clock
      case "result":
        return FileText
      case "prescription":
        return Pill
      case "system":
        return Settings
      default:
        return Bell
    }
  }

  const getIconColor = (type) => {
    switch (type) {
      case "appointment":
        return "bg-blue-500/10 text-blue-500"
      case "reminder":
        return "bg-amber-500/10 text-amber-500"
      case "result":
        return "bg-green-500/10 text-green-500"
      case "prescription":
        return "bg-purple-500/10 text-purple-500"
      case "system":
        return "bg-gray-500/10 text-gray-500"
      default:
        return "bg-primary/10 text-primary"
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now - date
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return "Today"
    if (days === 1) return "Yesterday"
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }

  const filters = [
    { value: "all", label: "All", count: notifications.length },
    { value: "unread", label: "Unread", count: unreadCount },
    { value: "appointment", label: "Appointments" },
    { value: "reminder", label: "Reminders" },
    { value: "result", label: "Results" },
    { value: "prescription", label: "Prescriptions" },
    { value: "system", label: "System" },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text flex items-center gap-3">
            <Bell className="w-8 h-8" />
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
              : "All caught up!"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => {
              setFilter(f.value)
              setPage(1)
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filter === f.value
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            {f.label}
            {f.count !== undefined && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-xs ${filter === f.value ? "bg-white/20" : "bg-background"}`}
              >
                {f.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 skeleton rounded-xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description={filter !== "all" ? "No notifications match this filter" : "You're all caught up!"}
          />
        ) : (
          <div className="divide-y divide-border">
            {list.map((notification, idx) => {
              const Icon = getIcon(notification.type)
              const iconColor = getIconColor(notification.type)

              return (
                <div
                  key={notification.id}
                  className={`p-4 sm:p-5 hover:bg-accent/50 transition-all animate-fade-in stagger-${idx + 1} ${
                    !notification.read ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-xl ${iconColor} flex items-center justify-center shrink-0`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3
                          className={`font-medium ${!notification.read ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          {notification.title}
                        </h3>
                        <div className="flex items-center gap-2 shrink-0">
                          {!notification.read && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
                          <Badge variant="outline" className="text-xs">
                            {notification.type}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(notification.date)}
                        </span>
                        <div className="flex items-center gap-2">
                          {!notification.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsRead(notification)}
                              className="h-8 px-2 text-xs"
                            >
                              <MailOpen className="w-3.5 h-3.5 mr-1" />
                              Mark Read
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteNotification(notification.id)}
                            className="h-8 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && filteredNotifications.length > PAGE_SIZE && (
        <Pagination page={pageSafe} totalPages={totalPages} onPageChange={setPage} />
      )}
    </div>
  )
}
