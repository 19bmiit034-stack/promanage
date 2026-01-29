import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { loginSuccess } from '../store/authSlice'
import { api } from '../api/api'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })

      dispatch(loginSuccess(data))
      navigate('/dashboard')
    } catch (err) {
      alert(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={submit}
      className="min-h-screen flex items-center justify-center bg-gray-50"
    >

      <div className="bg-white p-8 rounded-lg shadow w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">
          Sign in to ProManage
        </h2>

        <div className="space-y-4">
          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <input
            className="input mt-4"
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

        </div>

        <button
          type="submit"
          className="btn-primary w-full mt-6 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </div>
    </form>
  )
}
