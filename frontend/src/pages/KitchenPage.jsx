// frontend/src/pages/KitchenPage.jsx
import { useState, useEffect, useRef } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { ordersAPI } from '../services/api'
import { connectSocket, disconnectSocket } from '../services/socket'
import KitchenOrderCard from '../components/kitchen/KitchenOrderCard'

const RESTAURANT_ID = import.meta.env.VITE_RESTAURANT_ID

const STATUS_COLUMNS = [
  { key: 'pending', label: 'Pendientes', icon: 'mdi:clock-outline', color: 'yellow' },
  { key: 'preparing', label: 'En Preparación', icon: 'mdi:fire', color: 'blue' },
  { key: 'ready', label: 'Listos', icon: 'mdi:check-circle', color: 'green' },
]

// Notification sound (base64 encoded short beep)
const playAlert = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.5)
  } catch (_) {}
}

export default function KitchenPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const socketRef = useRef(null)

  const fetchOrders = async () => {
    try {
      const res = await ordersAPI.getAll({ status: 'pending,preparing,ready', limit: 100 })
      // Filter out delivered/cancelled
      const active = res.data.filter((o) => !['delivered', 'cancelled'].includes(o.status))
      setOrders(active)
    } catch (err) {
      console.error('Failed to fetch orders:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()

    // Socket.io
    const socket = connectSocket(RESTAURANT_ID)
    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('new_order', (order) => {
      setOrders((prev) => {
        const exists = prev.find((o) => o.id === order.id)
        if (exists) return prev
        return [order, ...prev]
      })
      setLastUpdate(new Date())
      playAlert()
      toast('🍽️ Nueva orden llegó!', {
        style: { background: '#1D3557', color: 'white', fontWeight: 'bold' },
        duration: 5000,
      })
    })

    socket.on('order_updated', (updated) => {
      setOrders((prev) => {
        if (['delivered', 'cancelled'].includes(updated.status)) {
          return prev.filter((o) => o.id !== updated.id)
        }
        return prev.map((o) => (o.id === updated.id ? { ...o, ...updated } : o))
      })
      setLastUpdate(new Date())
    })

    // Fallback polling every 30s
    const poll = setInterval(fetchOrders, 30000)

    return () => {
      clearInterval(poll)
      disconnectSocket()
    }
  }, [])

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus)
      if (['delivered', 'cancelled'].includes(newStatus)) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId))
      } else {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        )
      }
    } catch (err) {
      toast.error('Error al actualizar estado')
    }
  }

  const getByStatus = (status) => orders.filter((o) => o.status === status)

  return (
    <div className="min-h-screen bg-gray-950 text-white font-body">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-brand-red p-3 rounded-2xl">
              <Icon icon="mdi:chef-hat" className="text-2xl" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">Cocina — Albert Mofongo</h1>
              <p className="text-gray-400 text-sm">Panel de tiempo real</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-gray-500">Última actualización</p>
              <p className="text-sm font-mono text-gray-300">
                {lastUpdate.toLocaleTimeString('es-US')}
              </p>
            </div>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold ${
              connected ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
            }`}>
              <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
              {connected ? 'En línea' : 'Desconectado'}
            </div>
            <div className="text-center bg-gray-800 px-4 py-2 rounded-xl">
              <p className="text-xs text-gray-500">Total activas</p>
              <p className="font-bold text-brand-yellow text-xl">{orders.length}</p>
            </div>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <Icon icon="mdi:loading" className="text-5xl text-brand-yellow animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0 h-[calc(100vh-88px)]">
          {STATUS_COLUMNS.map(({ key, label, icon, color }) => {
            const colOrders = getByStatus(key)
            return (
              <div key={key} className="border-r border-gray-800 last:border-0 flex flex-col">
                {/* Column header */}
                <div className={`p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/80`}>
                  <div className="flex items-center gap-2">
                    <Icon
                      icon={icon}
                      className={`text-xl ${
                        color === 'yellow' ? 'text-brand-yellow' :
                        color === 'blue' ? 'text-blue-400' :
                        'text-green-400'
                      }`}
                    />
                    <h2 className="font-semibold text-lg">{label}</h2>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                    color === 'yellow' ? 'bg-yellow-900/50 text-yellow-300' :
                    color === 'blue' ? 'bg-blue-900/50 text-blue-300' :
                    'bg-green-900/50 text-green-300'
                  }`}>
                    {colOrders.length}
                  </span>
                </div>

                {/* Orders */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {colOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-gray-700">
                      <Icon icon={icon} className="text-4xl mb-2" />
                      <p className="text-sm">Sin órdenes</p>
                    </div>
                  ) : (
                    colOrders.map((order) => (
                      <KitchenOrderCard
                        key={order.id}
                        order={order}
                        onStatusChange={handleStatusChange}
                      />
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
