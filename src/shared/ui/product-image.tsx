import { useState, type CSSProperties } from 'react'
import { cn } from '@/shared/lib/cn'
import { responsiveImage, type ImageKind } from '@/shared/lib/imagery'

interface ProductImageProps {
  kind?: ImageKind
  imageKey: string
  alt: string
  /** The `sizes` attribute describing the rendered width at each breakpoint. */
  sizes: string
  /** Above-the-fold images load eagerly with high priority; everything else is lazy. */
  priority?: boolean
  className?: string
  imgClassName?: string
  style?: CSSProperties
}

/**
 * Responsive 4:5 image. The box reserves its aspect ratio and shows the photo's dominant tone
 * until the bitmap arrives, so there is no layout shift while loading.
 */
export function ProductImage({ kind = 'products', imageKey, alt, sizes, priority = false, className, imgClassName, style }: ProductImageProps) {
  const image = responsiveImage(kind, imageKey)
  const [loaded, setLoaded] = useState(false)
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ aspectRatio: '4 / 5', backgroundColor: image.tone, ...style }}>
      <img
        ref={(node) => {
          if (node?.complete && node.naturalWidth > 0) setLoaded(true)
        }}
        src={image.src}
        srcSet={image.srcSet}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        {...(priority ? { fetchPriority: 'high' as const } : {})}
        onLoad={() => setLoaded(true)}
        className={cn('absolute inset-0 h-full w-full object-cover transition-opacity motion-image', loaded ? 'opacity-100' : 'opacity-0', imgClassName)}
      />
    </div>
  )
}
