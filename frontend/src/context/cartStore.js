// frontend/src/context/cartStore.js
import { create } from 'zustand'

const useCartStore = create((set, get) => ({
  items: [],
  tableNumber: '',
  customerName: '',
  isOpen: false,

  setTableNumber: (n) => set({ tableNumber: n }),
  setCustomerName: (n) => set({ customerName: n }),
  toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),

  addItem: (menuItem) => {
    const items = get().items
    const existing = items.find((i) => i.menu_item_id === menuItem.id)
    if (existing) {
      set({
        items: items.map((i) =>
          i.menu_item_id === menuItem.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ),
      })
    } else {
      set({
        items: [
          ...items,
          {
            menu_item_id: menuItem.id,
            name: menuItem.name,
            price: parseFloat(menuItem.price),
            quantity: 1,
            notes: '',
          },
        ],
      })
    }
  },

  removeItem: (menuItemId) =>
    set((s) => ({ items: s.items.filter((i) => i.menu_item_id !== menuItemId) })),

  updateQuantity: (menuItemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuItemId)
      return
    }
    set((s) => ({
      items: s.items.map((i) =>
        i.menu_item_id === menuItemId ? { ...i, quantity } : i
      ),
    }))
  },

  updateNotes: (menuItemId, notes) =>
    set((s) => ({
      items: s.items.map((i) =>
        i.menu_item_id === menuItemId ? { ...i, notes } : i
      ),
    })),

  clearCart: () => set({ items: [], isOpen: false }),

  get total() {
    return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  },

  get count() {
    return get().items.reduce((sum, i) => sum + i.quantity, 0)
  },
}))

export default useCartStore
