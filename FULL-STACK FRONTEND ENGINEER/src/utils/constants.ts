export const THEME_STORAGE_KEY = 'chatbot-theme'
export const USER_STORAGE_KEY = 'user'
export const TOKEN_STORAGE_KEY = 'accessToken'

export const SOCKET_EVENTS = {
  MESSAGE_NEW: 'message:new',
  MESSAGE_EDITED: 'message:edited',
  MESSAGE_DELETED: 'message:deleted',
  MESSAGE_READ: 'message:read',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  PRESENCE_GET: 'presence:get',
  PRESENCE_STATUS: 'presence:status',
  ROOM_JOIN: 'room:join',
} as const
