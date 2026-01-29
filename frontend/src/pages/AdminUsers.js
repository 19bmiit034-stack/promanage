import { useState } from 'react'
import { api } from '../api/api'

const AdminUsers = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'DEV'
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const submit = async () => {
    if (!form.name || !form.email) {
      return alert('Name and email are required')
    }

    try {
      setLoading(true)
      setSuccess(false)

      await api('/admin/users', {
        method: 'POST',
        body: JSON.stringify(form)
      })

      setForm({ name: '', email: '', role: 'DEV' })
      setSuccess(true)

    } catch (err) {
      alert(err.message || 'Failed to create user')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl space-y-6">

      {/* HEADER */}
      <h2 className="text-xl font-bold">Create User</h2>

      {/* FORM */}
      <div className="bg-white p-6 rounded-lg shadow space-y-4">

        <input
          className="input"
          placeholder="Full Name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
        />

        <input
          className="input"
          placeholder="Email Address"
          type="email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
        />

        <select
          className="input"
          value={form.role}
          onChange={e => setForm({ ...form, role: e.target.value })}
        >
          {/* <option value="ADMIN">Admin</option> */}
          <option value="PM">Project Manager</option>
          <option value="DEV">Developer</option>
          <option value="QA">QA</option>
        </select>

        <button
          onClick={submit}
          disabled={loading}
          className="btn-primary w-full disabled:opacity-50"
        >
          {loading ? 'Creating user...' : 'Create & Send Invite'}
        </button>

        {success && (
          <p className="text-sm text-green-600 text-center">
            User created and invitation email sent successfully.
          </p>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
