import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload } from 'lucide-react'
import { cn } from '../../utils/cn'
import { formatFileSize } from '../../utils/formatDate'
import { config } from '../../config'

interface FileUploadProps {
  onUpload: (file: File) => void
  accept?: Record<string, string[]>
  maxSize?: number
  className?: string
}

export function FileUpload({
  onUpload,
  accept,
  maxSize = config.upload.maxFileSize,
  className,
}: FileUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onUpload(acceptedFiles[0])
      }
    },
    [onUpload]
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: accept || {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'video/*': ['.mp4', '.mov', '.webm'],
      'audio/*': ['.mp3', '.wav', '.ogg'],
      'application/*': ['.pdf', '.doc', '.docx', '.txt', '.zip'],
    },
    maxSize,
    multiple: false,
  })

  return (
    <div
      {...getRootProps()}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors',
        isDragActive && !isDragReject && 'border-(--color-primary) bg-(--color-primary-light)',
        isDragReject && 'border-(--color-danger) bg-red-50',
        !isDragActive && 'border-(--color-border) hover:border-(--color-primary) hover:bg-(--color-bg-secondary)',
        className
      )}
    >
      <input {...getInputProps()} />
      <Upload className="mb-4 h-10 w-10 text-(--color-text-muted)" />
      <p className="text-sm font-medium">
        {isDragActive
          ? isDragReject
            ? 'File type not supported'
            : 'Drop file here'
          : 'Drag & drop file here'}
      </p>
      <p className="mt-1 text-xs text-(--color-text-muted)">
        or click to browse (max {formatFileSize(maxSize)})
      </p>
    </div>
  )
}
