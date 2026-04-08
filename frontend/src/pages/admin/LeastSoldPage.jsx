// frontend/src/pages/admin/LeastSoldPage.jsx
import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { ordersAPI } from '../../services/api'

function ym(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(ymStr) {
  const [y, m] = ymStr.split('-')
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('es-US', { month: 'long', year: 'numeric' })
}

function buildMonthOptions() {
  const opts = []
  const now = new Date()
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    opts.push(ym(d))
  }
  return opts
}

const CAT_COLORS = ['bg-red-50 text-brand-red', 'bg-blue-50 text-brand-blue', 'bg-green-50 text-green-700', 'bg-yellow-50 text-yellow-700', 'bg-purple-50 text-purple-700']

function statusColor(sold) {
  if (sold === 0) return { bar: '#ef4444', bg: 'bg-red-50',    text: 'text-red-700',    label: 'Sin ventas' }
  if (sold <= 3)  return { bar: '#f97316', bg: 'bg-orange-50', text: 'text-orange-700', label: 'Muy bajo' }
  if (sold <= 10) return { bar: '#eab308', bg: 'bg-yellow-50', text: 'text-yellow-700', label: 'Bajo' }
  return              { bar: '#22c55e', bg: 'bg-green-50',  text: 'text-green-700',  label: 'Normal' }
}

export default function LeastSoldPage() {
  const [items,     setItems]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [month,     setMonth]     = useState(ym(new Date()))
  const [catFilter, setCatFilter] = useState('all')
  const months = buildMonthOptions()

  useEffect(() => {
    setLoading(true)
    ordersAPI.getLeastSold(month)
      .then((res) => setItems(res.data))
      .finally(() => setLoading(false))
  }, [month])

  const categories = [...new Set(items.map((i) => i.category_name))].filter(Boolean)
  const visible = catFilter === 'all' ? items : items.filter((i) => i.category_name === catFilter)
  const maxSold = Math.max(...visible.map((i) => i.total_sold), 1)
  const zeroCount = visible.filter((i) => i.total_sold === 0).length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-blue flex items-center gap-2">
            <Icon icon="mdi:trending-down" className="text-brand-red" />
            Platos Menos Vendidos
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Identifica los platos con menor demanda para optimizar el menú.
          </p>
        </div>

        {/* Selector de mes */}
        <select value={month} onChange={(e) => setMonth(e.target.value)}
          className="input-field w-auto text-sm capitalize">
          {months.map((m) => (
            <option key={m} value={m}>{monthLabel(m)}</option>
          ))}
        </select>
      </div>

      {/* KPIs rápidos */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: 'mdi:food-off',      label: 'Sin ventas',  value: items.filter(i => i.total_sold === 0).length,                       color: 'text-red-500',    bg: 'bg-red-50' },
            { icon: 'mdi:trending-down', label: 'Ventas bajas',value: items.filter(i => i.total_sold > 0 && i.total_sold <= 3).length,    color: 'text-orange-500', bg: 'bg-orange-50' },
            { icon: 'mdi:alert',         label: 'Riesgo medio',value: items.filter(i => i.total_sold > 3 && i.total_sold <= 10).length,   color: 'text-yellow-600', bg: 'bg-yellow-50' },
            { icon: 'mdi:check-circle',  label: 'Rendimiento normal', value: items.filter(i => i.total_sold > 10).length,                color: 'text-green-600',  bg: 'bg-green-50' },
          ].map((kpi) => (
            <div key={kpi.label} className="card p-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${kpi.bg}`}>
                <Icon icon={kpi.icon} className={`text-xl ${kpi.color}`} />
              </div>
              <p className="font-display text-2xl font-bold text-gray-800">{kpi.value}</p>
              <p className="text-gray-500 text-xs mt-0.5">{kpi.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Alerta si hay platos sin ventas */}
      {!loading && zeroCount > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-100">
          <Icon icon="mdi:alert-circle" className="text-red-500 text-xl flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-700 text-sm">
              {zeroCount} plato{zeroCount > 1 ? 's' : ''} sin ninguna venta en {monthLabel(month)}
            </p>
            <p className="text-red-500 text-xs mt-0.5">
              Considera actualizar el precio, la descripción o retirarlo del menú temporalmente.
            </p>
          </div>
        </div>
      )}

      {/* Filtros por categoría */}
      {!loading && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCatFilter('all')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${catFilter === 'all' ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            Todas ({items.length})
          </button>
          {categories.map((cat, idx) => (
            <button key={cat} onClick={() => setCatFilter(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${catFilter === cat ? 'bg-brand-blue text-white' : `${CAT_COLORS[idx % CAT_COLORS.length].split(' ')[0]} ${CAT_COLORS[idx % CAT_COLORS.length].split(' ')[1]} hover:opacity-80`}`}>
              {cat} ({items.filter(i => i.category_name === cat).length})
            </button>
          ))}
        </div>
      )}

      {/* Tabla */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Icon icon="mdi:loading" className="text-4xl text-brand-red animate-spin" />
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
            <Icon icon="mdi:food-off" className="text-5xl" />
            <p className="font-medium">No hay datos para este mes</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {/* Head */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-4">Plato</div>
              <div className="col-span-2">Categoría</div>
              <div className="col-span-2 text-right">Precio</div>
              <div className="col-span-2">Vendidos</div>
              <div className="col-span-1 text-center">Estado</div>
            </div>

            {visible.map((item, idx) => {
              const sc = statusColor(item.total_sold)
              const barPct = maxSold > 0 ? Math.round((item.total_sold / maxSold) * 100) : 0
              return (
                <div key={item.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50 transition-colors">
                  {/* Rank */}
                  <div className="col-span-1 text-center">
                    <span className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-red-100 text-red-700' : idx === 1 ? 'bg-orange-100 text-orange-700' : idx === 2 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                      {idx + 1}
                    </span>
                  </div>

                  {/* Nombre + descripción */}
                  <div className="col-span-4 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{item.name}</p>
                    {item.description && (
                      <p className="text-gray-400 text-xs mt-0.5 line-clamp-1">{item.description}</p>
                    )}
                  </div>

                  {/* Categoría */}
                  <div className="col-span-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-brand-blue">
                      <Icon icon={item.category_icon || 'mdi:food'} className="text-xs" />
                      {item.category_name}
                    </span>
                  </div>

                  {/* Precio */}
                  <div className="col-span-2 text-right">
                    <p className="font-semibold text-gray-700 text-sm">${parseFloat(item.price).toFixed(2)}</p>
                    {item.revenue > 0 && (
                      <p className="text-gray-400 text-xs">${item.revenue.toFixed(2)} total</p>
                    )}
                  </div>

                  {/* Barra de ventas */}
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${barPct}%`, background: sc.bar }} />
                      </div>
                      <span className="text-sm font-bold text-gray-700 w-5 text-right flex-shrink-0">
                        {item.total_sold}
                      </span>
                    </div>
                  </div>

                  {/* Badge estado */}
                  <div className="col-span-1 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${sc.bg} ${sc.text}`}>
                      {sc.label}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400 text-center">
        Mostrando ventas de <span className="font-semibold capitalize">{monthLabel(month)}</span> · Ordenado de menor a mayor
      </p>
    </div>
  )
}
