export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  socketUrl: import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000',
  appName: 'ChatBot',
  pagination: {
    defaultLimit: 20,
    messagesLimit: 50,
  },
  upload: {
    maxFileSize: 25 * 1024 * 1024,
    maxAvatarSize: 2 * 1024 * 1024,
    maxVideoSize: 100 * 1024 * 1024,
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    allowedVideoTypes: ['video/mp4', 'video/quicktime', 'video/webm'],
    allowedAudioTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
    allowedDocumentTypes: ['application/pdf', 'application/msword', 'text/plain', 'application/zip'],
  },
} as const
