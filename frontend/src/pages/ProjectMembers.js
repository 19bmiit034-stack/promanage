import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api/api'
import { useSelector } from 'react-redux'

const ProjectMembers = () => {
  const { id: projectId } = useParams()
  const user = useSelector(state => state.auth.user)

  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [role, setRole] = useState('DEVELOPER')

  useEffect(() => {
    loadMembers()
  }, [])

  const loadMembers = async () => {
    const data = await api(`/projects/${projectId}/members`)
    setMembers(data)
  }

  /* -----------------------------------
     PROJECT ROLE RESOLUTION (IMPORTANT)
  ----------------------------------- */

  const myProjectRole = members.find(
    m => m.userId === user.id
  )?.role

  const canManageMembers =
    user.role === 'ADMIN' ||
    myProjectRole === 'PROJECT_MANAGER'

  /* -----------------------------------
     USER SEARCH
  ----------------------------------- */

  useEffect(() => {
    if (!search) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      const data = await api(`/auth/search?q=${search}`)
      setResults(data)
    }, 300)

    return () => clearTimeout(timer)
  }, [search])

  /* -----------------------------------
     ADD MEMBER
  ----------------------------------- */

  const addMember = async () => {
    if (!selectedUser) {
      alert('Select a user')
      return
    }

    await api(`/projects/${projectId}/members`, {
      method: 'POST',
      body: JSON.stringify({
        userId: selectedUser.id,
        role
      })
    })

    setSearch('')
    setResults([])
    setSelectedUser(null)
    setRole('DEVELOPER')

    loadMembers()
  }

  /* -----------------------------------
     UI
  ----------------------------------- */

  return (
    <div className="space-y-6">

      <h2 className="text-xl font-bold">Project Members</h2>

      {/* ADD MEMBER (ADMIN or PROJECT_MANAGER only) */}
      {canManageMembers && (
        <div className="bg-white p-4 rounded shadow max-w-md space-y-3">

          <input
            className="input"
            placeholder="Search by name or email"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {results.length > 0 && (
            <div className="border rounded bg-white max-h-40 overflow-y-auto">
              {results.map(u => (
                <div
                  key={u.id}
                  className="p-2 hover:bg-indigo-50 cursor-pointer"
                  onClick={() => {
                    setSelectedUser(u)
                    setResults([])
                    setSearch(`${u.name} (${u.email})`)
                  }}
                >
                  {u.name} — {u.email}
                </div>
              ))}
            </div>
          )}

          <select
            className="input"
            value={role}
            onChange={e => setRole(e.target.value)}
          >
            <option value="PROJECT_MANAGER">Project Manager</option>
            <option value="DEVELOPER">Developer</option>
            <option value="QA">QA</option>
          </select>

          <button
            onClick={addMember}
            className="btn-primary w-full"
          >
            Add Member
          </button>
        </div>
      )}

      {/* MEMBERS LIST */}
      <div className="bg-white rounded shadow divide-y">
        {members.map(m => (
          <div
            key={`${m.userId}-${m.projectId}`}
            className="p-3 flex justify-between"
          >
            <div>
              <p className="font-semibold">{m.User.name}</p>
              <p className="text-sm text-gray-500">
                {m.User.email}
              </p>
            </div>
            <span className="text-sm font-medium">
              {m.role}
            </span>
          </div>
        ))}
      </div>

    </div>
  )
}

export default ProjectMembers