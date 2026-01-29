import { useEffect, useState } from 'react'
import { api } from '../api/api'
import { Link } from 'react-router-dom'

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      const data = await api('/projects/notifications')
      setNotifications(data || [])
    } catch {
      alert('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    await api(`/projects/notifications/${id}/read`, { method: 'PATCH' })
    loadNotifications()
  }

  if (loading) {
    return (
      <div className="text-sm text-gray-500">
        Loading notifications...
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Notifications</h2>

        <Link
          to="/projects"
          className="text-sm text-indigo-600 hover:underline"
        >
          ← Back to Projects
        </Link>
      </div>

      {/* EMPTY STATE */}
      {notifications.length === 0 && (
        <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
          No notifications
        </div>
      )}

      {/* LIST */}
      <div className="space-y-4">
        {notifications.map(n => (
          <div
            key={n.id}
            className={`p-4 rounded-lg shadow border 
              ${n.isRead ? 'bg-white' : 'bg-indigo-50 border-indigo-200'}`}
          >
            <div className="flex justify-between items-start gap-4">
              <div>
                <p className="text-sm text-gray-800">
                  {n.message}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>

              {!n.isRead && (
                <button
                  onClick={() => markAsRead(n.id)}
                  className="text-xs text-indigo-600 hover:underline"
                >
                  Mark as read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}

export default Notifications
