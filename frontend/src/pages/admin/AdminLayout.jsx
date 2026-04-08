// frontend/src/pages/admin/AdminLayout.jsx
import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import useAuthStore from '../../context/authStore'

const NAV = [
  { to: '/admin',            icon: 'mdi:view-dashboard',        label: 'Dashboard',        end: true },
  { to: '/admin/menu',       icon: 'mdi:silverware-fork-knife', label: 'Menú' },
  { to: '/admin/categories', icon: 'mdi:tag-multiple',          label: 'Categorías' },
  { to: '/admin/orders',     icon: 'mdi:receipt-text',          label: 'Órdenes' },
  { to: '/admin/least-sold', icon: 'mdi:trending-down',         label: 'Menos Vendidos' },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`bg-brand-blue text-white flex flex-col transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } fixed h-full z-30 shadow-xl`}
      >
        {/* Logo */}
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="bg-brand-red p-2 rounded-xl flex-shrink-0">
            <Icon icon="mdi:silverware-fork-knife" className="text-xl text-brand-yellow" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="font-display font-bold text-sm leading-tight">Albert Mofongo</p>
              <p className="text-blue-300 text-xs">Admin Panel</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ to, icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-brand-red text-white shadow-lg shadow-red-900/30'
                    : 'text-blue-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon icon={icon} className="text-xl flex-shrink-0" />
              {sidebarOpen && <span className="font-medium text-sm">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Quick links */}
        {sidebarOpen && (
          <div className="p-3 space-y-1 border-t border-white/10">
            <a
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-blue-300 hover:text-white hover:bg-white/10 transition-all text-sm"
            >
              <Icon icon="mdi:tablet" className="text-lg flex-shrink-0" />
              Ver menú (tablet)
            </a>
            <a
              href="/kitchen"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-blue-300 hover:text-white hover:bg-white/10 transition-all text-sm"
            >
              <Icon icon="mdi:chef-hat" className="text-lg flex-shrink-0" />
              Vista cocina
            </a>
          </div>
        )}

        {/* User footer */}
        <div className="p-3 border-t border-white/10">
          <div className={`flex items-center gap-3 px-3 py-3 rounded-xl ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-8 h-8 bg-brand-yellow rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-brand-blue font-bold text-sm">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{user?.name}</p>
                <p className="text-blue-300 text-xs truncate">{user?.email}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-300 hover:bg-red-900/30 hover:text-red-200 transition-all text-sm mt-1 ${
              !sidebarOpen && 'justify-center'
            }`}
          >
            <Icon icon="mdi:logout" className="text-lg flex-shrink-0" />
            {sidebarOpen && 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4 sticky top-0 z-20 shadow-sm">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-xl transition-all"
          >
            <Icon icon={sidebarOpen ? 'mdi:menu-open' : 'mdi:menu'} className="text-xl text-gray-600" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Icon icon="mdi:map-marker" className="text-brand-red" />
            Hackensack, NJ
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
