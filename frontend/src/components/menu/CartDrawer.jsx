// frontend/src/components/menu/CartDrawer.jsx
import { useState } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import useCartStore from '../../context/cartStore'
import { ordersAPI } from '../../services/api'

export default function CartDrawer() {
  const {
    isOpen, closeCart, items, updateQuantity, removeItem,
    clearCart, total, tableNumber, customerName,
  } = useCartStore()
  const [notes, setNotes] = useState('')
  const [sending, setSending] = useState(false)
  const [orderSent, setOrderSent] = useState(false)
  const [orderNumber, setOrderNumber] = useState(null)

  const handleSendOrder = async () => {
    if (items.length === 0) return
    setSending(true)
    try {
      const res = await ordersAPI.create({
        table_number: tableNumber,
        customer_name: customerName,
        notes,
        items: items.map((i) => ({
          menu_item_id: i.menu_item_id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          notes: i.notes,
        })),
      })
      setOrderNumber(res.data.order_number)
      setOrderSent(true)
      clearCart()
      toast.success('¡Orden enviada a cocina!', { icon: '👨‍🍳' })
    } catch (err) {
      toast.error(err.message || 'Error al enviar la orden')
    } finally {
      setSending(false)
    }
  }

  const handleClose = () => {
    closeCart()
    if (orderSent) setOrderSent(false)
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 backdrop-blur-sm"
        style={{ background: 'rgba(0,0,0,0.7)' }}
        onClick={handleClose}
      />

      {/* Drawer */}
      <div
        className="fixed right-0 top-0 h-full w-full max-w-md z-50 flex flex-col animate-slide-in"
        style={{
          background: 'linear-gradient(160deg, #0D0D1A 0%, #13132A 100%)',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '-20px 0 60px rgba(0,0,0,0.8)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-5"
          style={{
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            background: 'rgba(255,255,255,0.03)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #E63946, #c0392b)', boxShadow: '0 0 16px rgba(230,57,70,0.4)' }}
            >
              <Icon icon="mdi:cart" className="text-white text-lg" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-lg leading-none">Tu Pedido</h2>
              {tableNumber && (
                <span className="text-gray-500 text-xs">Mesa {tableNumber}</span>
              )}
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-gray-500 hover:text-white hover:bg-white/10 transition-all"
          >
            <Icon icon="mdi:close" className="text-xl" />
          </button>
        </div>

        {orderSent ? (
          /* ── ORDER SUCCESS ── */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center mb-6 animate-bounce-in"
              style={{ background: 'linear-gradient(135deg, #27ae60, #2ecc71)', boxShadow: '0 0 60px rgba(39,174,96,0.4)' }}
            >
              <Icon icon="mdi:check-circle" className="text-white text-6xl" />
            </div>
            <h3 className="font-display text-3xl font-bold text-white mb-2">¡Orden Enviada!</h3>
            {orderNumber && (
              <div
                className="px-8 py-4 rounded-3xl my-4"
                style={{
                  background: 'rgba(255,190,11,0.1)',
                  border: '2px solid rgba(255,190,11,0.4)',
                  boxShadow: '0 0 30px rgba(255,190,11,0.15)',
                }}
              >
                <p className="text-gray-400 text-xs tracking-widest uppercase mb-1">Número de orden</p>
                <p className="font-display text-5xl font-black text-brand-yellow">#{orderNumber}</p>
              </div>
            )}
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Tu pedido fue enviado a cocina.<br />Te avisaremos cuando esté listo.
            </p>
            <button
              onClick={handleClose}
              className="w-full py-4 rounded-2xl font-bold text-white transition-all active:scale-95"
              style={{ background: 'linear-gradient(135deg, #E63946, #c0392b)', boxShadow: '0 4px 24px rgba(230,57,70,0.4)' }}
            >
              Continuar explorando
            </button>
          </div>
        ) : (
          <>
            {/* ── ITEMS LIST ── */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-20 gap-4">
                  <div
                    className="w-20 h-20 rounded-3xl flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.05)' }}
                  >
                    <Icon icon="mdi:cart-off" className="text-gray-600 text-4xl" />
                  </div>
                  <div>
                    <p className="text-gray-400 font-semibold">Tu carrito está vacío</p>
                    <p className="text-gray-600 text-sm mt-1">Agrega platos del menú</p>
                  </div>
                </div>
              ) : (
                items.map((item, idx) => (
                  <div
                    key={item.menu_item_id}
                    className="p-4 rounded-2xl animate-slide-up"
                    style={{
                      animationDelay: `${idx * 0.05}s`,
                      animationFillMode: 'both',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.07)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{item.name}</p>
                        <p className="text-brand-red font-bold text-sm mt-0.5">
                          ${item.price.toFixed(2)} c/u
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.menu_item_id)}
                        className="p-1.5 rounded-xl text-gray-600 hover:text-brand-red hover:bg-red-500/10 transition-all"
                      >
                        <Icon icon="mdi:trash-can-outline" className="text-lg" />
                      </button>
                    </div>

                    {/* Quantity + subtotal */}
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="flex items-center rounded-xl overflow-hidden"
                        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                      >
                        <button
                          onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
                          className="px-3 py-2 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <Icon icon="mdi:minus" />
                        </button>
                        <span className="px-4 font-black text-white min-w-[2.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                          className="px-3 py-2 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <Icon icon="mdi:plus" />
                        </button>
                      </div>
                      <span className="font-bold text-brand-yellow text-sm">
                        = ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* ── FOOTER ── */}
            {items.length > 0 && (
              <div
                className="px-4 py-5 space-y-4"
                style={{ borderTop: '1px solid rgba(255,255,255,0.07)', background: 'rgba(0,0,0,0.3)' }}
              >
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notas para cocina (alergias, preferencias...)"
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-gray-600 text-sm resize-none outline-none focus:border-white/20 transition-colors"
                />

                {/* Total */}
                <div
                  className="flex items-center justify-between px-4 py-3 rounded-2xl"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  <span className="text-gray-400 font-medium text-sm">Total estimado</span>
                  <span
                    className="font-display text-2xl font-black"
                    style={{ color: '#E63946', textShadow: '0 0 20px rgba(230,57,70,0.5)' }}
                  >
                    ${total.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={handleSendOrder}
                  disabled={sending}
                  className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-white text-base transition-all active:scale-95 disabled:opacity-60"
                  style={{
                    background: 'linear-gradient(135deg, #E63946, #c0392b)',
                    boxShadow: '0 8px 32px rgba(230,57,70,0.45)',
                  }}
                >
                  {sending ? (
                    <>
                      <Icon icon="mdi:loading" className="text-xl animate-spin" />
                      Enviando a cocina...
                    </>
                  ) : (
                    <>
                      <Icon icon="mdi:send" className="text-xl" />
                      Enviar Orden a Cocina
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
