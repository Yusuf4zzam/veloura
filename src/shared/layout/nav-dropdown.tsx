import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { cn } from '@/shared/lib/cn'
import { ProductImage } from '@/shared/ui/product-image'
import type { NavGroup } from './nav-data'

/** Desktop mega-menu: opens on hover or click, closes on Escape, outside click, focus leaving and navigation. */
export function NavDropdown({ group }: { group: NavGroup }) {
  // The menu is "open" only for the navigation entry it was opened on, so any route change closes it.
  const location = useLocation()
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === location.key
  const setOpen = (value: boolean | ((previous: boolean) => boolean)) => {
    const next = typeof value === 'function' ? value(open) : value
    setOpenedOn(next ? location.key : null)
  }
  const rootRef = useRef<HTMLLIElement>(null)
  const panelId = useId()
  const closeTimer = useRef<number | undefined>(undefined)
  // Pointer intent: a short grace period before closing stops the menu flickering when the cursor clips the edge of the panel.
  const openNow = () => {
    window.clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const closeSoon = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpenedOn(null), 120)
  }
  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedOn(null)
        rootRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpenedOn(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <li
      ref={rootRef}
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => { window.clearTimeout(closeTimer.current); setOpen((value) => !value) }}
        className="group flex h-[4.5rem] items-center gap-1.5 whitespace-nowrap text-[0.75rem] font-medium uppercase tracking-[0.14em]"
      >
        <span className="link-underline">{group.label}</span>
        <ChevronDown className={cn('size-3.5 transition-transform motion-base', open && 'rotate-180')} aria-hidden />
      </button>
      <div
        id={panelId}
        data-state={open ? 'open' : 'closed'}
        inert={!open}
        className="v-mega absolute inset-x-0 top-full border-b border-line bg-paper shadow-[0_24px_40px_-24px_rgba(23,23,23,0.25)]"
      >
        <div className="container-v grid grid-cols-12 gap-8 py-10">
          <ul className="col-span-4 space-y-1">
            {group.items.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="flex min-h-11 items-center font-display text-2xl transition-colors motion-fast hover:text-stone">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link to={group.imageTo} className="group relative col-span-4 col-start-9 block self-start overflow-hidden">
            <ProductImage
              kind="editorial"
              imageKey={group.imageKey}
              alt={group.imageAlt}
              sizes="30vw"
              style={{ aspectRatio: '16 / 10' }}
              imgClassName="transition-transform motion-image group-hover:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-4 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper">
              {group.imageCaption}
            </span>
          </Link>
        </div>
      </div>
    </li>
  )
}
