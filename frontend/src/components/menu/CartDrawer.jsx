// frontend/src/components/menu/CartDrawer.jsx
import { useState, useRef, useEffect } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import useCartStore from '../../context/cartStore'
import { ordersAPI, surveysAPI } from '../../services/api'

// Fases: cart → payment → processing → confirmed → survey → done
const PAYMENT_METHODS = [
  { id: 'cash',   label: 'Efectivo',          icon: 'mdi:cash',              desc: 'Paga al mesero' },
  { id: 'card',   label: 'Tarjeta de crédito',icon: 'mdi:credit-card',       desc: 'Visa, MC, Amex' },
  { id: 'debit',  label: 'Tarjeta de débito', icon: 'mdi:credit-card-outline',desc: 'Débito bancario' },
]

const SURVEY_QUESTIONS = [
  { key: 'servicio', label: 'Servicio al cliente',    icon: 'mdi:account-star' },
  { key: 'ambiente', label: 'Ambiente del restaurante',icon: 'mdi:store' },
  { key: 'comida',   label: 'Calidad de la comida',    icon: 'mdi:silverware-fork-knife' },
  { key: 'velocidad',label: 'Velocidad del servicio',  icon: 'mdi:clock-fast' },
  { key: 'general',  label: 'Experiencia general',     icon: 'mdi:heart' },
]
// Derived from SURVEY_QUESTIONS so both stay in sync
const INITIAL_RATINGS = Object.fromEntries(SURVEY_QUESTIONS.map((q) => [q.key, 0]))

const C = {
  bg:   'linear-gradient(160deg, #0D0D1A 0%, #13132A 100%)',
  surf: 'rgba(255,255,255,0.04)',
  bord: 'rgba(255,255,255,0.08)',
  red:  '#E63946',
  gold: '#FFBE0B',
  grn:  '#27ae60',
}

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map((star) => (
        <button key={star}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="text-3xl transition-transform active:scale-90 hover:scale-110"
          style={{ color: star <= (hovered || value) ? C.gold : 'rgba(255,255,255,0.15)', filter: star <= (hovered || value) ? 'drop-shadow(0 0 6px rgba(255,190,11,0.6))' : 'none' }}>
          ★
        </button>
      ))}
    </div>
  )
}

