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
    entradas: 'mdi:food-appetizer',
    platos:   'mdi:silverware-fork-knife',
    bebidas:  'mdi:cup-water',
    postres:  'mdi:cake-variant',
  }
  const key = Object.keys(map).find((k) => cat.name.toLowerCase().includes(k))
  return key ? map[key] : 'mdi:food'
}

// ─── 3 fases: landing → picker → items ───────────────────
// Paleta minimalista elegante
const STYLE = {
  bg:       '#0C0C0C',
  surface:  'rgba(255,255,255,0.04)',
  border:   'rgba(255,255,255,0.07)',
  gold:     '#C8A97E',
  red:      '#D64545',
  textPri:  '#F0EDE8',
  textSec:  'rgba(240,237,232,0.38)',
}

export default function MenuPage() {
  const [categories, setCategories] = useState([])
  const [items,      setItems]      = useState([])
  const [phase,      setPhase]      = useState('landing')   // landing | picker | items
  const [activeId,   setActiveId]   = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [entering,   setEntering]   = useState(false)       // trigger de animación entrada

  const { count, toggleCart } = useCartStore()

  useEffect(() => {
    Promise.all([categoriesAPI.getAll(), menuAPI.getAll({ available: true })])
      .then(([catRes, itemRes]) => {
        setCategories(catRes.data)
        setItems(itemRes.data)
      })
      .finally(() => setLoading(false))
  }, [])

  /* ── transiciones de fase ── */
  const goToPicker = () => {
    setPhase('picker')
    setTimeout(() => setEntering(true), 30)
  }

  const goToItems = (catId) => {
    setActiveId(catId)
    setEntering(false)
    setTimeout(() => {
      setPhase('items')
      setTimeout(() => setEntering(true), 30)
    }, 220)
  }

  const backToPicker = () => {
    setEntering(false)
    setTimeout(() => {
      setPhase('picker')
      setTimeout(() => setEntering(true), 30)
    }, 220)
  }

  const filtered = items.filter((i) => i.category_id === activeId)
  const activeCat = categories.find((c) => c.id === activeId)

  /* ── Loading ── */
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center"
      style={{ background: STYLE.bg }}>
      <div className="flex gap-2">
        {[0,1,2].map(i => (
          <div key={i} className="w-2 h-2 rounded-full animate-bounce"
            style={{ background: STYLE.gold, animationDelay: `${i*0.15}s` }} />
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen font-body overflow-hidden" style={{ background: STYLE.bg }}>

      {/* ══════════════════════════════
          FASE 1 — LANDING
      ══════════════════════════════ */}
      {phase === 'landing' && (
        <div className="min-h-screen flex flex-col items-center justify-center px-8 relative overflow-hidden">

          {/* Glow ambiental */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: `radial-gradient(ellipse 55% 35% at 50% 55%, ${STYLE.red}12 0%, transparent 70%)`,
          }} />

          {/* Contenido central */}
          <div className="relative z-10 flex flex-col items-center text-center gap-8 animate-slide-up">

            {/* Icono logo */}
            <div
              className="w-28 h-28 rounded-[2rem] flex items-center justify-center"
              style={{
                background: `linear-gradient(145deg, ${STYLE.red}, #a83232)`,
                boxShadow: `0 0 80px ${STYLE.red}40, 0 20px 60px rgba(0,0,0,0.6)`,
              }}
            >
              <Icon icon="mdi:silverware-fork-knife" className="text-white text-6xl" />
            </div>

            {/* Nombre */}
            <div>
              <h1 className="font-display font-black text-white"
                style={{ fontSize: 'clamp(2.4rem,8vw,5rem)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                Albert<br />Mofongo
              </h1>
              <p className="mt-4 tracking-[0.25em] uppercase text-xs"
                style={{ color: STYLE.textSec }}>
                Restaurante Puertorriqueño · Hackensack, NJ
              </p>
            </div>

            {/* Línea divisoria */}
            <div style={{ width: '1px', height: '48px', background: `linear-gradient(to bottom, transparent, ${STYLE.gold}, transparent)` }} />

            {/* CTA */}
            <button
              onClick={goToPicker}
              className="group relative overflow-hidden flex items-center gap-3 px-12 py-5 rounded-2xl font-bold text-lg tracking-wide active:scale-95 transition-transform"
              style={{
                background: `linear-gradient(135deg, ${STYLE.red}, #a83232)`,
                boxShadow: `0 8px 40px ${STYLE.red}45`,
                color: '#fff',
              }}
            >
              {/* Shine */}
              <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
                <div className="absolute top-0 bottom-0 w-1/3"
                  style={{ background: 'linear-gradient(105deg,transparent,rgba(255,255,255,0.14),transparent)', animation: 'shine 2.8s linear infinite' }} />
              </div>
              <Icon icon="mdi:silverware-fork-knife" className="text-xl relative z-10" />
              <span className="relative z-10">Abrir Menú</span>
              <Icon icon="mdi:arrow-right" className="relative z-10 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Pulso fondo decorativo */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
            style={{ background: `radial-gradient(ellipse, ${STYLE.gold}08, transparent 70%)`, filter: 'blur(40px)' }} />
        </div>
      )}

      {/* ══════════════════════════════
          FASE 2 — SELECTOR DE CATEGORÍA
      ══════════════════════════════ */}
      {phase === 'picker' && (
        <div
          className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
          style={{
            transition: 'opacity 0.3s ease, transform 0.3s ease',
            opacity:   entering ? 1 : 0,
            transform: entering ? 'translateY(0)' : 'translateY(18px)',
          }}
        >
          {/* Encabezado minimal */}
          <div className="flex flex-col items-center gap-3 mb-14">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${STYLE.red}, #a83232)` }}>
              <Icon icon="mdi:silverware-fork-knife" className="text-white" />
            </div>
            <h2 className="font-display font-bold text-2xl" style={{ color: STYLE.textPri }}>
              ¿Qué deseas hoy?
            </h2>
            <p className="text-sm" style={{ color: STYLE.textSec }}>Selecciona una categoría</p>
          </div>

          {/* ─── 4 TARJETAS DE CATEGORÍA — CENTRADAS ─── */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
            {categories.map((cat, idx) => {
              const count = items.filter((i) => i.category_id === cat.id).length
              return (
                <button
                  key={cat.id}
                  onClick={() => goToItems(cat.id)}
                  className="group relative flex flex-col items-center justify-center gap-4 py-10 px-6 rounded-3xl text-center active:scale-95 transition-all duration-200"
                  style={{
                    background: STYLE.surface,
                    border: `1px solid ${STYLE.border}`,
                    boxShadow: 'none',
                    animationDelay: `${idx * 0.08}s`,
                    animation: 'cardEnter 0.45s cubic-bezier(0.22,1,0.36,1) both',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.07)'
                    e.currentTarget.style.border = `1px solid rgba(255,255,255,0.14)`
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = `0 16px 48px rgba(0,0,0,0.5)`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = STYLE.surface
                    e.currentTarget.style.border = `1px solid ${STYLE.border}`
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {/* Icono con fondo sutil */}
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                    style={{ background: 'rgba(255,255,255,0.06)' }}
                  >
                    <Icon icon={getCatIcon(cat)} className="text-3xl" style={{ color: STYLE.gold }} />
                  </div>

                  {/* Nombre */}
                  <div>
                    <p className="font-display font-bold text-lg leading-none" style={{ color: STYLE.textPri }}>
                      {cat.name}
                    </p>
                    <p className="text-xs mt-2" style={{ color: STYLE.textSec }}>
                      {count} {count === 1 ? 'plato' : 'platos'}
                    </p>
                  </div>

                  {/* Flecha */}
                  <Icon icon="mdi:arrow-right" className="absolute bottom-4 right-4 text-sm opacity-0 group-hover:opacity-60 transition-opacity"
                    style={{ color: STYLE.gold }} />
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
        <div
          style={{
            transition: 'opacity 0.3s ease, transform 0.3s ease',
            opacity:   entering ? 1 : 0,
            transform: entering ? 'translateY(0)' : 'translateY(18px)',
          }}
        >
          {/* ── HEADER ── */}
          <header
            className="fixed top-0 left-0 right-0 z-50"
            style={{
              background: 'rgba(12,12,12,0.92)',
              backdropFilter: 'blur(20px)',
              borderBottom: `1px solid ${STYLE.border}`,
            }}
          >
            <div className="max-w-6xl mx-auto px-5 py-4 flex items-center gap-4">

              {/* Volver */}
              <button
                onClick={backToPicker}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all active:scale-95"
                style={{ background: STYLE.surface, border: `1px solid ${STYLE.border}`, color: STYLE.textSec }}
                onMouseEnter={e => e.currentTarget.style.color = STYLE.textPri}
                onMouseLeave={e => e.currentTarget.style.color = STYLE.textSec}
              >
                <Icon icon="mdi:arrow-left" className="text-lg" />
                <span className="text-sm font-medium hidden sm:block">Categorías</span>
              </button>

              {/* Tabs de categoría — centrados */}
              <div className="flex-1 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar">
                {categories.map((cat) => {
                  const isActive = cat.id === activeId
                  return (
                    <button
                      key={cat.id}
                      onClick={() => goToItems(cat.id)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-2xl font-semibold text-sm whitespace-nowrap transition-all duration-200 flex-shrink-0 active:scale-95"
                      style={{
                        background: isActive ? STYLE.textPri : STYLE.surface,
                        border:     isActive ? 'none' : `1px solid ${STYLE.border}`,
                        color:      isActive ? STYLE.bg : STYLE.textSec,
                        boxShadow:  isActive ? '0 4px 20px rgba(240,237,232,0.12)' : 'none',
                        transform:  isActive ? 'translateY(-1px)' : 'none',
                      }}
                    >
                      <Icon icon={getCatIcon(cat)} className="text-base" />
                      {cat.name}
                    </button>
                  )
                })}
              </div>

              {/* Acciones derecha */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <TableSelector />
                <button
                  onClick={toggleCart}
                  className="relative p-3 rounded-xl transition-all active:scale-95"
                  style={{
                    background: count > 0 ? STYLE.red : STYLE.surface,
                    border: `1px solid ${STYLE.border}`,
                    boxShadow: count > 0 ? `0 0 20px ${STYLE.red}40` : 'none',
                  }}
                >
                  <Icon icon="mdi:cart-outline" className="text-white text-xl" />
                  {count > 0 && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black animate-pop"
                      style={{ background: STYLE.gold, color: STYLE.bg }}>
                      {count}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* ── CONTENIDO ── */}
          <main className="max-w-6xl mx-auto px-5 pb-32" style={{ paddingTop: '96px' }}>

            {/* Título sección */}
            {activeCat && (
              <div className="flex items-center gap-4 py-8 border-b mb-8"
                style={{ borderColor: STYLE.border }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ background: STYLE.surface, border: `1px solid ${STYLE.border}` }}>
                  <Icon icon={getCatIcon(activeCat)} className="text-2xl" style={{ color: STYLE.gold }} />
                </div>
                <div>
                  <h2 className="font-display font-bold text-2xl" style={{ color: STYLE.textPri }}>
                    {activeCat.name}
                  </h2>
                  {activeCat.description && (
                    <p className="text-sm mt-0.5" style={{ color: STYLE.textSec }}>{activeCat.description}</p>
                  )}
                </div>
                <span className="ml-auto text-sm font-medium px-3 py-1.5 rounded-xl"
                  style={{ background: STYLE.surface, color: STYLE.textSec, border: `1px solid ${STYLE.border}` }}>
                  {filtered.length} platos
                </span>
              </div>
            )}

            {/* Grid */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Icon icon="mdi:food-off" className="text-5xl" style={{ color: STYLE.textSec }} />
                <p className="font-medium" style={{ color: STYLE.textSec }}>Sin platos disponibles</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map((item, idx) => (
                  <MenuItemCard key={item.id} item={item} index={idx} />
                ))}
              </div>
            )}
          </main>

          {/* Cart flotante móvil */}
          {count > 0 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 sm:hidden animate-slide-up">
              <button onClick={toggleCart}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white active:scale-95 transition-transform"
                style={{ background: STYLE.red, boxShadow: `0 8px 32px ${STYLE.red}50` }}>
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
