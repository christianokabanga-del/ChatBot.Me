import { useMutation } from '@tanstack/react-query'
import { mediaService } from '../services/media'
import { config } from '../config'

export function useUploadMessageMedia() {
  return useMutation({
    mutationFn: (file: File) => {
      if (file.size > config.upload.maxFileSize) {
        throw new Error('File size exceeds 25MB limit')
      }
      return mediaService.upload(file)
    },
  })
}

export function useUploadAvatar() {
  return useMutation({
    mutationFn: (file: File) => {
      if (file.size > config.upload.maxAvatarSize) {
        throw new Error('Avatar must be less than 2MB')
      }
      return mediaService.uploadAvatar(file)
    },
  })
}

export function useUploadGroupAvatar() {
  return useMutation({
    mutationFn: ({ groupId, file }: { groupId: string; file: File }) =>
      mediaService.uploadGroupAvatar(groupId, file),
  })
}

export function useDeleteMedia() {
  return useMutation({
    mutationFn: (publicId: string) => mediaService.delete(publicId),
  })
}