export default function CartDrawer() {
  const { isOpen, closeCart, items, updateQuantity, removeItem, clearCart, total, tableNumber, customerName } = useCartStore()
  const [phase,   setPhase]   = useState('cart')
  const [notes,   setNotes]   = useState('')
  const [payMethod, setPayMethod] = useState('cash')
  const [orderNumber, setOrderNumber] = useState(null)
  const [ratings, setRatings] = useState(INITIAL_RATINGS)
  const closeTimer = useRef(null)

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current) }, [])

  const setRating = (key, val) => setRatings((prev) => ({ ...prev, [key]: val }))
  const surveyComplete = Object.values(ratings).every((v) => v > 0)

  const handleClose = () => {
    closeCart()
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      setPhase('cart'); setNotes(''); setPayMethod('cash'); setRatings(INITIAL_RATINGS)
    }, 300)
  }

  const handleProceedPayment = () => { if (items.length > 0) setPhase('payment') }

  const handleConfirmPayment = async () => {
    setPhase('processing')
    try {
      const res = await ordersAPI.create({
        table_number: tableNumber,
        customer_name: customerName,
        notes,
        payment_method: payMethod,
        items: items.map((i) => ({ menu_item_id: i.menu_item_id, name: i.name, price: i.price, quantity: i.quantity, notes: i.notes })),
      })
      setOrderNumber(res.data.order_number)
      clearCart()
      toast.success('¡Pago confirmado! Orden enviada a cocina 👨‍🍳', { duration: 3000 })
      setTimeout(() => setPhase('confirmed'), 1200)
    } catch (err) {
      toast.error(err.message || 'Error al procesar el pago')
      setPhase('payment')
    }
  }

  const handleSubmitSurvey = async () => {
    if (!surveyComplete) return
    try { await surveysAPI.create({ order_number: orderNumber, ratings }) } catch { /* silent fail */ }
    setPhase('done')
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 z-50 backdrop-blur-sm" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={handleClose} />

      <div className="fixed right-0 top-0 h-full w-full max-w-md z-50 flex flex-col animate-slide-in"
        style={{ background: C.bg, borderLeft: '1px solid rgba(255,255,255,0.08)', boxShadow: '-20px 0 60px rgba(0,0,0,0.8)' }}>

        {/* Header común */}
        <div className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${C.red}, #c0392b)`, boxShadow: `0 0 16px rgba(230,57,70,0.4)` }}>
              <Icon icon={
                phase === 'payment' ? 'mdi:credit-card' :
                phase === 'processing' ? 'mdi:loading' :
                phase === 'confirmed' ? 'mdi:check-circle' :
                phase === 'survey' ? 'mdi:star' :
                phase === 'done' ? 'mdi:heart' : 'mdi:cart'
              } className={`text-white text-lg ${phase === 'processing' ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-lg leading-none">
                {phase === 'cart'       ? 'Tu Pedido' :
                 phase === 'payment'    ? 'Método de Pago' :
                 phase === 'processing' ? 'Procesando...' :
                 phase === 'confirmed'  ? '¡Pago Confirmado!' :
                 phase === 'survey'     ? 'Tu Opinión' : '¡Gracias!'}
              </h2>
              {tableNumber && phase === 'cart' && <span className="text-gray-500 text-xs">Mesa {tableNumber}</span>}
              {phase === 'payment' && <span className="text-gray-500 text-xs">Total: ${total.toFixed(2)}</span>}
            </div>
          </div>
          {phase !== 'processing' && (
            <button onClick={handleClose} className="p-2 rounded-xl text-gray-500 hover:text-white hover:bg-white/10 transition-all">
              <Icon icon="mdi:close" className="text-xl" />
            </button>
          )}
        </div>

        {/* ── FASE: CART ── */}
        {phase === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-20 gap-4">
                  <div className="w-20 h-20 rounded-3xl flex items-center justify-center" style={{ background: C.surf }}>
                    <Icon icon="mdi:cart-off" className="text-gray-600 text-4xl" />
                  </div>
                  <div>
                    <p className="text-gray-400 font-semibold">Tu carrito está vacío</p>
                    <p className="text-gray-600 text-sm mt-1">Agrega platos del menú</p>
                  </div>
                </div>
              ) : (
                items.map((item, idx) => (
                  <div key={item.menu_item_id} className="p-4 rounded-2xl animate-slide-up"
                    style={{ animationDelay: `${idx * 0.05}s`, animationFillMode: 'both', background: C.surf, border: `1px solid ${C.bord}` }}>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{item.name}</p>
                        <p className="text-red-400 font-bold text-sm mt-0.5">${item.price.toFixed(2)} c/u</p>
                      </div>
                      <button onClick={() => removeItem(item.menu_item_id)} className="p-1.5 rounded-xl text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <Icon icon="mdi:trash-can-outline" className="text-lg" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)', border: `1px solid ${C.bord}` }}>
                        <button onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)} className="px-3 py-2 text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                          <Icon icon="mdi:minus" />
                        </button>
                        <span className="px-4 font-black text-white min-w-[2.5rem] text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)} className="px-3 py-2 text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                          <Icon icon="mdi:plus" />
                        </button>
                      </div>
                      <span className="font-bold text-yellow-400 text-sm">= ${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="px-4 py-5 space-y-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)', background: 'rgba(0,0,0,0.3)' }}>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notas para cocina (alergias, preferencias...)" rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-gray-600 text-sm resize-none outline-none focus:border-white/20 transition-colors" />
                <div className="flex items-center justify-between px-4 py-3 rounded-2xl" style={{ background: C.surf, border: `1px solid ${C.bord}` }}>
                  <span className="text-gray-400 font-medium text-sm">Total estimado</span>
                  <span className="font-display text-2xl font-black" style={{ color: C.red, textShadow: '0 0 20px rgba(230,57,70,0.5)' }}>${total.toFixed(2)}</span>
                </div>
                <button onClick={handleProceedPayment}
                  className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-white text-base transition-all active:scale-95"
                  style={{ background: `linear-gradient(135deg, ${C.red}, #c0392b)`, boxShadow: '0 8px 32px rgba(230,57,70,0.45)' }}>
                  <Icon icon="mdi:credit-card" className="text-xl" />
                  Proceder al Pago
                  <Icon icon="mdi:arrow-right" />
                </button>
              </div>
            )}
          </>
        )}

        {/* ── FASE: PAYMENT ── */}
        {phase === 'payment' && (
          <div className="flex-1 flex flex-col px-4 py-6 gap-6">

            {/* Resumen del pedido */}
            <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${C.bord}` }}>
              <div className="px-4 py-3" style={{ background: 'rgba(255,255,255,0.03)', borderBottom: `1px solid ${C.bord}` }}>
                <p className="text-xs text-gray-500 uppercase tracking-widest">Resumen</p>
              </div>
              <div className="px-4 py-3 space-y-2 max-h-40 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.menu_item_id} className="flex justify-between text-sm">
                    <span className="text-gray-300">{item.name} <span className="text-gray-600">×{item.quantity}</span></span>
                    <span className="text-white font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center px-4 py-3" style={{ borderTop: `1px solid ${C.bord}`, background: 'rgba(255,255,255,0.03)' }}>
                <span className="font-bold text-white">Total</span>
                <span className="font-display text-2xl font-black" style={{ color: C.red }}>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Métodos de pago */}
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Selecciona método de pago</p>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((m) => (
                  <button key={m.id} onClick={() => setPayMethod(m.id)}
                    className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all active:scale-[0.98]"
                    style={{
                      background: payMethod === m.id ? 'rgba(230,57,70,0.12)' : C.surf,
                      border: `2px solid ${payMethod === m.id ? C.red : C.bord}`,
                      boxShadow: payMethod === m.id ? `0 0 20px rgba(230,57,70,0.2)` : 'none',
                    }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: payMethod === m.id ? `rgba(230,57,70,0.2)` : 'rgba(255,255,255,0.06)' }}>
                      <Icon icon={m.icon} className="text-xl" style={{ color: payMethod === m.id ? C.red : 'rgba(255,255,255,0.5)' }} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-sm" style={{ color: payMethod === m.id ? '#fff' : 'rgba(255,255,255,0.7)' }}>{m.label}</p>
                      <p className="text-xs text-gray-600">{m.desc}</p>
                    </div>
                    {payMethod === m.id && <Icon icon="mdi:check-circle" className="text-xl flex-shrink-0" style={{ color: C.red }} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto space-y-3">
              <button onClick={handleConfirmPayment}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-white text-base transition-all active:scale-95"
                style={{ background: `linear-gradient(135deg, ${C.grn}, #219150)`, boxShadow: '0 8px 32px rgba(39,174,96,0.4)' }}>
                <Icon icon="mdi:lock-check" className="text-xl" />
                Confirmar Pago — ${total.toFixed(2)}
              </button>
              <button onClick={() => setPhase('cart')} className="w-full py-3 rounded-2xl text-sm text-gray-500 hover:text-gray-300 transition-colors">
                ← Volver al carrito
              </button>
            </div>
          </div>
        )}

        {/* ── FASE: PROCESSING ── */}
        {phase === 'processing' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8 text-center">
            <div className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${C.grn}, #219150)`, boxShadow: `0 0 60px rgba(39,174,96,0.4)` }}>
              <Icon icon="mdi:loading" className="text-white text-5xl animate-spin" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white">Procesando pago...</p>
              <p className="text-gray-500 text-sm mt-2">Enviando orden a cocina</p>
            </div>
            <div className="flex gap-2">
              {[0,1,2].map(i => (
                <div key={i} className="w-2 h-2 rounded-full animate-bounce"
                  style={{ background: C.grn, animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        {/* ── FASE: CONFIRMED ── */}
        {phase === 'confirmed' && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-28 h-28 rounded-full flex items-center justify-center mb-6 animate-bounce-in"
              style={{ background: `linear-gradient(135deg, ${C.grn}, #2ecc71)`, boxShadow: '0 0 60px rgba(39,174,96,0.4)' }}>
              <Icon icon="mdi:check-circle" className="text-white text-6xl" />
            </div>
            <h3 className="font-display text-3xl font-bold text-white mb-2">¡Pago Confirmado!</h3>
            {orderNumber && (
              <div className="px-8 py-4 rounded-3xl my-4"
                style={{ background: 'rgba(255,190,11,0.1)', border: '2px solid rgba(255,190,11,0.4)', boxShadow: '0 0 30px rgba(255,190,11,0.15)' }}>
                <p className="text-gray-400 text-xs tracking-widest uppercase mb-1">Número de orden</p>
                <p className="font-display text-5xl font-black text-yellow-400">#{orderNumber}</p>
              </div>
            )}
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Tu pedido fue enviado a cocina.<br />Te avisaremos cuando esté listo.
            </p>
            <button onClick={() => setPhase('survey')}
              className="w-full py-4 rounded-2xl font-bold text-white transition-all active:scale-95"
              style={{ background: `linear-gradient(135deg, ${C.red}, #c0392b)`, boxShadow: '0 4px 24px rgba(230,57,70,0.4)' }}>
              Calificar experiencia →
            </button>
            <button onClick={handleClose} className="mt-3 w-full py-3 text-sm text-gray-600 hover:text-gray-400 transition-colors">
              Omitir
            </button>
          </div>
        )}

        {/* ── FASE: SURVEY ── */}
        {phase === 'survey' && (
          <div className="flex-1 flex flex-col px-5 py-5 overflow-y-auto">
            <p className="text-gray-500 text-sm mb-6 text-center">
              Ayúdanos a mejorar — ¡toma 30 segundos!
            </p>
            <div className="space-y-6 flex-1">
              {SURVEY_QUESTIONS.map((q, idx) => (
                <div key={q.key} className="animate-slide-up" style={{ animationDelay: `${idx * 0.07}s`, animationFillMode: 'both' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon icon={q.icon} className="text-base" style={{ color: C.gold }} />
                    <p className="text-white font-semibold text-sm">{q.label}</p>
                  </div>
                  <StarRating value={ratings[q.key]} onChange={(v) => setRating(q.key, v)} />
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              <button onClick={handleSubmitSurvey} disabled={!surveyComplete}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-white transition-all active:scale-95 disabled:opacity-50"
                style={{ background: surveyComplete ? `linear-gradient(135deg, ${C.grn}, #219150)` : C.surf, boxShadow: surveyComplete ? '0 8px 32px rgba(39,174,96,0.35)' : 'none', border: surveyComplete ? 'none' : `1px solid ${C.bord}` }}>
                <Icon icon="mdi:send" className="text-xl" />
                {surveyComplete ? 'Enviar opinión' : 'Califica todos los puntos'}
              </button>
              <button onClick={handleClose} className="w-full py-3 text-sm text-gray-600 hover:text-gray-400 transition-colors">
                Omitir
              </button>
            </div>
          </div>
        )}

        {/* ── FASE: DONE ── */}
        {phase === 'done' && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-28 h-28 rounded-full flex items-center justify-center mb-6 animate-bounce-in"
              style={{ background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)', boxShadow: '0 0 60px rgba(139,92,246,0.4)' }}>
              <Icon icon="mdi:heart" className="text-white text-6xl" />
            </div>
            <h3 className="font-display text-3xl font-bold text-white mb-2">¡Gracias!</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              Tu opinión nos ayuda a mejorar.<br />¡Disfruta tu comida!
            </p>
            <button onClick={handleClose}
              className="w-full py-4 rounded-2xl font-bold text-white transition-all active:scale-95"
              style={{ background: `linear-gradient(135deg, ${C.red}, #c0392b)`, boxShadow: '0 4px 24px rgba(230,57,70,0.4)' }}>
              Continuar explorando
            </button>
          </div>
        )}
      </div>
    </>
  )
}
