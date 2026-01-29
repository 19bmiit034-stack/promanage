import { useEffect, useState } from 'react'
import { api } from '../api/api'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const Projects = () => {
  const [projects, setProjects] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const user = useSelector(state => state.auth.user)

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      setLoading(true)
      const data = await api('/projects/my-projects')
      setProjects(data || [])
    } catch {
      alert('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  const createProject = async () => {
    if (!name.trim()) return alert('Project name required')

    try {
      await api('/projects', {
        method: 'POST',
        body: JSON.stringify({ name, description })
      })

      setName('')
      setDescription('')
      setShowForm(false)
      loadProjects()
    } catch (err) {
      alert(err.message || 'Create project failed')
    }
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Projects</h1>

        {(user?.role === 'ADMIN' || user?.role === 'PM') && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary"
          >
            + New Project
          </button>
        )}
      </div>

      {/* CREATE PROJECT FORM */}
      {showForm && (
        <div className="bg-white p-4 rounded-lg shadow space-y-4">
          <input
            className="input"
            placeholder="Project name"
            value={name}
            onChange={e => setName(e.target.value)}
          />

          <textarea
            className="input"
            placeholder="Description"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />

          <div className="flex gap-3">
            <button onClick={createProject} className="btn-primary">
              Create
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border rounded"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* PROJECT LIST */}
      <div className="bg-white rounded-lg shadow divide-y">
        {loading && (
          <p className="p-4 text-gray-500">Loading projects...</p>
        )}

        {!loading && projects.length === 0 && (
          <p className="p-4 text-gray-500">No projects found</p>
        )}

        {projects.map(p => (
          <div
            key={p.id}
            onClick={() => navigate(`/projects/${p.id}`)}
            className="p-4 hover:bg-gray-50 cursor-pointer"
          >
            <p className="font-semibold">{p.name}</p>
            <p className="text-sm text-gray-500">{p.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Projects
