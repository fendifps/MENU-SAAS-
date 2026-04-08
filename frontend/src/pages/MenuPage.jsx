// frontend/src/pages/MenuPage.jsx
import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { categoriesAPI, menuAPI } from '../services/api'
import useCartStore from '../context/cartStore'
import CartDrawer from '../components/menu/CartDrawer'
import MenuItemCard from '../components/menu/MenuItemCard'
import TableSelector from '../components/menu/TableSelector'

function getCatIcon(cat) {
  if (cat.icon) return cat.icon
  const map = {
    entradas: 'mdi:food-variant',
    platos:   'mdi:silverware-fork-knife',
    bebidas:  'mdi:cup-water',
    postres:  'mdi:cake-variant',
  }
  const key = Object.keys(map).find((k) => cat.name.toLowerCase().includes(k))
  return key ? map[key] : 'mdi:food'
}

const S = {
  bg:      '#0C0C0C',
  surf:    'rgba(255,255,255,0.04)',
  border:  'rgba(255,255,255,0.08)',
  gold:    '#C8A97E',
  red:     '#D64545',
  textPri: '#F0EDE8',
  textSec: 'rgba(240,237,232,0.4)',
}

// Color de acento por posición de categoría (entradas, platos, bebidas, postres)
const CAT_ACCENTS = ['#E8845A', '#C8A97E', '#5AADE8', '#A87EC8']

