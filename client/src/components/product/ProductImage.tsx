import { useState } from 'react'

interface ProductImageProps {
  src?: string
  alt: string
  className: string
}

export default function ProductImage({
  src,
  alt,
  className,
}: ProductImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null)
  const failed = src !== undefined && failedSource === src

  if (!src || failed) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-[var(--cream)] px-3 text-center text-sm text-[var(--warm)]`}
        role="img"
        aria-label={`${alt}: photo unavailable`}
      >
        Photo unavailable
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSource(src)}
    />
  )
}
