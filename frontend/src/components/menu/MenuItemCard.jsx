// frontend/src/components/menu/MenuItemCard.jsx
import { useState } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import useCartStore from '../../context/cartStore'

const GOLD   = '#C8A97E'
const RED    = '#D64545'
const BG     = '#0C0C0C'
const SURF   = 'rgba(255,255,255,0.04)'
const BORDER = 'rgba(255,255,255,0.07)'
const TEXT   = '#F0EDE8'
const MUTED  = 'rgba(240,237,232,0.38)'

// Gradiente placeholder si no hay imagen
const BG_GRADIENTS = [
  'linear-gradient(145deg,#1a0a0a,#2d1010)',
  'linear-gradient(145deg,#0a0d1a,#101828)',
  'linear-gradient(145deg,#0a1a0f,#102818)',
  'linear-gradient(145deg,#1a160a,#282010)',
]
function getBg(id = '') {
  return BG_GRADIENTS[id.charCodeAt(id.length - 1) % BG_GRADIENTS.length]
}

const FOOD_ICONS = [
  'mdi:silverware-fork-knife','mdi:food','mdi:hamburger','mdi:pizza','mdi:fish','mdi:cup-water',
]
function getIcon(id = '') {
  return FOOD_ICONS[id.charCodeAt(id.length - 1) % FOOD_ICONS.length]
}

export default function MenuItemCard({ item, index = 0 }) {
  const [imgError, setImgError] = useState(false)
  const [adding,   setAdding]   = useState(false)
  const [hovered,  setHovered]  = useState(false)
  const { addItem, updateQuantity, removeItem, items } = useCartStore()

  const inCart  = items.find((i) => i.menu_item_id === item.id)
  const hasImg  = item.image_url && !imgError

  const handleAdd = () => {
    setAdding(true)
    addItem(item)
    toast(`${item.name} agregado`, {
      style: { background: '#181818', color: TEXT, border: `1px solid ${BORDER}`, borderRadius: '14px' },
      duration: 1800,
    })
    setTimeout(() => setAdding(false), 500)
  }

  const inc = () => updateQuantity(item.id, (inCart?.quantity || 0) + 1)
  const dec = () => {
    if (inCart?.quantity === 1) removeItem(item.id)
    else updateQuantity(item.id, (inCart?.quantity || 1) - 1)
  }

  return (
    <div
      className="animate-card-enter"
      style={{ animationDelay: `${index * 0.06}s`, opacity: 0 }}
    >
      <div
        className="relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300"
        style={{
          background: SURF,
          border: `1px solid ${hovered ? 'rgba(255,255,255,0.13)' : BORDER}`,
          boxShadow: hovered ? '0 20px 60px rgba(0,0,0,0.55)' : '0 2px 16px rgba(0,0,0,0.3)',
          transform: hovered ? 'translateY(-5px)' : 'translateY(0)',
          opacity: item.available ? 1 : 0.5,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >

        {/* ── IMAGEN / PLACEHOLDER ── */}
        <div className="relative overflow-hidden h-44 flex-shrink-0">
          {hasImg ? (
            <img
              src={item.image_url}
              alt={item.name}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500"
              style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: getBg(item.id) }}>
              <Icon icon={getIcon(item.id)} className="text-7xl" style={{ color: 'rgba(255,255,255,0.07)' }} />
            </div>
          )}

          {/* Gradiente inferior */}
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(to top, rgba(12,12,12,0.9) 0%, rgba(12,12,12,0.2) 50%, transparent 100%)'
          }} />

          {/* Precio flotante */}
          <div className="absolute bottom-3 left-3">
            <span className="font-black text-2xl" style={{ color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.8)' }}>
              ${parseFloat(item.price).toFixed(2)}
            </span>
          </div>

          {/* Badge destacado */}
          {item.featured && (
            <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
              style={{ background: 'rgba(200,169,126,0.15)', border: `1px solid ${GOLD}55`, color: GOLD }}>
              <Icon icon="mdi:star" className="text-sm" />
              Destacado
            </div>
          )}

          {/* Cantidad en carrito */}
          {inCart && (
            <div className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center text-sm font-black animate-pop"
              style={{ background: RED, color: '#fff', boxShadow: `0 0 14px ${RED}70` }}>
              {inCart.quantity}
            </div>
          )}
        </div>

        {/* ── CONTENIDO ── */}
        <div className="p-4 flex flex-col gap-3 flex-1">
          <div className="flex-1">
            <h3 className="font-display font-bold text-base leading-snug" style={{ color: TEXT }}>
              {item.name}
            </h3>
            {item.description && (
              <p className="text-xs mt-1.5 line-clamp-2 leading-relaxed" style={{ color: MUTED }}>
                {item.description}
              </p>
            )}
          </div>

          {/* ── ACCIONES ── */}
          {item.available && (
            inCart ? (
              /* Controles cantidad */
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center flex-1 overflow-hidden rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${BORDER}` }}>
                  <button onClick={dec}
                    className="px-3 py-2.5 transition-colors hover:bg-white/10"
                    style={{ color: MUTED }}>
                    <Icon icon="mdi:minus" />
                  </button>
                  <span className="flex-1 text-center font-black" style={{ color: TEXT }}>
                    {inCart.quantity}
                  </span>
                  <button onClick={inc}
                    className="px-3 py-2.5 transition-colors hover:bg-white/10"
                    style={{ color: MUTED }}>
                    <Icon icon="mdi:plus" />
                  </button>
                </div>
                <span className="text-sm font-bold whitespace-nowrap" style={{ color: GOLD }}>
                  ${(item.price * inCart.quantity).toFixed(2)}
                </span>
              </div>
            ) : (
              /* Botón agregar */
              <button
                onClick={handleAdd}
                disabled={adding}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all duration-200 active:scale-95"
                style={{
                  background: adding
                    ? 'rgba(255,255,255,0.07)'
                    : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${adding ? 'rgba(255,255,255,0.15)' : BORDER}`,
                  color: adding ? GOLD : TEXT,
                }}
                onMouseEnter={e => { if (!adding) { e.currentTarget.style.background = 'rgba(255,255,255,0.09)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)' } }}
                onMouseLeave={e => { if (!adding) { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = BORDER } }}
              >
                <Icon icon={adding ? 'mdi:check' : 'mdi:plus'} className="text-base" />
                {adding ? 'Agregado' : 'Agregar al pedido'}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  )
}
