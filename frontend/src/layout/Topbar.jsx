import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { logout } from '../store/authSlice'

const Topbar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const doLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <span className="font-semibold text-gray-700">
        Project Management
      </span>

      <button
        onClick={doLogout}
        className="text-sm text-red-600 hover:underline"
      >
        Logout
      </button>
    </header>
  )
}

export default Topbar
