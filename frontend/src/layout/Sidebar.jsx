import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'

const Sidebar = () => {
  const user = useSelector(state => state.auth.user)

  return (
    <aside className="w-64 bg-white border-r border-gray-200 hidden md:block">
      <div className="p-4 text-xl font-bold text-indigo-600">
        ProManage
      </div>

      <nav className="space-y-1 px-2">
        <NavLink to="/dashboard" className="nav-link">
          Dashboard
        </NavLink>

        <NavLink to="/projects" className="nav-link">
          Projects
        </NavLink>

        <NavLink to="/notifications" className="nav-link">
          Notifications
        </NavLink>

        {(user?.role === 'ADMIN' || user?.role === 'PM') && (
          <NavLink to="/users/create" className="nav-link">
            Users
          </NavLink>
        )}
      </nav>
    </aside>
  )
}

export default Sidebar
