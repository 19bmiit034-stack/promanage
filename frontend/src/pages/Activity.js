import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/api'

const ProjectActivity = () => {
  const { id: projectId } = useParams()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadActivity()
  }, [projectId])

  const loadActivity = async () => {
    try {
      const data = await api(`/projects/${projectId}/activity`)
      setLogs(data || [])
    } catch {
      alert('Failed to load activity log')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-gray-500 text-sm">
        Loading activity...
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Activity Log</h2>

        <Link
          to={`/projects/${projectId}`}
          className="text-sm text-indigo-600 hover:underline"
        >
          ← Back to Board
        </Link>
      </div>

      {/* EMPTY STATE */}
      {logs.length === 0 && (
        <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
          No activity yet
        </div>
      )}

      {/* ACTIVITY LIST */}
      <div className="space-y-4">
        {logs.map(log => (
          <div
            key={log.id}
            className="bg-white p-4 rounded-lg shadow"
          >
            <div className="flex justify-between items-center">
              <div className="text-sm">
                <span className="font-semibold text-gray-800">
                  {log.User?.name || 'System'}
                </span>
                <span className="ml-2 text-xs text-gray-500">
                  {log.action}
                </span>
              </div>

              <span className="text-xs text-gray-400">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>

            <p className="text-sm text-gray-700 mt-2">
              {log.message}
            </p>
          </div>
        ))}
      </div>

    </div>
  )
}

export default ProjectActivity
