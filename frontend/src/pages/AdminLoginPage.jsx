// frontend/src/pages/AdminLoginPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import useAuthStore from '../context/authStore'

export default function AdminLoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const { login, loading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    const result = await login(username, password)
    if (result.success) navigate('/admin')
  }

  const fillDemo = () => { setUsername('admin'); setPassword('admin'); clearError() }

  return (
    <div className="min-h-screen bg-brand-blue flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-red/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-brand-yellow/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur rounded-3xl mb-4">
            <Icon icon="mdi:silverware-fork-knife" className="text-4xl text-brand-yellow" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Albert Mofongo</h1>
          <p className="text-blue-200 mt-1">Panel Administrativo</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl">
          <h2 className="font-display text-2xl font-bold text-brand-blue mb-6">
            Iniciar Sesión
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-5 flex items-center gap-2 text-sm">
              <Icon icon="mdi:alert-circle" className="text-lg flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Usuario
              </label>
              <div className="relative">
                <Icon icon="mdi:account-outline" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  required
                  autoComplete="username"
                  className="input-field pl-11"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Icon icon="mdi:lock-outline" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="input-field pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <Icon icon={showPass ? 'mdi:eye-off' : 'mdi:eye'} className="text-xl" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base"
            >
              {loading ? (
                <>
                  <Icon icon="mdi:loading" className="text-xl animate-spin" />
                  Ingresando...
                </>
              ) : (
                <>
                  <Icon icon="mdi:login" className="text-xl" />
                  Entrar al panel
                </>
              )}
            </button>
          </form>

          {/* Credenciales de acceso */}
          <div className="mt-6 rounded-2xl overflow-hidden border border-gray-100">
            <div className="bg-gray-50 px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                <Icon icon="mdi:key-variant" className="text-brand-red" />
                Credenciales de acceso
              </span>
              <button
                type="button"
                onClick={fillDemo}
                className="text-xs font-semibold text-brand-red hover:text-red-700 transition-colors flex items-center gap-1"
              >
                <Icon icon="mdi:auto-fix" className="text-sm" />
                Autocompletar
              </button>
            </div>
            <div className="px-4 py-3 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2">
                  <Icon icon="mdi:account" className="text-gray-400" />
                  Usuario
                </span>
                <code className="bg-gray-100 text-brand-blue font-bold px-3 py-1 rounded-lg text-xs tracking-wide">
                  admin
                </code>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2">
                  <Icon icon="mdi:lock" className="text-gray-400" />
                  Contraseña
                </span>
                <code className="bg-gray-100 text-brand-blue font-bold px-3 py-1 rounded-lg text-xs tracking-wide">
                  admin
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Quick link to menu */}
        <p className="text-center mt-6">
          <a href="/" className="text-blue-200 hover:text-white text-sm transition-colors flex items-center justify-center gap-2">
            <Icon icon="mdi:arrow-left" />
            Volver al menú del restaurante
          </a>
        </p>
      </div>
    </div>
  )
}
