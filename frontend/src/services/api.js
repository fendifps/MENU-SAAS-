// frontend/src/services/api.js
import { authDB, categoriesDB, menuItemsDB, ordersDB, surveysDB } from './localDB'

const ok = (data) => ({ data })

export const authAPI = {
  login: async (email, password) => ok(authDB.login(email, password)),
  me: async () => {
    const token = localStorage.getItem('token')
    if (!token) throw new Error('No autenticado')
    return ok(authDB.me(token))
  },
}

export const categoriesAPI = {
  getAll:   async ()       => ok(categoriesDB.getAll()),
  getById:  async (id)     => ok(categoriesDB.getById(id)),
  create:   async (data)   => ok(categoriesDB.create(data)),
  update:   async (id, d)  => ok(categoriesDB.update(id, d)),
  delete:   async (id)     => ok(categoriesDB.delete(id)),
}

export const menuAPI = {
  getAll:   async (params) => ok(menuItemsDB.getAll(params || {})),
  getById:  async (id)     => ok(menuItemsDB.getById(id)),
  create:   async (data)   => ok(menuItemsDB.create(data)),
  update:   async (id, d)  => ok(menuItemsDB.update(id, d)),
  delete:   async (id)     => ok(menuItemsDB.delete(id)),
}

export const ordersAPI = {
  create:       async (data)         => ok(ordersDB.create(data)),
  getAll:       async (params)       => ok(ordersDB.getAll(params || {})),
  getById:      async (id)           => ok(ordersDB.getById(id)),
  updateStatus: async (id, status)   => ok(ordersDB.updateStatus(id, status)),
  getDashboard: async ()             => ok(ordersDB.getDashboard()),
  getLeastSold: async (yearMonth)    => ok(ordersDB.getLeastSold(yearMonth)),
}

export const surveysAPI = {
  create:   async (data) => ok(surveysDB.create(data)),
  getAll:   async ()     => ok(surveysDB.getAll()),
  getStats: async ()     => ok(surveysDB.getStats()),
}

export default {}
