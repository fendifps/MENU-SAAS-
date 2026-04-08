// frontend/src/components/kitchen/KitchenOrderCard.jsx
import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'

const STATUS_ACTIONS = {
  pending: [
    { label: 'Empezar preparación', next: 'preparing', icon: 'mdi:fire', color: 'blue' },
    { label: 'Cancelar', next: 'cancelled', icon: 'mdi:close', color: 'red' },
  ],
  preparing: [
    { label: 'Marcar listo', next: 'ready', icon: 'mdi:check', color: 'green' },
  ],
  ready: [
    { label: 'Entregado', next: 'delivered', icon: 'mdi:check-all', color: 'gray' },
  ],
}

function useElapsedTime(createdAt) {
  const [elapsed, setElapsed] = useState('')

  useEffect(() => {
    const calc = () => {
      const diff = Math.floor((Date.now() - new Date(createdAt)) / 1000)
      if (diff < 60) return `${diff}s`
      if (diff < 3600) return `${Math.floor(diff / 60)}min`
      return `${Math.floor(diff / 3600)}h`
    }
    setElapsed(calc())
    const t = setInterval(() => setElapsed(calc()), 10000)
    return () => clearInterval(t)
  }, [createdAt])

  return elapsed
}

export default function KitchenOrderCard({ order, onStatusChange }) {
  const elapsed = useElapsedTime(order.created_at)
  const [updating, setUpdating] = useState(false)
  const isUrgent = (Date.now() - new Date(order.created_at)) > 15 * 60 * 1000 // 15min

  const handleAction = async (nextStatus) => {
    setUpdating(true)
    await onStatusChange(order.id, nextStatus)
    setUpdating(false)
  }

  const actions = STATUS_ACTIONS[order.status] || []

  return (
    <div className={`bg-gray-800 border rounded-2xl overflow-hidden transition-all ${
      isUrgent && order.status === 'pending'
        ? 'border-brand-red animate-pulse-red'
        : 'border-gray-700'
    }`}>
      {/* Card header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900/60">
        <div className="flex items-center gap-2">
          <span className="font-display text-xl font-bold text-brand-yellow">
            #{order.order_number}
          </span>
          {order.table_number && (
            <span className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded-lg flex items-center gap-1">
              <Icon icon="mdi:table-chair" className="text-sm" />
              Mesa {order.table_number}
            </span>
          )}
        </div>
        <div className={`flex items-center gap-1 text-sm font-mono ${
          isUrgent ? 'text-brand-red font-bold' : 'text-gray-400'
        }`}>
          <Icon icon="mdi:clock-outline" className="text-base" />
          {elapsed}
        </div>
      </div>

      {/* Items */}
      <div className="px-4 py-3 space-y-2">
        {(order.items || []).map((item, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <span className="bg-brand-red text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              {item.quantity}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-white text-sm leading-tight">{item.name}</p>
              {item.notes && (
                <p className="text-yellow-400 text-xs mt-0.5 flex items-center gap-1">
                  <Icon icon="mdi:note-text" className="text-sm" />
                  {item.notes}
                </p>
              )}
            </div>
          </div>
        ))}

        {order.notes && (
          <div className="mt-3 bg-yellow-900/30 border border-yellow-800/50 rounded-xl p-2 text-yellow-300 text-xs flex gap-2">
            <Icon icon="mdi:alert-circle" className="text-sm flex-shrink-0 mt-0.5" />
            <span>{order.notes}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex flex-col gap-2">
        {actions.map((action) => (
          <button
            key={action.next}
            onClick={() => handleAction(action.next)}
            disabled={updating}
            className={`w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 ${
              action.color === 'blue' ? 'bg-blue-600 hover:bg-blue-700 text-white' :
              action.color === 'green' ? 'bg-green-600 hover:bg-green-700 text-white' :
              action.color === 'red' ? 'bg-red-900/50 hover:bg-red-900 text-red-300 border border-red-800' :
              'bg-gray-700 hover:bg-gray-600 text-gray-300'
            }`}
          >
            {updating ? (
              <Icon icon="mdi:loading" className="text-lg animate-spin" />
            ) : (
              <Icon icon={action.icon} className="text-lg" />
            )}
            {action.label}
          </button>
        ))}
      </div>
    </div>
  )
}
