export interface UploadResponse {
  url: string
  publicId: string
  format: string
  bytes: number
  width?: number
  height?: number
  duration?: number | null
}

export interface MediaFile {
  file: File
  preview: string
  type: 'image' | 'video' | 'audio' | 'file'
  name: string
  size: number
}

export type UploadType = 'message' | 'avatar' | 'group-avatar'
