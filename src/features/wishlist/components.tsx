import { Heart } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router'
import type { Product } from '@/features/catalog/types'
import { cn } from '@/shared/lib/cn'
import { useWishlistStore } from './store'

interface WishlistButtonProps {
  product: Pick<Product, 'id' | 'slug' | 'name'>
  className?: string
  /** `full` shows a text label (product page); `icon` is the compact card control. */
  variant?: 'icon' | 'full'
}

export function WishlistButton({ product, className, variant = 'icon' }: WishlistButtonProps) {
  const saved = useWishlistStore((state) => state.items.some((item) => item.productId === product.id))
  const toggle = useWishlistStore((state) => state.toggle)
  const navigate = useNavigate()

  const onClick = () => {
    const added = toggle({ productId: product.id, slug: product.slug })
    if (added) {
      toast.success('Saved to your wishlist', {
        description: product.name,
        action: { label: 'View', onClick: () => navigate('/wishlist') },
      })
    } else {
      toast(`${product.name} removed from your wishlist`)
    }
  }

  const label = saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn('inline-flex h-12 items-center justify-center gap-2.5 border border-ink px-6 text-[0.75rem] font-medium uppercase tracking-[0.14em] transition-colors motion-fast hover:bg-ink hover:text-paper', className)}
      >
        <Heart className={cn('size-4', saved && 'fill-current')} aria-hidden />
        {saved ? 'Saved to wishlist' : 'Add to wishlist'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      className={cn('flex size-11 items-center justify-center bg-paper/90 text-ink backdrop-blur transition-colors motion-fast hover:bg-white', className)}
    >
      <Heart className={cn('size-[1.125rem] transition-transform motion-base', saved && 'scale-110 fill-brick text-brick')} strokeWidth={1.5} aria-hidden />
    </button>
  )
}