export default function MenuPage() {
  const [categories, setCategories] = useState([])
  const [items,      setItems]      = useState([])
  const [phase,      setPhase]      = useState('landing')
  const [activeId,   setActiveId]   = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [entering,   setEntering]   = useState(false)

  const { count, toggleCart } = useCartStore()

  useEffect(() => {
    Promise.all([categoriesAPI.getAll(), menuAPI.getAll({ available: true })])
      .then(([catRes, itemRes]) => {
        setCategories(catRes.data)
        setItems(itemRes.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const goToPicker = () => { setPhase('picker'); setTimeout(() => setEntering(true), 30) }

  const goToItems = (catId) => {
    setActiveId(catId)
    if (phase === 'items') {
      // ya estamos en items — solo cambia la categoría con fade
      setEntering(false)
      setTimeout(() => setEntering(true), 180)
    } else {
      setEntering(false)
      setTimeout(() => { setPhase('items'); setTimeout(() => setEntering(true), 30) }, 220)
    }
  }

  const backToPicker = () => {
    setEntering(false)
    setTimeout(() => { setPhase('picker'); setTimeout(() => setEntering(true), 30) }, 220)
  }

  const filtered  = items.filter((i) => i.category_id === activeId)
  const activeCat = categories.find((c) => c.id === activeId)

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: S.bg }}>
      <div className="flex gap-2">
        {[0,1,2].map(i => (
          <div key={i} className="w-2.5 h-2.5 rounded-full animate-bounce"
            style={{ background: S.gold, animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen font-body overflow-hidden" style={{ background: S.bg }}>

      {/* ══════════════════════════════
          FASE 1 — LANDING
      ══════════════════════════════ */}
      {phase === 'landing' && (
        <div className="min-h-screen flex flex-col items-center justify-center px-8 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: `radial-gradient(ellipse 55% 35% at 50% 55%, ${S.red}12 0%, transparent 70%)` }} />

          <div className="relative z-10 flex flex-col items-center text-center gap-8 animate-slide-up">
            <div className="w-28 h-28 rounded-[2rem] flex items-center justify-center"
              style={{ background: `linear-gradient(145deg, ${S.red}, #a83232)`, boxShadow: `0 0 80px ${S.red}40, 0 20px 60px rgba(0,0,0,0.6)` }}>
              <Icon icon="mdi:silverware-fork-knife" className="text-white text-6xl" />
            </div>

            <div>
              <h1 className="font-display font-black text-white"
                style={{ fontSize: 'clamp(2.4rem,8vw,5rem)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                Albert<br />Mofongo
              </h1>
              <p className="mt-4 tracking-[0.25em] uppercase text-xs" style={{ color: S.textSec }}>
                Restaurante Puertorriqueño · Hackensack, NJ
              </p>
            </div>

            <div style={{ width: '1px', height: '48px', background: `linear-gradient(to bottom, transparent, ${S.gold}, transparent)` }} />

            <button onClick={goToPicker}
              className="group relative overflow-hidden flex items-center gap-3 px-12 py-5 rounded-2xl font-bold text-lg tracking-wide active:scale-95 transition-transform"
              style={{ background: `linear-gradient(135deg, ${S.red}, #a83232)`, boxShadow: `0 8px 40px ${S.red}45`, color: '#fff' }}>
              <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
                <div className="absolute top-0 bottom-0 w-1/3"
                  style={{ background: 'linear-gradient(105deg,transparent,rgba(255,255,255,0.14),transparent)', animation: 'shine 2.8s linear infinite' }} />
              </div>
              <Icon icon="mdi:silverware-fork-knife" className="text-xl relative z-10" />
              <span className="relative z-10">Abrir Menú</span>
              <Icon icon="mdi:arrow-right" className="relative z-10 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
            style={{ background: `radial-gradient(ellipse, ${S.gold}08, transparent 70%)`, filter: 'blur(40px)' }} />
        </div>
      )}

      {/* ══════════════════════════════
          FASE 2 — SELECTOR DE CATEGORÍA
      ══════════════════════════════ */}
      {phase === 'picker' && (
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
          style={{ transition: 'opacity 0.3s ease, transform 0.3s ease', opacity: entering ? 1 : 0, transform: entering ? 'translateY(0)' : 'translateY(18px)' }}>

          <div className="flex flex-col items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${S.red}, #a83232)` }}>
              <Icon icon="mdi:silverware-fork-knife" className="text-white" />
            </div>
            <h2 className="font-display font-bold text-2xl" style={{ color: S.textPri }}>¿Qué deseas hoy?</h2>
            <p className="text-sm" style={{ color: S.textSec }}>Selecciona una categoría</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
            {categories.map((cat, idx) => {
              const catItems   = items.filter((i) => i.category_id === cat.id)
              const featured   = catItems.filter((i) => i.featured).slice(0, 2)
              const rest       = catItems.filter((i) => !i.featured).slice(0, 2 - featured.length)
              const preview    = [...featured, ...rest].slice(0, 3)
              const minPrice   = catItems.length ? Math.min(...catItems.map((i) => i.price)) : null
              const accentColor = CAT_ACCENTS[idx % CAT_ACCENTS.length]

              return (
                <button key={cat.id} onClick={() => goToItems(cat.id)}
                  className="group relative flex flex-col gap-0 rounded-3xl text-left overflow-hidden active:scale-[0.98] transition-all duration-200"
                  style={{ background: S.surf, border: `1px solid ${S.border}`, animation: 'cardEnter 0.45s cubic-bezier(0.22,1,0.36,1) both', animationDelay: `${idx * 0.08}s`, boxShadow: 'none' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.55)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = S.border }}
                >
                  {/* Franja de color superior */}
                  <div className="h-1 w-full flex-shrink-0" style={{ background: accentColor }} />

                  {/* Cuerpo */}
                  <div className="flex flex-col gap-3 p-5">
                    {/* Ícono + nombre */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                        style={{ background: `${accentColor}22` }}>
                        <Icon icon={getCatIcon(cat)} className="text-2xl" style={{ color: accentColor }} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-lg leading-none" style={{ color: S.textPri }}>{cat.name}</p>
                        {cat.description && (
                          <p className="text-xs mt-1 line-clamp-1" style={{ color: S.textSec }}>{cat.description}</p>
                        )}
                      </div>
                    </div>

                    {/* Lista de platos preview */}
                    {preview.length > 0 && (
                      <div className="space-y-1.5">
                        {preview.map((item) => (
                          <div key={item.id} className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: accentColor }} />
                            <span className="text-xs truncate" style={{ color: S.textSec }}>{item.name}</span>
                            {item.featured && (
                              <Icon icon="mdi:star" className="text-xs flex-shrink-0" style={{ color: S.gold }} />
                            )}
                          </div>
                        ))}
                        {catItems.length > preview.length && (
                          <p className="text-xs pl-3" style={{ color: S.textSec, opacity: 0.5 }}>
                            +{catItems.length - preview.length} más...
                          </p>
                        )}
                      </div>
                    )}

                    {/* Pie: precio + conteo */}
                    <div className="flex items-center justify-between pt-1"
                      style={{ borderTop: `1px solid ${S.border}` }}>
                      {minPrice !== null && (
                        <span className="text-xs font-semibold" style={{ color: accentColor }}>
                          Desde ${minPrice.toFixed(2)}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs ml-auto" style={{ color: S.textSec }}>
                        {catItems.length} platos
                        <Icon icon="mdi:arrow-right" className="text-xs group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════
          FASE 3 — ITEMS DEL MENÚ
      ══════════════════════════════ */}
      {phase === 'items' && (
        <div style={{ transition: 'opacity 0.25s ease', opacity: entering ? 1 : 0 }}>

          <header className="fixed top-0 left-0 right-0 z-50"
            style={{ background: 'rgba(12,12,12,0.96)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: `1px solid ${S.border}` }}>

            <div className="flex items-center gap-3 px-4 pt-4 pb-2">

              {/* Logo + nombre */}
              <button onClick={backToPicker}
                className="flex items-center gap-2.5 flex-1 min-w-0 active:opacity-70 transition-opacity">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${S.red}, #a83232)` }}>
                  <Icon icon="mdi:silverware-fork-knife" className="text-white text-base" />
                </div>
                <div className="text-left min-w-0">
                  <p className="font-display font-bold text-sm leading-none truncate" style={{ color: S.textPri }}>Albert Mofongo</p>
                  <p className="text-xs mt-0.5 leading-none truncate" style={{ color: S.textSec }}>
                    {activeCat ? activeCat.name : 'Menú'}
                  </p>
                </div>
              </button>

              {/* Selector de mesa */}
              <TableSelector />

              {/* Carrito */}
              <button onClick={toggleCart}
                className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl active:scale-95 transition-all"
                style={{
                  background: count > 0 ? `linear-gradient(135deg, ${S.red}, #a83232)` : S.surf,
                  border: `1px solid ${count > 0 ? S.red : S.border}`,
                  boxShadow: count > 0 ? `0 4px 20px ${S.red}45` : 'none',
                }}>
                <Icon icon="mdi:cart-outline" className="text-white text-lg" />
                {count > 0 && (
                  <span className="font-black text-sm text-white leading-none">{count}</span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
              {categories.map((cat) => {
                const isActive = cat.id === activeId
                return (
                  <button key={cat.id} onClick={() => goToItems(cat.id)}
                    className="flex items-center gap-2 px-4 py-2 rounded-2xl font-semibold text-sm whitespace-nowrap transition-all duration-200 flex-shrink-0 active:scale-95"
                    style={{
                      background: isActive ? S.textPri : S.surf,
                      border:     isActive ? 'none' : `1px solid ${S.border}`,
                      color:      isActive ? S.bg : S.textSec,
                      transform:  isActive ? 'translateY(-1px)' : 'none',
                      boxShadow:  isActive ? '0 4px 16px rgba(240,237,232,0.15)' : 'none',
                    }}>
                    <Icon icon={getCatIcon(cat)} className="text-sm" />
                    {cat.name}
                  </button>
                )
              })}
            </div>
          </header>

          {/* ── CONTENIDO ── */}
          {/* paddingTop cubre las dos filas del header (~108px) */}
          <main className="max-w-6xl mx-auto px-4 pb-32" style={{ paddingTop: '112px' }}>

            {activeCat && (
              <div className="flex items-center gap-3 py-6 mb-4"
                style={{ borderBottom: `1px solid ${S.border}` }}>
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: S.surf, border: `1px solid ${S.border}` }}>
                  <Icon icon={getCatIcon(activeCat)} className="text-xl" style={{ color: S.gold }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display font-bold text-xl leading-none" style={{ color: S.textPri }}>{activeCat.name}</h2>
                  {activeCat.description && (
                    <p className="text-xs mt-1 truncate" style={{ color: S.textSec }}>{activeCat.description}</p>
                  )}
                </div>
                <span className="text-xs font-medium px-3 py-1.5 rounded-xl flex-shrink-0"
                  style={{ background: S.surf, color: S.textSec, border: `1px solid ${S.border}` }}>
                  {filtered.length} platos
                </span>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Icon icon="mdi:food-off" className="text-5xl" style={{ color: S.textSec }} />
                <p className="font-medium" style={{ color: S.textSec }}>Sin platos disponibles</p>
              </div>
            ) : (
              /* key={activeId} fuerza re-mount del grid y re-dispara animaciones al cambiar categoría */
              <div key={activeId} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map((item, idx) => (
                  <MenuItemCard key={item.id} item={item} index={idx} />
                ))}
              </div>
            )}
          </main>

          {/* FAB carrito móvil */}
          {count > 0 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 sm:hidden animate-slide-up">
              <button onClick={toggleCart}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white active:scale-95 transition-transform"
                style={{ background: S.red, boxShadow: `0 8px 32px ${S.red}50` }}>
                <Icon icon="mdi:cart" className="text-xl" />
                Ver pedido ({count})
              </button>
            </div>
          )}

          <CartDrawer />
        </div>
      )}
    </div>
  )
}
