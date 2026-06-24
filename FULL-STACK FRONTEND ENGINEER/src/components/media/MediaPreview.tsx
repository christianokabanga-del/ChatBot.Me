import { useState } from 'react'
import { X, Download, ZoomIn, FileText } from 'lucide-react'
import { formatFileSize } from '../../utils/formatDate'

interface MediaPreviewProps {
  url: string
  type: 'image' | 'video' | 'file'
  filename?: string
  filesize?: number
}

export function MediaPreview({ url, type, filename, filesize }: MediaPreviewProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (type === 'image') {
    return (
      <>
        <button
          onClick={() => setLightboxOpen(true)}
          className="group relative overflow-hidden rounded-lg"
        >
          <img
            src={url}
            alt="Image attachment"
            className="max-h-64 w-full cursor-pointer object-cover transition-transform group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
            <ZoomIn className="h-6 w-6 text-white opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
        </button>

        {lightboxOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute right-4 top-4 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={url}
              alt="Full size"
              className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </>
    )
  }

  if (type === 'video') {
    return (
      <video
        controls
        preload="metadata"
        className="max-h-64 w-full rounded-lg"
      >
        <source src={url} />
        Your browser does not support the video tag.
      </video>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-lg border border-(--color-border) bg-(--color-bg-secondary) p-3 transition-colors hover:bg-(--color-bg-tertiary)"
    >
      <FileText className="h-8 w-8 text-(--color-primary)" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {filename || 'File attachment'}
        </p>
        {filesize && (
          <p className="text-xs text-(--color-text-muted)">
            {formatFileSize(filesize)}
          </p>
        )}
      </div>
      <Download className="h-5 w-5 shrink-0 text-(--color-text-secondary)" />
    </a>
  )
}
