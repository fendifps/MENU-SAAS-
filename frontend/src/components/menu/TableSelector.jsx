// frontend/src/components/menu/TableSelector.jsx
import { useState } from 'react'
import { Icon } from '@iconify/react'
import useCartStore from '../../context/cartStore'

export default function TableSelector() {
  const { tableNumber, setTableNumber } = useCartStore()
  const [editing, setEditing] = useState(false)
  const [temp, setTemp] = useState(tableNumber)

  const handleSave = () => {
    setTableNumber(temp)
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={temp}
          onChange={(e) => setTemp(e.target.value)}
          placeholder="# mesa"
          className="w-24 bg-white/10 text-white border border-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white/20"
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
        />
        <button
          onClick={handleSave}
          className="bg-brand-yellow text-brand-blue p-2 rounded-xl font-bold text-sm"
        >
          <Icon icon="mdi:check" className="text-lg" />
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => { setTemp(tableNumber); setEditing(true) }}
      className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3 py-2 rounded-xl text-sm transition-all"
    >
      <Icon icon="mdi:table-chair" className="text-lg text-brand-yellow" />
      {tableNumber ? `Mesa ${tableNumber}` : 'Seleccionar mesa'}
    </button>
  )
}
