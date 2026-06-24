import { io, Socket } from 'socket.io-client'
import { config } from '../config'

let socket: Socket | null = null

export const getSocket = (token?: string): Socket => {
  if (!socket && token) {
    socket = io(config.socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    })
  }
  return socket!
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export const connectSocket = (token: string): Socket => {
  disconnectSocket()
  socket = io(config.socketUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
  })
  return socket
}
