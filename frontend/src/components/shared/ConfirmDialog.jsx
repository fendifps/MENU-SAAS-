// frontend/src/components/shared/ConfirmDialog.jsx
import { Icon } from '@iconify/react'

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Eliminar', loading }) {
  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white rounded-3xl shadow-2xl z-50 animate-bounce-in p-6">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Icon icon="mdi:alert" className="text-3xl text-brand-red" />
          </div>
          <h3 className="font-display text-xl font-bold text-gray-800 mb-2">{title}</h3>
          <p className="text-gray-500 text-sm mb-6">{message}</p>
          <div className="flex gap-3 w-full">
            <button onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="btn-primary flex-1 flex items-center justify-center gap-2 bg-brand-red"
            >
              {loading
                ? <Icon icon="mdi:loading" className="animate-spin" />
                : <Icon icon="mdi:trash-can" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
