// frontend/src/services/api.js
// Interfaz idéntica a la versión con Axios — ahora usa localStorage via localDB

import { authDB, categoriesDB, menuItemsDB, ordersDB } from './localDB'

// Wrapper que simula la respuesta de Axios: { data: ... }
const ok = (data) => ({ data })

// ── Auth ────────────────────────────────────────────────
export const authAPI = {
  login: async (email, password) => ok(authDB.login(email, password)),
  me: async () => {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('No autenticado')
    return ok(authDB.me(token))
  },
}

// ── Categories ──────────────────────────────────────────
export const categoriesAPI = {
  getAll: async () => ok(categoriesDB.getAll()),
  getById: async (id) => ok(categoriesDB.getById(id)),
  create: async (data) => ok(categoriesDB.create(data)),
  update: async (id, data) => ok(categoriesDB.update(id, data)),
  delete: async (id) => ok(categoriesDB.delete(id)),
}

// ── Menu Items ──────────────────────────────────────────
export const menuAPI = {
  getAll: async (params) => ok(menuItemsDB.getAll(params || {})),
  getById: async (id) => ok(menuItemsDB.getById(id)),
  create: async (data) => ok(menuItemsDB.create(data)),
  update: async (id, data) => ok(menuItemsDB.update(id, data)),
  delete: async (id) => ok(menuItemsDB.delete(id)),
}

// ── Orders ──────────────────────────────────────────────
export const ordersAPI = {
  create: async (data) => ok(ordersDB.create(data)),
  getAll: async (params) => ok(ordersDB.getAll(params || {})),
  getById: async (id) => ok(ordersDB.getById(id)),
  updateStatus: async (id, status) => ok(ordersDB.updateStatus(id, status)),
  getDashboard: async () => ok(ordersDB.getDashboard()),
}

export default {}
