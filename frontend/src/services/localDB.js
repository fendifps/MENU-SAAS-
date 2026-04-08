// frontend/src/services/localDB.js
const RESTAURANT_ID = 'a1b2c3d4-0000-0000-0000-000000000001'
const DB_VERSION = '5'

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}
function getCollection(key) {
  try { return JSON.parse(localStorage.getItem(`am_${key}`) || '[]') } catch { return [] }
}
function setCollection(key, data) { localStorage.setItem(`am_${key}`, JSON.stringify(data)) }
function emitEvent(name, detail) { window.dispatchEvent(new CustomEvent(name, { detail })) }

const SEED = {
  users: [
    { id: 'user-admin-001', restaurant_id: RESTAURANT_ID, name: 'Administrador', email: 'admin', password: 'admin', role: 'admin', created_at: new Date().toISOString() },
  ],
  categories: [
    { id: 'cat-1', restaurant_id: RESTAURANT_ID, name: 'Entradas',       description: 'Para comenzar con sabor',         icon: 'mdi:food-variant',          sort_order: 1, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-2', restaurant_id: RESTAURANT_ID, name: 'Platos Fuertes', description: 'Nuestros platos principales',      icon: 'mdi:silverware-fork-knife', sort_order: 2, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-3', restaurant_id: RESTAURANT_ID, name: 'Bebidas',        description: 'Refrescos y bebidas tropicales',   icon: 'mdi:cup-water',             sort_order: 3, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'cat-4', restaurant_id: RESTAURANT_ID, name: 'Postres',        description: 'Dulces típicos puertorriqueños',   icon: 'mdi:cake-variant',          sort_order: 4, active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ],
  menu_items: [
    // Entradas
    { id: 'item-1',  restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Tostones',              description: 'Plátanos verdes fritos dos veces, aplastados y crujientes. Servidos con mojo de ajo y aceite de oliva.',                        price:  6.99, image_url: null, available: true, featured: true,  sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-2',  restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Alcapurrias',           description: 'Frituras artesanales de masa de yuca y plátano rellenas de picadillo de res con sofrito casero. 3 unidades.',                   price:  8.99, image_url: null, available: true, featured: false, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-3',  restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Bacalaítos',            description: 'Frituras crujientes de bacalao desalado con harina y especias frescas. 4 unidades.',                                             price:  7.99, image_url: null, available: true, featured: false, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-13', restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Empanadillas de Carne', description: 'Empanadillas horneadas rellenas de carne molida guisada con aceitunas, pimientos y sofrito. 3 unidades.',                        price:  8.50, image_url: null, available: true, featured: false, sort_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-14', restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Sorullitos de Maíz',    description: 'Barras fritas de masa de maíz dulce, crujientes por fuera y suaves por dentro. Servidos con salsa rosada. 6 unidades.',          price:  6.50, image_url: null, available: true, featured: false, sort_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-15', restaurant_id: RESTAURANT_ID, category_id: 'cat-1', name: 'Plato de Frituras',     description: 'Surtido de nuestras mejores frituras: tostones, alcapurrias, bacalaítos y sorullitos. Perfecto para compartir.',                  price: 18.99, image_url: null, available: true, featured: true,  sort_order: 6, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    // Platos Fuertes
    { id: 'item-4',  restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Mofongo con Camarones', description: 'Mofongo de plátano verde machacado con chicharrón y camarones al ajillo en salsa criolla. Nuestro plato estrella.',               price: 24.99, image_url: null, available: true, featured: true,  sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-5',  restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Mofongo con Pernil',    description: 'Mofongo relleno de jugoso pernil asado con chicharrón crujiente y caldo de pollo reducido.',                                       price: 22.99, image_url: null, available: true, featured: true,  sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-16', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Mofongo con Pollo',     description: 'Mofongo tradicional relleno de pollo guisado en salsa criolla con papas, zanahorias y aceitunas.',                                price: 20.99, image_url: null, available: true, featured: false, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-6',  restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Pernil Asado',          description: 'Pierna de cerdo marinada 24h con adobo casero y asada lentamente. Piel crocante y carne jugosa. Incluye arroz y habichuelas.',    price: 19.99, image_url: null, available: true, featured: false, sort_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-7',  restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Arroz con Pollo',       description: 'Pollo guisado sobre arroz con gandules amarillo, sofrito casero, culantro y pimientos. El plato del hogar puertorriqueño.',        price: 17.99, image_url: null, available: true, featured: false, sort_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-8',  restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Chuletas Fritas',       description: 'Chuletas de cerdo adobadas con sazonador casero y fritas hasta lograr una costra dorada. Con tostones y arroz blanco.',            price: 18.99, image_url: null, available: true, featured: false, sort_order: 6, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-17', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Bistec Encebollado',    description: 'Bistec de res marinado en limón y ajo, salteado con cebollas caramelizadas. Con tostones y arroz con habichuelas.',                price: 21.99, image_url: null, available: true, featured: false, sort_order: 7, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-18', restaurant_id: RESTAURANT_ID, category_id: 'cat-2', name: 'Camarones al Ajillo',   description: 'Camarones jumbo salteados en mantequilla, ajo confitado y vino blanco. Servidos con arroz blanco y tostones.',                     price: 25.99, image_url: null, available: true, featured: true,  sort_order: 8, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    // Bebidas
    { id: 'item-9',  restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Piña Colada',       description: 'El cóctel tropical más famoso: piña fresca y crema de coco con hielo. Con o sin alcohol.',                        price:  9.99, image_url: null, available: true, featured: true,  sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-10', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Agua de Coco',      description: 'Agua de coco natural extraída del día, refrescante y llena de electrolitos naturales.',                           price:  5.99, image_url: null, available: true, featured: false, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-11', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Refresco',          description: 'Selección de refrescos fríos: Coca-Cola, Diet Coke, Sprite, Ginger Ale. Vaso grande con hielo.',                 price:  3.99, image_url: null, available: true, featured: false, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-19', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Jugo de Tamarindo', description: 'Bebida de tamarindo natural, azúcar y agua. Sabor agridulce tropical del Caribe.',                               price:  4.99, image_url: null, available: true, featured: false, sort_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-20', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Malta India',       description: 'La bebida maltada puertorriqueña por excelencia. Fría en lata, cremosa y dulce. Ícono boricua.',                  price:  4.50, image_url: null, available: true, featured: false, sort_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-21', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Limonada de Casa',  description: 'Limonada casera con limones frescos, azúcar de caña y menta. Vaso grande con hielo triturado.',                  price:  5.50, image_url: null, available: true, featured: false, sort_order: 6, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-22', restaurant_id: RESTAURANT_ID, category_id: 'cat-3', name: 'Sangría Tropical',  description: 'Vino tinto, jugo de naranja, frutas frescas y un toque de ron caribeño. Para mayores de 21 años.',               price: 11.99, image_url: null, available: true, featured: true,  sort_order: 7, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    // Postres
    { id: 'item-12', restaurant_id: RESTAURANT_ID, category_id: 'cat-4', name: 'Tembleque',      description: 'Postre cremoso de leche de coco, azúcar y canela. El postre más tradicional de Puerto Rico.',                                    price: 6.99, image_url: null, available: true, featured: true,  sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-23', restaurant_id: RESTAURANT_ID, category_id: 'cat-4', name: 'Flan de Queso', description: 'Flan artesanal de queso crema con caramelo de azúcar quemada. Denso y cremoso, horneado al baño María.',                          price: 7.99, image_url: null, available: true, featured: true,  sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-24', restaurant_id: RESTAURANT_ID, category_id: 'cat-4', name: 'Arroz con Leche',description: 'Arroz cocido en leche con canela, vainilla y ralladura de limón. Cremoso y reconfortante, servido frío.',                        price: 5.99, image_url: null, available: true, featured: false, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-25', restaurant_id: RESTAURANT_ID, category_id: 'cat-4', name: 'Pudín de Pan',  description: 'Pudín de pan brioche con pasas, canela y salsa de ron caribeño. Servido tibio con helado de vainilla.',                          price: 8.50, image_url: null, available: true, featured: false, sort_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-26', restaurant_id: RESTAURANT_ID, category_id: 'cat-4', name: 'Tres Leches',   description: 'Bizcocho empapado en tres leches (evaporada, condensada y crema). Cubierto con merengue tostado y fresas frescas.',              price: 8.99, image_url: null, available: true, featured: false, sort_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 'item-27', restaurant_id: RESTAURANT_ID, category_id: 'cat-4', name: 'Majarete',      description: 'Postre criollo de maíz tierno, leche de coco, canela y azúcar. Espeso y aromático. Rareza gastronómica boricua.',                price: 6.50, image_url: null, available: true, featured: false, sort_order: 6, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ],
}

function init() {
  if (localStorage.getItem('am_version') !== DB_VERSION) {
    const existingOrders  = getCollection('orders')
    const existingCounter = localStorage.getItem('am_order_counter') || '0'
    const existingSurveys = getCollection('surveys')
    setCollection('users',      SEED.users)
    setCollection('categories', SEED.categories)
    setCollection('menu_items', SEED.menu_items)
    setCollection('orders',     existingOrders)
    setCollection('surveys',    existingSurveys)
    localStorage.setItem('am_order_counter', existingCounter)
    localStorage.setItem('am_initialized', 'true')
    localStorage.setItem('am_version', DB_VERSION)
  }

  // Siempre garantiza las credenciales correctas (corre en cada inicio)
  const users = getCollection('users')
  const admin = users.find((u) => u.id === 'user-admin-001')
  if (admin && (admin.email !== 'admin' || admin.password !== 'admin')) {
    admin.email    = 'admin'
    admin.password = 'admin'
    setCollection('users', users)
  }
}

export const authDB = {
  login(email, password) {
    const user = getCollection('users').find((u) => u.email === email && u.password === password)
    if (!user) throw new Error('Credenciales incorrectas')
    const { password: _, ...safe } = user
    const payload = { id: user.id, email: user.email, role: user.role, exp: Date.now() + 8 * 3600 * 1000 }
    return { token: btoa(JSON.stringify(payload)), user: safe }
  },
  me(token) {
    try {
      const payload = JSON.parse(atob(token))
      if (payload.exp < Date.now()) throw new Error('Sesión expirada')
      const user = getCollection('users').find((u) => u.id === payload.id)
      if (!user) throw new Error('Usuario no encontrado')
      const { password: _, ...safe } = user
      return safe
    } catch { throw new Error('Token inválido') }
  },
}

export const categoriesDB = {
  getAll() { return getCollection('categories').filter((c) => c.active).sort((a, b) => a.sort_order - b.sort_order) },
  getById(id) { const c = getCollection('categories').find((c) => c.id === id); if (!c) throw new Error('Categoría no encontrada'); return c },
  create(data) {
    const categories = getCollection('categories')
    const newCat = { id: generateId(), restaurant_id: RESTAURANT_ID, active: true, sort_order: categories.length + 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...data }
    categories.push(newCat); setCollection('categories', categories); return newCat
  },
  update(id, data) {
    const categories = getCollection('categories'); const idx = categories.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error('Categoría no encontrada')
    categories[idx] = { ...categories[idx], ...data, updated_at: new Date().toISOString() }
    setCollection('categories', categories); return categories[idx]
  },
  delete(id) {
    const categories = getCollection('categories'); const idx = categories.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error('Categoría no encontrada')
    categories[idx].active = false; categories[idx].updated_at = new Date().toISOString()
    setCollection('categories', categories); return { message: 'Categoría eliminada' }
  },
}

export const menuItemsDB = {
  getAll(filters = {}) {
    const categories = getCollection('categories'); let items = getCollection('menu_items')
    if (filters.category_id) items = items.filter((i) => i.category_id === filters.category_id)
    if (filters.available !== undefined) { const val = filters.available === true || filters.available === 'true'; items = items.filter((i) => i.available === val) }
    return items.map((item) => { const cat = categories.find((c) => c.id === item.category_id); return { ...item, category_name: cat?.name || null, category_icon: cat?.icon || null } }).sort((a, b) => a.sort_order - b.sort_order)
  },
  getById(id) { const item = getCollection('menu_items').find((i) => i.id === id); if (!item) throw new Error('Plato no encontrado'); return item },
  create(data) {
    const items = getCollection('menu_items')
    const newItem = { id: generateId(), restaurant_id: RESTAURANT_ID, available: true, featured: false, image_url: null, sort_order: items.length + 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...data, price: parseFloat(data.price) }
    items.push(newItem); setCollection('menu_items', items); return newItem
  },
  update(id, data) {
    const items = getCollection('menu_items'); const idx = items.findIndex((i) => i.id === id)
    if (idx === -1) throw new Error('Plato no encontrado')
    const updated = { ...items[idx], ...data, updated_at: new Date().toISOString() }
    if (data.price !== undefined) updated.price = parseFloat(data.price)
    if (data.available !== undefined) updated.available = data.available === true || data.available === 'true'
    if (data.featured !== undefined) updated.featured = data.featured === true || data.featured === 'true'
    items[idx] = updated; setCollection('menu_items', items); return items[idx]
  },
  delete(id) {
    const items = getCollection('menu_items'); const filtered = items.filter((i) => i.id !== id)
    if (filtered.length === items.length) throw new Error('Plato no encontrado')
    setCollection('menu_items', filtered); return { message: 'Plato eliminado' }
  },
}

export const ordersDB = {
  getAll(filters = {}) {
    let orders = getCollection('orders')
    if (filters.status) orders = orders.filter((o) => o.status === filters.status)
    if (filters.date) { const d = new Date(filters.date).toDateString(); orders = orders.filter((o) => new Date(o.created_at).toDateString() === d) }
    return orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, filters.limit ? parseInt(filters.limit) : 100)
  },
  getById(id) { const o = getCollection('orders').find((o) => o.id === id); if (!o) throw new Error('Orden no encontrada'); return o },
  create(data) {
    const orders = getCollection('orders')
    const counter = parseInt(localStorage.getItem('am_order_counter') || '0') + 1
    localStorage.setItem('am_order_counter', String(counter))
    const total = (data.items || []).reduce((sum, i) => sum + parseFloat(i.price) * parseInt(i.quantity), 0)
    const newOrder = {
      id: generateId(), restaurant_id: RESTAURANT_ID, order_number: counter,
      table_number: data.table_number || null, customer_name: data.customer_name || '',
      status: 'pending', payment_method: data.payment_method || 'cash', payment_status: 'paid',
      notes: data.notes || '', total_amount: parseFloat(total.toFixed(2)),
      items: (data.items || []).map((i) => ({ id: generateId(), menu_item_id: i.menu_item_id, name: i.name, price: parseFloat(i.price), quantity: parseInt(i.quantity), notes: i.notes || '' })),
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    }
    orders.push(newOrder); setCollection('orders', orders); emitEvent('am:new_order', newOrder); return newOrder
  },
  updateStatus(id, status) {
    const orders = getCollection('orders'); const idx = orders.findIndex((o) => o.id === id)
    if (idx === -1) throw new Error('Orden no encontrada')
    orders[idx] = { ...orders[idx], status, updated_at: new Date().toISOString() }
    setCollection('orders', orders); emitEvent('am:order_updated', orders[idx]); return orders[idx]
  },
  getDashboard() {
    const orders = getCollection('orders'); const today = new Date().toDateString()
    const todayOrders = orders.filter((o) => new Date(o.created_at).toDateString() === today)
    const statusCounts = { pending: 0, preparing: 0, ready: 0, delivered: 0, cancelled: 0 }
    todayOrders.forEach((o) => { if (statusCounts[o.status] !== undefined) statusCounts[o.status]++ })
    const revenue = todayOrders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + parseFloat(o.total_amount), 0)
    const itemMap = {}
    todayOrders.forEach((o) => o.items.forEach((i) => { if (!itemMap[i.name]) itemMap[i.name] = { name: i.name, total_sold: 0, revenue: 0 }; itemMap[i.name].total_sold += i.quantity; itemMap[i.name].revenue += i.price * i.quantity }))
    return { today: { orders: todayOrders.length, revenue }, statusCounts: Object.entries(statusCounts).map(([status, count]) => ({ status, count })), topItems: Object.values(itemMap).sort((a, b) => b.total_sold - a.total_sold).slice(0, 5), recentOrders: orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 8) }
  },
  getLeastSold(yearMonth = null) {
    const orders = getCollection('orders'); const items = getCollection('menu_items'); const categories = getCollection('categories')
    const now = new Date()
    const [targetYear, targetMonth] = yearMonth ? yearMonth.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1]
    const monthOrders = orders.filter((o) => { const d = new Date(o.created_at); return d.getFullYear() === targetYear && d.getMonth() + 1 === targetMonth && o.status !== 'cancelled' })
    const salesMap = {}
    monthOrders.forEach((o) => o.items.forEach((i) => { if (!salesMap[i.menu_item_id]) salesMap[i.menu_item_id] = { total_sold: 0, revenue: 0 }; salesMap[i.menu_item_id].total_sold += i.quantity; salesMap[i.menu_item_id].revenue += i.price * i.quantity }))
    return items.map((item) => { const cat = categories.find((c) => c.id === item.category_id); const sales = salesMap[item.id] || { total_sold: 0, revenue: 0 }; return { ...item, category_name: cat?.name || 'Sin categoría', category_icon: cat?.icon || 'mdi:food', total_sold: sales.total_sold, revenue: parseFloat(sales.revenue.toFixed(2)) } }).sort((a, b) => a.total_sold - b.total_sold)
  },
}

export const surveysDB = {
  create(data) {
    const surveys = getCollection('surveys')
    const newSurvey = { id: generateId(), order_number: data.order_number, ratings: data.ratings, created_at: new Date().toISOString() }
    surveys.push(newSurvey); setCollection('surveys', surveys); return newSurvey
  },
  getAll() { return getCollection('surveys').sort((a, b) => new Date(b.created_at) - new Date(a.created_at)) },
  getStats() {
    const surveys = getCollection('surveys'); if (!surveys.length) return null
    const keys = Object.keys(surveys[0].ratings)
    const totals = Object.fromEntries(keys.map((k) => [k, 0]))
    surveys.forEach((s) => keys.forEach((k) => { totals[k] += s.ratings[k] || 0 }))
    return { averages: Object.fromEntries(keys.map((k) => [k, parseFloat((totals[k] / surveys.length).toFixed(1))])), count: surveys.length }
  },
}

init()
