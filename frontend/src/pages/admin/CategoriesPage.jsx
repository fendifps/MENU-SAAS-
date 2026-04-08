// frontend/src/pages/admin/CategoriesPage.jsx
import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { categoriesAPI } from '../../services/api'
import Modal from '../../components/shared/Modal'
import ConfirmDialog from '../../components/shared/ConfirmDialog'

const ICON_OPTIONS = [
  { value: 'mdi:food-appetizer', label: 'Entradas' },
  { value: 'mdi:silverware-fork-knife', label: 'Platos' },
  { value: 'mdi:cup-water', label: 'Bebidas' },
  { value: 'mdi:cake-variant', label: 'Postres' },
  { value: 'mdi:pizza', label: 'Pizza' },
  { value: 'mdi:hamburger', label: 'Burger' },
  { value: 'mdi:fish', label: 'Mariscos' },
  { value: 'mdi:leaf', label: 'Vegano' },
  { value: 'mdi:food', label: 'General' },
  { value: 'mdi:coffee', label: 'Café' },
  { value: 'mdi:bottle-soda', label: 'Sodas' },
  { value: 'mdi:ice-cream', label: 'Helados' },
]

const EMPTY_FORM = { name: '', description: '', icon: 'mdi:food', sort_order: 0 }

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetch = async () => {
    try {
      const res = await categoriesAPI.getAll()
      setCategories(res.data)
    } catch { toast.error('Error al cargar categorías') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const openCreate = () => {
    setEditTarget(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (cat) => {
    setEditTarget(cat)
    setForm({ name: cat.name, description: cat.description || '', icon: cat.icon || 'mdi:food', sort_order: cat.sort_order || 0 })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editTarget) {
        await categoriesAPI.update(editTarget.id, form)
        toast.success('Categoría actualizada')
      } else {
        await categoriesAPI.create(form)
        toast.success('Categoría creada')
      }
      setModalOpen(false)
      fetch()
    } catch (err) {
      toast.error(err.message || 'Error al guardar')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await categoriesAPI.delete(deleteTarget.id)
      toast.success('Categoría eliminada')
      setConfirmOpen(false)
      fetch()
    } catch { toast.error('Error al eliminar') }
    finally { setDeleting(false) }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-blue">Categorías</h1>
          <p className="text-gray-500 mt-1">Organiza tu menú por secciones</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Icon icon="mdi:plus" className="text-xl" />
          Nueva categoría
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Icon icon="mdi:loading" className="text-4xl text-brand-red animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="card p-16 text-center text-gray-400">
          <Icon icon="mdi:tag-off" className="text-6xl mx-auto mb-3" />
          <p className="font-medium">No hay categorías aún</p>
          <button onClick={openCreate} className="btn-primary mt-4 inline-flex items-center gap-2">
            <Icon icon="mdi:plus" /> Crear primera categoría
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="card p-5 flex flex-col gap-4 hover:shadow-md transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-brand-blue/10 rounded-2xl flex items-center justify-center">
                    <Icon icon={cat.icon || 'mdi:food'} className="text-2xl text-brand-blue" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-brand-blue">{cat.name}</h3>
                    <p className="text-xs text-gray-400">Orden: {cat.sort_order}</p>
                  </div>
                </div>
              </div>
              {cat.description && (
                <p className="text-gray-500 text-sm line-clamp-2">{cat.description}</p>
              )}
              <div className="flex gap-2 mt-auto">
                <button
                  onClick={() => openEdit(cat)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl border border-gray-200 hover:border-brand-blue hover:text-brand-blue text-gray-500 text-sm font-medium transition-all"
                >
                  <Icon icon="mdi:pencil" />
                  Editar
                </button>
                <button
                  onClick={() => { setDeleteTarget(cat); setConfirmOpen(true) }}
                  className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-gray-200 hover:border-brand-red hover:text-brand-red text-gray-400 text-sm transition-all"
                >
                  <Icon icon="mdi:trash-can-outline" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Editar categoría' : 'Nueva categoría'}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="ej: Entradas, Platos fuertes..."
              required
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Descripción opcional..."
              rows={2}
              className="input-field resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Icono</label>
            <div className="grid grid-cols-4 gap-2">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, icon: opt.value })}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${
                    form.icon === opt.value
                      ? 'border-brand-red bg-red-50'
                      : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <Icon icon={opt.value} className="text-2xl text-brand-blue" />
                  <span className="text-xs text-gray-500">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Orden de aparición</label>
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
              min="0"
              className="input-field w-32"
            />
            <p className="text-xs text-gray-400 mt-1">Número menor = aparece primero</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost flex-1">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <Icon icon="mdi:loading" className="animate-spin" /> : <Icon icon="mdi:check" />}
              {editTarget ? 'Guardar cambios' : 'Crear categoría'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="¿Eliminar categoría?"
        message={`Se eliminará "${deleteTarget?.name}". Los platos de esta categoría quedarán sin categoría.`}
        loading={deleting}
      />
    </div>
  )
}
