// frontend/src/pages/admin/DashboardPage.jsx
import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { ordersAPI } from '../../services/api'
import { connectSocket } from '../../services/socket'
import useAuthStore from '../../context/authStore'

const RESTAURANT_ID = import.meta.env.VITE_RESTAURANT_ID

const STATUS_LABELS = {
  pending: { label: 'Pendientes', color: 'yellow', icon: 'mdi:clock-outline' },
  preparing: { label: 'Preparando', color: 'blue', icon: 'mdi:fire' },
  ready: { label: 'Listos', color: 'green', icon: 'mdi:check-circle' },
  delivered: { label: 'Entregados', color: 'gray', icon: 'mdi:check-all' },
  cancelled: { label: 'Cancelados', color: 'red', icon: 'mdi:close-circle' },
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()

  const fetchDashboard = async () => {
    try {
      const res = await ordersAPI.getDashboard()
      setData(res.data)
    } catch (err) {
      console.error('Dashboard error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()

    const socket = connectSocket(RESTAURANT_ID)
    socket.on('new_order', fetchDashboard)
    socket.on('order_updated', fetchDashboard)

    const interval = setInterval(fetchDashboard, 60000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icon icon="mdi:loading" className="text-4xl text-brand-red animate-spin" />
      </div>
    )
  }

  const today = data?.today || { orders: 0, revenue: 0 }
  const statusMap = {}
  ;(data?.statusCounts || []).forEach((s) => { statusMap[s.status] = parseInt(s.count) })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-brand-blue">
          Bienvenido, {user?.name} 👋
        </h1>
        <p className="text-gray-500 mt-1">
          {new Date().toLocaleDateString('es-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon="mdi:receipt-text"
          label="Órdenes hoy"
          value={today.orders}
          color="red"
        />
        <KpiCard
          icon="mdi:cash-multiple"
          label="Ingresos hoy"
          value={`$${today.revenue.toFixed(2)}`}
          color="green"
        />
        <KpiCard
          icon="mdi:clock-outline"
          label="Pendientes"
          value={statusMap.pending || 0}
          color="yellow"
        />
        <KpiCard
          icon="mdi:fire"
          label="En cocina"
          value={statusMap.preparing || 0}
          color="blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status breakdown */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-brand-blue mb-4 flex items-center gap-2">
            <Icon icon="mdi:chart-donut" className="text-brand-red" />
            Órdenes por estado (hoy)
          </h2>
          <div className="space-y-3">
            {Object.entries(STATUS_LABELS).map(([key, { label, color, icon }]) => {
              const count = statusMap[key] || 0
              const total = Object.values(statusMap).reduce((a, b) => a + b, 0) || 1
              const pct = Math.round((count / total) * 100)
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-2 text-sm text-gray-600">
                      <Icon icon={icon} className={`text-base text-${color}-500`} />
                      {label}
                    </span>
                    <span className="font-bold text-gray-700 text-sm">{count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        color === 'yellow' ? 'bg-yellow-400' :
                        color === 'blue' ? 'bg-blue-500' :
                        color === 'green' ? 'bg-green-500' :
                        color === 'red' ? 'bg-brand-red' :
                        'bg-gray-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Top items */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-brand-blue mb-4 flex items-center gap-2">
            <Icon icon="mdi:trending-up" className="text-brand-red" />
            Más pedidos hoy
          </h2>
          {(data?.topItems || []).length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Icon icon="mdi:food-off" className="text-4xl mx-auto mb-2" />
              <p className="text-sm">Sin datos aún</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.topItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    idx === 0 ? 'bg-brand-yellow text-brand-blue' :
                    idx === 1 ? 'bg-gray-200 text-gray-600' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {idx + 1}
                  </span>
                  <span className="flex-1 text-sm font-medium text-gray-700 truncate">{item.name}</span>
                  <span className="bg-brand-blue text-white text-xs font-bold px-2 py-1 rounded-lg">
                    ×{item.total_sold}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent orders */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-brand-blue mb-4 flex items-center gap-2">
            <Icon icon="mdi:history" className="text-brand-red" />
            Órdenes recientes
          </h2>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {(data?.recentOrders || []).slice(0, 8).map((order) => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-bold text-brand-blue text-sm">#{order.order_number}</p>
                  <p className="text-xs text-gray-400">
                    {order.table_number ? `Mesa ${order.table_number} · ` : ''}
                    {new Date(order.created_at).toLocaleTimeString('es-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-700 text-sm">${parseFloat(order.total_amount).toFixed(2)}</p>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
            {(data?.recentOrders || []).length === 0 && (
              <div className="text-center py-8 text-gray-400 text-sm">Sin órdenes hoy</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card p-6">
        <h2 className="font-display text-lg font-bold text-brand-blue mb-4">Accesos rápidos</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: '/', icon: 'mdi:tablet', label: 'Ver menú tablet', color: 'blue' },
            { href: '/kitchen', icon: 'mdi:chef-hat', label: 'Vista cocina', color: 'red' },
            { href: '/admin/menu', icon: 'mdi:plus-circle', label: 'Agregar plato', color: 'green' },
            { href: '/admin/orders', icon: 'mdi:receipt-text', label: 'Ver órdenes', color: 'yellow' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              target={link.href === '/' || link.href === '/kitchen' ? '_blank' : undefined}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-all text-center group"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${
                link.color === 'blue' ? 'bg-blue-100' :
                link.color === 'red' ? 'bg-red-100' :
                link.color === 'green' ? 'bg-green-100' :
                'bg-yellow-100'
              }`}>
                <Icon icon={link.icon} className={`text-2xl ${
                  link.color === 'blue' ? 'text-brand-blue' :
                  link.color === 'red' ? 'text-brand-red' :
                  link.color === 'green' ? 'text-green-600' :
                  'text-yellow-600'
                }`} />
              </div>
              <span className="text-xs font-semibold text-gray-600">{link.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

function KpiCard({ icon, label, value, color }) {
  const colors = {
    red: 'bg-red-50 text-brand-red',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    blue: 'bg-blue-50 text-brand-blue',
  }
  return (
    <div className="card p-5">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${colors[color]}`}>
        <Icon icon={icon} className="text-2xl" />
      </div>
      <p className="font-display text-3xl font-bold text-gray-800">{value}</p>
      <p className="text-gray-500 text-sm mt-1">{label}</p>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    pending: 'badge-pending',
    preparing: 'badge-preparing',
    ready: 'badge-ready',
    delivered: 'badge-delivered',
    cancelled: 'badge-cancelled',
  }
  const labels = {
    pending: 'Pendiente', preparing: 'Preparando',
    ready: 'Listo', delivered: 'Entregado', cancelled: 'Cancelado',
  }
  return <span className={`badge ${map[status] || 'badge-pending'} text-xs`}>{labels[status]}</span>
}
