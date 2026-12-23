import { Tag, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/shared/ui/button'
import { TextField } from '@/shared/ui/form'
import { usePromoWarning } from '../hooks'
import { useCartStore } from '../store'

export function PromoForm() {
  const promoCode = useCartStore((state) => state.promoCode)
  const applyPromo = useCartStore((state) => state.applyPromo)
  const removePromo = useCartStore((state) => state.removePromo)
  const warning = usePromoWarning()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const result = applyPromo(code)
    if (result.ok) {
      setError(undefined)
      setCode('')
      toast.success(`${result.promo.code} applied`, { description: result.promo.description })
    } else {
      setError(result.reason)
    }
  }

  if (promoCode) {
    return (
      <div>
        <div className="flex items-center justify-between border border-line bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-[0.875rem]">
            <Tag className="size-4 text-moss" aria-hidden />
            <span><span className="font-medium">{promoCode}</span> applied</span>
          </p>
          <button
            type="button"
            onClick={() => removePromo()}
            aria-label={`Remove promo code ${promoCode}`}
            className="-mr-2 flex size-10 items-center justify-center text-stone hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        {warning ? <p role="status" className="mt-2 text-[0.8125rem] text-brick">{warning}</p> : null}
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Promo code">
      <div className="flex items-end gap-2">
        <TextField
          wrapperClassName="flex-1"
          label="Promo code"
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            if (error) setError(undefined)
          }}
          error={error}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="e.g. WELCOME10"
        />
        <Button type="submit" variant="outline" className="mb-px h-12">Apply</Button>
      </div>
      {!error ? <p className="mt-2 text-[0.75rem] text-stone">Demo codes: WELCOME10, VELOURA15 (over $150), LOYAL20 (over $100), FREESHIP.</p> : null}
    </form>
  )
}
