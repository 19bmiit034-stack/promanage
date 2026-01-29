const BASE_URL = 'http://localhost:5000/api'

export const api = async (url, options = {}) => {
  const token = localStorage.getItem('token')

  const res = await fetch(`${BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    ...options
  })

  if (!res.ok) {
    const error = await res.json()
    throw error
  }

  return res.json()
}