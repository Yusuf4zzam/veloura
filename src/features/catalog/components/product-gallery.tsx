import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import { ProductImage } from '@/shared/ui/product-image'
import type { ProductImage as ProductImageData } from '../types'

interface ProductGalleryProps {
  images: ProductImageData[]
  badge?: string | undefined
}

const SWIPE_DISTANCE = 45

/**
 * Main image + thumbnails. Images are stacked and cross-faded, so switching is instant (they are
 * already loaded). Touch users swipe the main image; everyone can use thumbnails or the arrow buttons.
 */
export function ProductGallery({ images, badge }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const swipeStart = useRef<number | null>(null)
  const count = images.length

  const go = (index: number) => setActive((index + count) % count)

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return
    swipeStart.current = event.clientX
  }
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return
    const distance = event.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(distance) >= SWIPE_DISTANCE) go(active + (distance < 0 ? 1 : -1))
  }

  const arrow = 'absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center bg-paper/90 text-ink backdrop-blur transition-opacity hover:bg-white focus-visible:opacity-100 lg:opacity-0 lg:group-hover/gallery:opacity-100'

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-4">
      <ul className="flex gap-2 lg:w-20 lg:shrink-0 lg:flex-col" aria-label="Product images">
        {images.map((image, index) => (
          <li key={image.key} className="w-16 lg:w-full">
            <button
              type="button"
              onClick={() => go(index)}
              aria-label={`Show image ${index + 1} of ${count}`}
              aria-current={index === active}
              className={cn('block w-full border-b-2 transition-opacity', index === active ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100')}
            >
              <ProductImage imageKey={image.key} alt="" sizes="80px" />
            </button>
          </li>
        ))}
      </ul>

      <div
        className="group/gallery relative min-w-0 flex-1 touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden md:max-h-[68dvh] lg:max-h-none" role="group" aria-roledescription="carousel" aria-label="Product gallery">
          {images.map((image, index) => (
            <div
              key={image.key}
              aria-hidden={index !== active}
              className={cn('absolute inset-0 transition-opacity duration-500 ease-[var(--ease-luxe)]', index === active ? 'opacity-100' : 'pointer-events-none opacity-0')}
            >
              <ProductImage
                imageKey={image.key}
                alt={index === active ? image.alt : ''}
                sizes="(min-width: 1024px) 46vw, 100vw"
                priority={index === 0}
                className="!aspect-auto size-full"
              />
            </div>
          ))}
        </div>
        {badge ? <Badge tone="dark" className="pointer-events-none absolute left-4 top-4">{badge}</Badge> : null}
        {count > 1 ? (
          <>
            <button type="button" aria-label="Previous image" onClick={() => go(active - 1)} className={cn(arrow, 'left-3')}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" aria-label="Next image" onClick={() => go(active + 1)} className={cn(arrow, 'right-3')}>
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        ) : null}
      </div>
    </div>
  )
}
