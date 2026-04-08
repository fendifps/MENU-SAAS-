// frontend/src/pages/admin/MenuManagePage.jsx
import { useState, useEffect, useRef } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { menuAPI, categoriesAPI } from '../../services/api'
import Modal from '../../components/shared/Modal'
import ConfirmDialog from '../../components/shared/ConfirmDialog'

const EMPTY_FORM = {
  name: '', description: '', price: '', category_id: '',
  available: true, featured: false, sort_order: 0,
}

const PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOWNhM2FmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+U2luIGltYWdlbjwvdGV4dD48L3N2Zz4='

export default function MenuManagePage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterCat, setFilterCat] = useState('')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const fileRef = useRef()

  const fetchAll = async () => {
    try {
      const [itemsRes, catsRes] = await Promise.all([menuAPI.getAll(), categoriesAPI.getAll()])
      setItems(itemsRes.data)
      setCategories(catsRes.data)
    } catch { toast.error('Error al cargar el menú') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const openCreate = () => {
    setEditTarget(null)
    setForm(EMPTY_FORM)
    setImageFile(null)
    setImagePreview(null)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditTarget(item)
    setForm({
      name: item.name,
      description: item.description || '',
      price: item.price,
      category_id: item.category_id || '',
      available: item.available,
      featured: item.featured,
      sort_order: item.sort_order || 0,
    })
    setImageFile(null)
    setImagePreview(item.image_url || null)
    setModalOpen(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setImagePreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price) return toast.error('Nombre y precio son requeridos')

    setSaving(true)
    try {
      // Imagen: usar base64 del preview o mantener la existente
      const data = {
        ...form,
        image_url: imagePreview !== (editTarget?.image_url || null)
          ? imagePreview
          : editTarget?.image_url || null,
      }

      if (editTarget) {
        await menuAPI.update(editTarget.id, data)
        toast.success('Plato actualizado ✓')
      } else {
        await menuAPI.create(data)
        toast.success('Plato creado ✓')
      }
      setModalOpen(false)
      fetchAll()
    } catch (err) {
      toast.error(err.message || 'Error al guardar')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await menuAPI.delete(deleteTarget.id)
      toast.success('Plato eliminado')
      setConfirmOpen(false)
      fetchAll()
    } catch { toast.error('Error al eliminar') }
    finally { setDeleting(false) }
  }

  const handleToggleAvailable = async (item) => {
    try {
      await menuAPI.update(item.id, { available: !item.available })
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, available: !i.available } : i))
    } catch { toast.error('Error al actualizar disponibilidad') }
  }

  const filtered = items.filter((item) => {
    const matchCat = filterCat ? item.category_id === filterCat : true
    const matchSearch = search
      ? item.name.toLowerCase().includes(search.toLowerCase())
      : true
    return matchCat && matchSearch
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-blue">Gestión del Menú</h1>
          <p className="text-gray-500 mt-1">{items.length} platos en total</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Icon icon="mdi:plus" className="text-xl" />
          Nuevo plato
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Icon icon="mdi:magnify" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar platos..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="input-field w-auto min-w-[160px]"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Items table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Icon icon="mdi:loading" className="text-4xl text-brand-red animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center text-gray-400">
          <Icon icon="mdi:food-off" className="text-6xl mx-auto mb-3" />
          <p className="font-medium">No se encontraron platos</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-16">Img</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Categoría</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Precio</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Estado</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <img
                      src={item.image_url || PLACEHOLDER}
                      alt={item.name}
                      onError={(e) => { e.target.src = PLACEHOLDER }}
                      className="w-12 h-12 rounded-xl object-cover bg-gray-100"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                    {item.description && (
                      <p className="text-gray-400 text-xs truncate max-w-[200px]">{item.description}</p>
                    )}
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 text-xs text-yellow-600 font-medium mt-0.5">
                        <Icon icon="mdi:star" className="text-sm" /> Destacado
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    {item.category_name ? (
                      <span className="badge bg-blue-50 text-blue-700">
                        <Icon icon={item.category_icon || 'mdi:food'} />
                        {item.category_name}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-sm">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-brand-red">${parseFloat(item.price).toFixed(2)}</span>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <button
                      onClick={() => handleToggleAvailable(item)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        item.available
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      <Icon icon={item.available ? 'mdi:check-circle' : 'mdi:minus-circle'} />
                      {item.available ? 'Disponible' : 'No disponible'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 hover:bg-blue-50 hover:text-brand-blue text-gray-400 rounded-xl transition-all"
                        title="Editar"
                      >
                        <Icon icon="mdi:pencil" className="text-lg" />
                      </button>
                      <button
                        onClick={() => { setDeleteTarget(item); setConfirmOpen(true) }}
                        className="p-2 hover:bg-red-50 hover:text-brand-red text-gray-400 rounded-xl transition-all"
                        title="Eliminar"
                      >
                        <Icon icon="mdi:trash-can-outline" className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? `Editar: ${editTarget.name}` : 'Nuevo plato'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {/* Image upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Imagen del plato</label>
            <div
              onClick={() => fileRef.current.click()}
              className="border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:border-brand-red transition-all group"
            >
              {imagePreview ? (
                <div className="relative h-48">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                    <span className="text-white font-semibold text-sm flex items-center gap-2">
                      <Icon icon="mdi:camera" className="text-xl" /> Cambiar imagen
                    </span>
                  </div>
                </div>
              ) : (
                <div className="h-36 flex flex-col items-center justify-center text-gray-400 gap-2">
                  <Icon icon="mdi:image-plus" className="text-4xl" />
                  <span className="text-sm">Haz clic para subir imagen</span>
                  <span className="text-xs">JPG, PNG, WEBP — máx. 5MB</span>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="ej: Mofongo con Camarones"
                required
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe el plato, ingredientes principales..."
                rows={2}
                className="input-field resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Precio (USD) *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0.00"
                  required
                  className="input-field pl-8"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Categoría</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="input-field"
              >
                <option value="">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Orden</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                min="0"
                className="input-field"
              />
            </div>

            <div className="flex flex-col gap-3 justify-end">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div
                  onClick={() => setForm({ ...form, available: !form.available })}
                  className={`w-12 h-6 rounded-full transition-all relative ${form.available ? 'bg-green-500' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.available ? 'left-6' : 'left-0.5'}`} />
                </div>
                <span className="text-sm font-medium text-gray-700">Disponible</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div
                  onClick={() => setForm({ ...form, featured: !form.featured })}
                  className={`w-12 h-6 rounded-full transition-all relative ${form.featured ? 'bg-brand-yellow' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.featured ? 'left-6' : 'left-0.5'}`} />
                </div>
                <span className="text-sm font-medium text-gray-700">Destacado</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost flex-1">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <Icon icon="mdi:loading" className="animate-spin" /> : <Icon icon="mdi:check" />}
              {editTarget ? 'Guardar cambios' : 'Crear plato'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="¿Eliminar plato?"
        message={`Se eliminará permanentemente "${deleteTarget?.name}" del menú.`}
        loading={deleting}
      />
    </div>
  )
}
