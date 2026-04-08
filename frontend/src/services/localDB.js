// frontend/src/services/localDB.js
// Base de datos local usando localStorage — reemplaza PostgreSQL

const RESTAURANT_ID = 'a1b2c3d4-0000-0000-0000-000000000001'

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

// ── Colecciones ─────────────────────────────────────────
function getCollection(key) {
  try {
    return JSON.parse(localStorage.getItem(`am_${key}`) || '[]')
  } catch {
    return []
  }
}

function setCollection(key, data) {
  localStorage.setItem(`am_${key}`, JSON.stringify(data))
}

// Emite un evento DOM para sincronización en tiempo real (misma pestaña)
function emitEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }))
}

// ── Seed data ────────────────────────────────────────────
const SEED = {
  users: [
    {
      id: 'user-admin-001',
      restaurant_id: RESTAURANT_ID,
      name: 'Administrador',
      email: 'admin@albertmofongo.com',
      password: 'Admin123!',
      role: 'admin',
      created_at: new Date().toISOString(),
    },
  ],
  categories: [
    { id: 'cat-1', restaurant_id: RESTAURANT_ID, name: 'Entradas', description: 'Para comenzar', icon: 'mdi:food-appetizer', sort_order: 1, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-2', restaurant_id: RESTAURANT_ID, name: 'Platos Fuertes', description: 'Nuestros platos principales', icon: 'mdi:silverware-fork-knife', sort_order: 2, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-3', restaurant_id: RESTAURANT_ID, name: 'Bebidas', description: 'Refrescos y bebidas', icon: 'mdi:cup-water', sort_order: 3, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-4', restaurant_id: RESTAURANT_ID, name: 'Postres', description: 'Dulces y postres', icon: 'mdi:cake-variant', sort_order: 4, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ],
  menu_items: [
    // Entradas
    { id: 'item-1', restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Tostones', description: 'Plátanos verdes fritos aplastados, crujientes y dorados', price: 6.99, image_url: null, available: true, featured: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-2', restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Alcapurrias', description: 'Frituras de masa de yuca y plátano rellenas de picadillo', price: 8.99, image_url: null, available: true, featured: false, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-3', restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Bacalaítos', description: 'Frituras de bacalao crujientes y sabrosas', price: 7.99, image_url: null, available: true, featured: false, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    // Platos Fuertes
    { id: 'item-4', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Mofongo con Camarones', description: 'Mofongo de plátano con camarones al ajillo en salsa criolla', price: 24.99, image_url: null, available: true, featured: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-5', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Mofongo con Pernil', description: 'Mofongo relleno de pernil asado con chicharrón', price: 22.99, image_url: null, available: true, featured: true, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-6', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Pernil Asado', description: 'Pierna de cerdo marinada y asada lentamente con especias criollas', price: 19.99, image_url: null, available: true, featured: false, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-7', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Arroz con Pollo', description: 'Pollo guisado con arroz con gandules y sofrito casero', price: 17.99, image_url: null, available: true, featured: false, sort_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-8', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Chuletas Fritas', description: 'Chuletas de cerdo adobadas y fritas, servidas con tostones y arroz', price: 18.99, image_url: null, available: true, featured: false, sort_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    // Bebidas
    { id: 'item-9', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Piña Colada', description: 'Cóctel tropical de piña y coco, servida fría', price: 9.99, image_url: null, available: true, featured: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-10', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Agua de Coco', description: 'Agua de coco natural, refrescante y tropical', price: 5.99, image_url: null, available: true, featured: false, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-11', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Refresco', description: 'Variedad de refrescos: Coca-Cola, Sprite, Agua', price: 3.99, image_url: null, available: true, featured: false, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    // Postres
    { id: 'item-12', restaurant_id: RESTAURANT_ID, category_id: 'cat-4', name: 'Tembleque', description: 'Postre de coco cremoso y suave, típico puertorriqueño', price: 6.99, image_url: null, available: true, featured: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ],
}

function init() {
  if (!localStorage.getItem('am_initialized')) {
    setCollection('users', SEED.users)
    setCollection('categories', SEED.categories)
    setCollection('menu_items', SEED.menu_items)
    setCollection('orders', [])
    localStorage.setItem('am_order_counter', '0')
    localStorage.setItem('am_initialized', 'true')
  }
}

// ── AUTH ─────────────────────────────────────────────────
export const authDB = {
  login(email, password) {
    const users = getCollection('users')
    const user = users.find((u) => u.email === email && u.password === password)
    if (!user) throw new Error('Credenciales incorrectas')
    const { password: _, ...safe } = user
    // Token simple con Base64 (no requiere backend)
    const payload = { id: user.id, email: user.email, role: user.role, exp: Date.now() + 8 * 3600 * 1000 }
    const token = btoa(JSON.stringify(payload))
    return { token, user: safe }
  },

  me(token) {
    try {
      const payload = JSON.parse(atob(token))
      if (payload.exp < Date.now()) throw new Error('Sesión expirada')
      const users = getCollection('users')
      const user = users.find((u) => u.id === payload.id)
      if (!user) throw new Error('Usuario no encontrado')
      const { password: _, ...safe } = user
      return safe
    } catch {
      throw new Error('Token inválido')
    }
  },
}

// ── CATEGORIES ───────────────────────────────────────────
export const categoriesDB = {
  getAll() {
    return getCollection('categories')
      .filter((c) => c.active)
      .sort((a, b) => a.sort_order - b.sort_order)
  },

  getById(id) {
    const cat = getCollection('categories').find((c) => c.id === id)
    if (!cat) throw new Error('Categoría no encontrada')
    return cat
  },

  create(data) {
    const categories = getCollection('categories')
    const newCat = {
      id: generateId(),
      restaurant_id: RESTAURANT_ID,
      active: true,
      sort_order: categories.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...data,
    }
    categories.push(newCat)
    setCollection('categories', categories)
    return newCat
  },

  update(id, data) {
    const categories = getCollection('categories')
    const idx = categories.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error('Categoría no encontrada')
    categories[idx] = { ...categories[idx], ...data, updated_at: new Date().toISOString() }
    setCollection('categories', categories)
    return categories[idx]
  },

  delete(id) {
    const categories = getCollection('categories')
    const idx = categories.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error('Categoría no encontrada')
    categories[idx].active = false
    categories[idx].updated_at = new Date().toISOString()
    setCollection('categories', categories)
    return { message: 'Categoría eliminada' }
  },
}

// ── MENU ITEMS ───────────────────────────────────────────
export const menuItemsDB = {
  getAll(filters = {}) {
    const categories = getCollection('categories')
    let items = getCollection('menu_items')

    if (filters.category_id) items = items.filter((i) => i.category_id === filters.category_id)
    if (filters.available !== undefined) {
      const val = filters.available === true || filters.available === 'true'
      items = items.filter((i) => i.available === val)
    }

    // Join category data
    return items
      .map((item) => {
        const cat = categories.find((c) => c.id === item.category_id)
        return {
          ...item,
          category_name: cat?.name || null,
          category_icon: cat?.icon || null,
        }
      })
      .sort((a, b) => a.sort_order - b.sort_order)
  },

  getById(id) {
    const item = getCollection('menu_items').find((i) => i.id === id)
    if (!item) throw new Error('Plato no encontrado')
    return item
  },

  create(data) {
    const items = getCollection('menu_items')
    const newItem = {
      id: generateId(),
      restaurant_id: RESTAURANT_ID,
      available: true,
      featured: false,
      image_url: null,
      sort_order: items.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...data,
      price: parseFloat(data.price),
    }
    items.push(newItem)
    setCollection('menu_items', items)
    return newItem
  },

  update(id, data) {
    const items = getCollection('menu_items')
    const idx = items.findIndex((i) => i.id === id)
    if (idx === -1) throw new Error('Plato no encontrado')
    const updated = {
      ...items[idx],
      ...data,
      updated_at: new Date().toISOString(),
    }
    if (data.price !== undefined) updated.price = parseFloat(data.price)
    if (data.available !== undefined) updated.available = data.available === true || data.available === 'true'
    if (data.featured !== undefined) updated.featured = data.featured === true || data.featured === 'true'
    items[idx] = updated
    setCollection('menu_items', items)
    return items[idx]
  },

  delete(id) {
    const items = getCollection('menu_items')
    const filtered = items.filter((i) => i.id !== id)
    if (filtered.length === items.length) throw new Error('Plato no encontrado')
    setCollection('menu_items', filtered)
    return { message: 'Plato eliminado' }
  },
}

// ── ORDERS ───────────────────────────────────────────────
export const ordersDB = {
  getAll(filters = {}) {
    let orders = getCollection('orders')

    if (filters.status) orders = orders.filter((o) => o.status === filters.status)
    if (filters.date) {
      const d = new Date(filters.date).toDateString()
      orders = orders.filter((o) => new Date(o.created_at).toDateString() === d)
    }

    return orders
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, filters.limit ? parseInt(filters.limit) : 100)
  },

  getById(id) {
    const order = getCollection('orders').find((o) => o.id === id)
    if (!order) throw new Error('Orden no encontrada')
    return order
  },

  create(data) {
    const orders = getCollection('orders')
    const counter = parseInt(localStorage.getItem('am_order_counter') || '0') + 1
    localStorage.setItem('am_order_counter', String(counter))

    const total = (data.items || []).reduce(
      (sum, i) => sum + parseFloat(i.price) * parseInt(i.quantity),
      0
    )

    const newOrder = {
      id: generateId(),
      restaurant_id: RESTAURANT_ID,
      order_number: counter,
      table_number: data.table_number || null,
      customer_name: data.customer_name || '',
      status: 'pending',
      notes: data.notes || '',
      total_amount: parseFloat(total.toFixed(2)),
      items: (data.items || []).map((i) => ({
        id: generateId(),
        menu_item_id: i.menu_item_id,
        name: i.name,
        price: parseFloat(i.price),
        quantity: parseInt(i.quantity),
        notes: i.notes || '',
      })),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    orders.push(newOrder)
    setCollection('orders', orders)
    emitEvent('am:new_order', newOrder)
    return newOrder
  },

  updateStatus(id, status) {
    const orders = getCollection('orders')
    const idx = orders.findIndex((o) => o.id === id)
    if (idx === -1) throw new Error('Orden no encontrada')
    orders[idx] = { ...orders[idx], status, updated_at: new Date().toISOString() }
    setCollection('orders', orders)
    emitEvent('am:order_updated', orders[idx])
    return orders[idx]
  },

  getDashboard() {
    const orders = getCollection('orders')
    const today = new Date().toDateString()
    const todayOrders = orders.filter((o) => new Date(o.created_at).toDateString() === today)

    const statusCounts = { pending: 0, preparing: 0, ready: 0, delivered: 0, cancelled: 0 }
    todayOrders.forEach((o) => {
      if (statusCounts[o.status] !== undefined) statusCounts[o.status]++
    })

    const revenue = todayOrders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + parseFloat(o.total_amount), 0)

    // Top items
    const itemMap = {}
    todayOrders.forEach((o) =>
      o.items.forEach((i) => {
        if (!itemMap[i.name]) itemMap[i.name] = { name: i.name, total_sold: 0, revenue: 0 }
        itemMap[i.name].total_sold += i.quantity
        itemMap[i.name].revenue += i.price * i.quantity
      })
    )
    const topItems = Object.values(itemMap)
      .sort((a, b) => b.total_sold - a.total_sold)
      .slice(0, 5)

    return {
      today: { orders: todayOrders.length, revenue },
      statusCounts: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
      topItems,
      recentOrders: orders
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 8),
    }
  },
}

// Inicializar en la primera carga
init()
