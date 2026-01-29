import { useState } from 'react'
import { api } from '../api/api'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const CreateUser = () => {
  const user = useSelector(state => state.auth.user)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'DEV'
  })

  if (!['ADMIN', 'PM'].includes(user.role)) {
    return <p>Access Denied</p>
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form)
      })
      alert('User created successfully')
       navigate('/projects')
    } catch (err) {
      alert(err.message || 'Failed to create user')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create User</h2>

      <input
        placeholder="Name"
        onChange={e => setForm({ ...form, name: e.target.value })}
        required
      />

      <input
        placeholder="Email"
        type="email"
        onChange={e => setForm({ ...form, email: e.target.value })}
        required
      />

      <input
        placeholder="Password"
        type="password"
        onChange={e => setForm({ ...form, password: e.target.value })}
        required
      />

      <select
        onChange={e => setForm({ ...form, role: e.target.value })}
      >
        <option value="DEV">Developer</option>
        <option value="QA">QA</option>
      </select>

      <button>Create</button>
    </form>
  )
}

export default CreateUser
