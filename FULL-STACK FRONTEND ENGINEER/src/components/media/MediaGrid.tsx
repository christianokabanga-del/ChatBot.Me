interface MediaGridProps {
  urls: string[]
  onMediaClick?: (index: number) => void
}

export function MediaGrid({ urls, onMediaClick }: MediaGridProps) {
  if (urls.length === 0) return null

  const gridClass =
    urls.length === 1
      ? 'grid-cols-1'
      : urls.length === 2
        ? 'grid-cols-2'
        : urls.length === 3
          ? 'grid-cols-2'
          : 'grid-cols-2'

  return (
    <div className={`grid ${gridClass} gap-1 rounded-lg overflow-hidden`}>
      {urls.slice(0, 4).map((url, index) => (
        <button
          key={index}
          onClick={() => onMediaClick?.(index)}
          className="group relative aspect-square overflow-hidden bg-(--color-bg-tertiary)"
        >
          <img
            src={url}
            alt={`Media ${index + 1}`}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
          {index === 3 && urls.length > 4 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="text-lg font-bold text-white">
                +{urls.length - 4}
              </span>
            </div>
          )}
        </button>
      ))}
    </div>
  )
}
