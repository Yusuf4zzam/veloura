import { Check, RotateCcw, Truck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { MAX_PER_LINE } from '@/features/cart/domain'
import { toCartItem } from '@/features/cart/from-product'
import { useCartStore } from '@/features/cart/store'
import { WishlistButton } from '@/features/wishlist/components'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { QuantityStepper } from '@/shared/ui/quantity-stepper'
import { isInStock, requiresSize, stockFor } from '../domain'
import type { Product } from '../types'
import { SizeGuideModal } from './size-guide'

const LOW_STOCK = 3

export function PurchasePanel({ product }: { product: Product }) {
  const add = useCartStore((state) => state.add)
  const openDrawer = useCartStore((state) => state.openDrawer)
  const needsSize = requiresSize(product)
  const soldOut = !isInStock(product)

  const [color, setColor] = useState(product.colors[0]?.name ?? '')
  const [size, setSize] = useState<string | null>(needsSize ? null : (product.sizes[0] ?? null))
  const [quantity, setQuantity] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [added, setAdded] = useState(false)
  const sizeGroupRef = useRef<HTMLFieldSetElement>(null)

  useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2200)
    return () => window.clearTimeout(timer)
  }, [added])

  const selectedStock = size ? stockFor(product, size) : null
  const maxQuantity = Math.min(MAX_PER_LINE, selectedStock ?? MAX_PER_LINE)

  const onAdd = () => {
    if (soldOut) return
    if (!size) {
      setSizeError(true)
      sizeGroupRef.current?.querySelector<HTMLInputElement>('input:not(:disabled)')?.focus()
      return
    }
    if (stockFor(product, size) < 1) return
    add(toCartItem(product, size, color), quantity)
    setAdded(true)
    toast.success('Added to your bag', {
      description: [product.name, needsSize ? `Size ${size}` : null, color].filter(Boolean).join(' · '),
      action: { label: 'View bag', onClick: openDrawer },
    })
  }

  const stockMessage = soldOut
    ? 'Sold out'
    : selectedStock === null
      ? 'In stock'
      : selectedStock <= LOW_STOCK
        ? `Only ${selectedStock} left in this size`
        : 'In stock'

  return (
    <div>
      <div className="mt-8">
        <p className="mb-3 text-[0.8125rem]">
          <span className="font-medium">Colour:</span> <span className="text-stone">{color}</span>
        </p>
        <fieldset>
          <legend className="sr-only">Colour</legend>
          <div className="flex flex-wrap gap-2.5">
            {product.colors.map((option) => (
              <label key={option.name} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="color"
                  value={option.name}
                  checked={color === option.name}
                  onChange={() => setColor(option.name)}
                  className="peer sr-only"
                />
                <span className="sr-only">{option.name}</span>
                <span
                  aria-hidden
                  className="block size-11 rounded-full border border-transparent p-[5px] transition-colors motion-fast peer-checked:border-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
                >
                  <span className="block size-full rounded-full border border-ink/15" style={{ backgroundColor: option.hex }} />
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {product.colors.length > 1 ? <p className="mt-2 text-[0.75rem] text-stone">Photographed in {product.colors[0]?.name}.</p> : null}
      </div>

      {needsSize ? (
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[0.8125rem]"><span className="font-medium">Size:</span> <span className="text-stone">{size ?? 'Select a size'}</span></p>
            {product.sizeGuide !== 'none' ? <SizeGuideModal kind={product.sizeGuide} /> : null}
          </div>
          <fieldset ref={sizeGroupRef} aria-describedby={sizeError ? 'size-error' : undefined}>
            <legend className="sr-only">Size</legend>
            <div className="grid grid-cols-5 gap-2">
              {product.sizes.map((option) => {
                const units = stockFor(product, option)
                const unavailable = units < 1
                return (
                  <label key={option} className={cn('relative', unavailable ? 'cursor-not-allowed' : 'cursor-pointer')}>
                    <input
                      type="radio"
                      name="size"
                      value={option}
                      disabled={unavailable}
                      checked={size === option}
                      onChange={() => {
                        setSize(option)
                        setSizeError(false)
                        setQuantity((q) => Math.min(q, Math.min(MAX_PER_LINE, units)))
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        'flex h-12 items-center justify-center border text-[0.875rem] transition-colors motion-fast peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                        unavailable
                          ? 'border-line bg-sand-soft/50 text-stone-soft line-through'
                          : 'border-line bg-white hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper',
                        sizeError && !unavailable && 'border-brick',
                      )}
                    >
                      {option}
                      {unavailable ? <span className="sr-only"> (sold out)</span> : null}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
          {sizeError ? <p id="size-error" role="alert" className="mt-2 text-[0.8125rem] text-brick">Please select a size.</p> : null}
        </div>
      ) : null}

      <p className={cn('mt-6 flex items-center gap-2 text-[0.8125rem]', soldOut ? 'text-brick' : selectedStock !== null && selectedStock <= LOW_STOCK ? 'text-brick' : 'text-moss')} role="status">
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        {stockMessage}
      </p>

      <div className="mt-6 flex items-center gap-3">
        <QuantityStepper label={product.name} value={quantity} max={maxQuantity} onChange={setQuantity} />
        <Button
          size="lg"
          block
          onClick={onAdd}
          disabled={soldOut}
          className={cn('flex-1', added && 'bg-moss hover:bg-moss')}
          aria-live="polite"
        >
          {soldOut ? 'Sold out' : added ? (<><Check className="size-4" aria-hidden /> Added to bag</>) : 'Add to bag'}
        </Button>
      </div>
      <WishlistButton product={product} variant="full" className="mt-3 w-full" />

      <ul className="mt-8 space-y-3 border-t border-line pt-6 text-[0.8125rem] text-ink-soft">
        <li className="flex items-center gap-3"><Truck className="size-4 shrink-0" strokeWidth={1.4} aria-hidden /> Complimentary standard shipping on orders over $200</li>
        <li className="flex items-center gap-3"><RotateCcw className="size-4 shrink-0" strokeWidth={1.4} aria-hidden /> Free returns within 30 days</li>
      </ul>
    </div>
  )
}
