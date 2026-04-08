// frontend/src/pages/admin/OrdersPage.jsx
import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { ordersAPI } from '../../services/api'
import { connectSocket } from '../../services/socket'
import Modal from '../../components/shared/Modal'

const RESTAURANT_ID = import.meta.env.VITE_RESTAURANT_ID

const STATUS_CONFIG = {
  pending:   { label: 'Pendiente',   color: 'yellow', icon: 'mdi:clock-outline',   next: 'preparing' },
  preparing: { label: 'Preparando',  color: 'blue',   icon: 'mdi:fire',            next: 'ready' },
  ready:     { label: 'Listo',       color: 'green',  icon: 'mdi:check-circle',    next: 'delivered' },
  delivered: { label: 'Entregado',   color: 'gray',   icon: 'mdi:check-all',       next: null },
  cancelled: { label: 'Cancelado',   color: 'red',    icon: 'mdi:close-circle',    next: null },
}

const BADGE = {
  yellow: 'badge-pending',
  blue:   'badge-preparing',
  green:  'badge-ready',
  gray:   'badge-delivered',
  red:    'badge-cancelled',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const fetchOrders = async () => {
    try {
      const params = {}
      if (filter) params.status = filter
      if (dateFilter) params.date = dateFilter
      const res = await ordersAPI.getAll({ ...params, limit: 100 })
      setOrders(res.data)
    } catch { toast.error('Error al cargar órdenes') }
    finally { setLoading(false) }
  }

  useEffect(() => {
    fetchOrders()
    const socket = connectSocket(RESTAURANT_ID)
    socket.on('new_order', (order) => {
      setOrders((prev) => [order, ...prev])
      toast('🍽️ Nueva orden recibida', { style: { background: '#1D3557', color: 'white' } })
    })
    socket.on('order_updated', (updated) => {
      setOrders((prev) => prev.map((o) => o.id === updated.id ? { ...o, ...updated } : o))
    })
  }, [])

  useEffect(() => { fetchOrders() }, [filter, dateFilter])

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus)
      setOrders((prev) =>
        prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o)
      )
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }))
      }
      toast.success(`Orden actualizada a: ${STATUS_CONFIG[newStatus]?.label}`)
    } catch { toast.error('Error al actualizar estado') }
  }

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-brand-blue">Órdenes</h1>
        <p className="text-gray-500 mt-1">Gestión y seguimiento de pedidos</p>
      </div>

      {/* Status chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            !filter ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Icon icon="mdi:view-list" />
          Todas ({orders.length})
        </button>
        {Object.entries(STATUS_CONFIG).map(([key, { label, icon }]) => (
          <button
            key={key}
            onClick={() => setFilter(key === filter ? '' : key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filter === key ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Icon icon={icon} />
            {label} ({statusCounts[key] || 0})
          </button>
        ))}
      </div>

      {/* Date filter */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Icon icon="mdi:calendar" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-field pl-10 w-auto"
          />
        </div>
        {dateFilter && (
          <button
            onClick={() => setDateFilter('')}
            className="text-sm text-gray-500 hover:text-brand-red flex items-center gap-1"
          >
            <Icon icon="mdi:close" /> Limpiar fecha
          </button>
        )}
      </div>

      {/* Orders table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Icon icon="mdi:loading" className="text-4xl text-brand-red animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="card p-16 text-center text-gray-400">
          <Icon icon="mdi:receipt-text-outline" className="text-6xl mx-auto mb-3" />
          <p className="font-medium">No hay órdenes que mostrar</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Mesa</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Items</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Total</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Hora</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order) => {
                const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
                return (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-display font-bold text-brand-blue text-lg">
                        #{order.order_number}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-gray-700">
                      {order.table_number ? (
                        <span className="flex items-center gap-1">
                          <Icon icon="mdi:table-chair" className="text-gray-400" />
                          Mesa {order.table_number}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <div className="text-xs text-gray-500 space-y-0.5">
                        {(order.items || []).slice(0, 2).map((item, i) => (
                          <p key={i}>×{item.quantity} {item.name}</p>
                        ))}
                        {(order.items || []).length > 2 && (
                          <p className="text-gray-400">+{order.items.length - 2} más</p>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-bold text-brand-red">
                        ${parseFloat(order.total_amount).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${BADGE[cfg.color]}`}>
                        <Icon icon={cfg.icon} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell text-xs text-gray-400">
                      {new Date(order.created_at).toLocaleTimeString('es-US', {
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 hover:bg-blue-50 hover:text-brand-blue text-gray-400 rounded-xl transition-all"
                          title="Ver detalle"
                        >
                          <Icon icon="mdi:eye" className="text-lg" />
                        </button>
                        {cfg.next && (
                          <button
                            onClick={() => handleStatusChange(order.id, cfg.next)}
                            className="p-2 hover:bg-green-50 hover:text-green-600 text-gray-400 rounded-xl transition-all"
                            title={`Avanzar a ${STATUS_CONFIG[cfg.next]?.label}`}
                          >
                            <Icon icon="mdi:arrow-right-circle" className="text-lg" />
                          </button>
                        )}
                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'cancelled')}
                            className="p-2 hover:bg-red-50 hover:text-brand-red text-gray-400 rounded-xl transition-all"
                            title="Cancelar"
                          >
                            <Icon icon="mdi:close-circle-outline" className="text-lg" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Order detail modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Detalle de Orden #${selectedOrder?.order_number}`}
      >
        {selectedOrder && (
          <div className="space-y-5">
            {/* Meta */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-xs text-gray-400 mb-1">Mesa</p>
                <p className="font-bold text-brand-blue text-lg">
                  {selectedOrder.table_number ? `Mesa ${selectedOrder.table_number}` : 'Sin mesa'}
                </p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-xs text-gray-400 mb-1">Estado</p>
                <span className={`badge ${BADGE[STATUS_CONFIG[selectedOrder.status]?.color]}`}>
                  <Icon icon={STATUS_CONFIG[selectedOrder.status]?.icon} />
                  {STATUS_CONFIG[selectedOrder.status]?.label}
                </span>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-xs text-gray-400 mb-1">Total</p>
                <p className="font-bold text-brand-red text-xl">
                  ${parseFloat(selectedOrder.total_amount).toFixed(2)}
                </p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-xs text-gray-400 mb-1">Fecha / Hora</p>
                <p className="font-medium text-gray-700 text-sm">
                  {new Date(selectedOrder.created_at).toLocaleString('es-US')}
                </p>
              </div>
            </div>

            {/* Items */}
            <div>
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Icon icon="mdi:receipt-text" className="text-brand-red" />
                Ítems del pedido
              </h3>
              <div className="space-y-2">
                {(selectedOrder.items || []).map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 bg-brand-red text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                        {item.quantity}
                      </span>
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{item.name}</p>
                        {item.notes && <p className="text-xs text-yellow-600">{item.notes}</p>}
                      </div>
                    </div>
                    <span className="font-semibold text-gray-600 text-sm">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
                <p className="text-xs font-semibold text-yellow-700 mb-1 flex items-center gap-1">
                  <Icon icon="mdi:note-text" /> Notas de cocina
                </p>
                <p className="text-sm text-yellow-800">{selectedOrder.notes}</p>
              </div>
            )}

            {/* Actions */}
            {STATUS_CONFIG[selectedOrder.status]?.next && (
              <button
                onClick={() => handleStatusChange(selectedOrder.id, STATUS_CONFIG[selectedOrder.status].next)}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <Icon icon="mdi:arrow-right-circle" className="text-xl" />
                Avanzar a: {STATUS_CONFIG[STATUS_CONFIG[selectedOrder.status].next]?.label}
              </button>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
