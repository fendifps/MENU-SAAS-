// frontend/src/services/socket.js
// Reemplaza Socket.io con eventos DOM personalizados.
// Las órdenes se crean/actualizan en localDB que emite CustomEvents,
// y este módulo los expone con la misma API que socket.io-client.

let currentSocket = null

function createSocketMock() {
  const domListeners = []

  const socket = {
    connected: true,

    on(event, cb) {
      if (event === 'connect') {
        // Simulamos conexión inmediata
        setTimeout(() => cb(), 0)
      } else if (event === 'disconnect') {
        // No disconnect en modo local
      } else if (event === 'new_order') {
        const handler = (e) => cb(e.detail)
        window.addEventListener('am:new_order', handler)
        domListeners.push({ domEvent: 'am:new_order', handler })
      } else if (event === 'order_updated') {
        const handler = (e) => cb(e.detail)
        window.addEventListener('am:order_updated', handler)
        domListeners.push({ domEvent: 'am:order_updated', handler })
      }
      return this
    },

    emit() {
      return this
    },

    disconnect() {
      domListeners.forEach(({ domEvent, handler }) => {
        window.removeEventListener(domEvent, handler)
      })
      domListeners.length = 0
      this.connected = false
    },
  }

  return socket
}

export const getSocket = () => currentSocket

export const connectSocket = (_restaurantId) => {
  if (currentSocket) {
    currentSocket.disconnect()
  }
  currentSocket = createSocketMock()
  return currentSocket
}

export const disconnectSocket = () => {
  if (currentSocket) {
    currentSocket.disconnect()
    currentSocket = null
  }
}
