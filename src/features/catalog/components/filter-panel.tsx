import * as Slider from '@radix-ui/react-slider'
import { Check } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion'
import { CheckboxField } from '@/shared/ui/form'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { CATEGORY_META, CLOTHING_SIZES, COLOR_HEX, FILTER_COLORS, FOOTWEAR_SIZES, PRICE_RANGE } from '../taxonomy'
import type { CategorySlug, CategorySummary, ProductFilters } from '../types'
import { CATEGORY_SLUGS } from '../types'

interface FilterPanelProps {
  filters: ProductFilters
  categories: CategorySummary[] | undefined
  onChange: (patch: Partial<ProductFilters>) => void
  idPrefix: string
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

const DARK_SWATCHES = new Set(['Black', 'Navy', 'Espresso', 'Indigo', 'Burgundy', 'Teal', 'Cocoa', 'Olive', 'Chestnut', 'Tortoise'])
const DEFAULT_OPEN = ['category', 'size', 'price', 'availability']

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <AccordionItem value={id} className="py-2">
      <AccordionTrigger>{title}</AccordionTrigger>
      <AccordionContent className="pb-5 pt-3">{children}</AccordionContent>
    </AccordionItem>
  )
}

export function FilterPanel({ filters, categories, onChange, idPrefix }: FilterPanelProps) {
  const max = filters.maxPrice ?? PRICE_RANGE.max
  const min = filters.minPrice ?? PRICE_RANGE.min
  // While dragging the slider shows the in-flight range; otherwise it mirrors the URL (chips, clear all, back button).
  const [dragging, setDragging] = useState<[number, number] | null>(null)
  const range: [number, number] = dragging ?? [min, max]

  const sizeButton = (size: string) => {
    const active = filters.sizes.includes(size)
    return (
      <button
        key={size}
        type="button"
        aria-pressed={active}
        onClick={() => onChange({ sizes: toggle(filters.sizes, size) })}
        className={cn(
          'flex h-11 min-w-11 items-center justify-center border px-3 text-[0.8125rem] transition-colors motion-fast',
          active ? 'border-ink bg-ink text-paper' : 'border-line bg-white hover:border-ink',
        )}
      >
        {size}
      </button>
    )
  }

  return (
    <Accordion type="multiple" defaultValue={DEFAULT_OPEN}>
      <Section id="category" title="Category">
        <ul>
          {CATEGORY_SLUGS.map((slug: CategorySlug) => {
            const count = categories?.find((c) => c.slug === slug)?.count
            return (
              <li key={slug}>
                <CheckboxField
                  label={
                    <span className="flex w-full items-baseline justify-between gap-3">
                      <span>{CATEGORY_META[slug].name}</span>
                      {count !== undefined ? <span className="text-[0.75rem] text-stone">{count}</span> : null}
                    </span>
                  }
                  wrapperClassName="w-full"
                  name={`${idPrefix}-category`}
                  checked={filters.categories.includes(slug)}
                  onCheckedChange={() => onChange({ categories: toggle(filters.categories, slug) })}
                />
              </li>
            )
          })}
        </ul>
      </Section>

      <Section id="size" title="Size">
        <fieldset>
          <legend className="mb-2 text-[0.75rem] text-stone">Clothing</legend>
          <div className="flex flex-wrap gap-2">{CLOTHING_SIZES.map(sizeButton)}</div>
          <legend className="mb-2 mt-4 text-[0.75rem] text-stone">Footwear (EU)</legend>
          <div className="flex flex-wrap gap-2">{FOOTWEAR_SIZES.map(sizeButton)}</div>
          <legend className="mb-2 mt-4 text-[0.75rem] text-stone">Accessories</legend>
          <div className="flex flex-wrap gap-2">{sizeButton('One Size')}</div>
        </fieldset>
      </Section>

      <Section id="colour" title="Colour">
        <ul className="grid grid-cols-6 gap-2">
          {FILTER_COLORS.map((name) => {
            const active = filters.colors.includes(name)
            return (
              <li key={name}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-pressed={active}
                      aria-label={name}
                      onClick={() => onChange({ colors: toggle(filters.colors, name) })}
                      className={cn('relative flex size-11 items-center justify-center transition-[outline-color] motion-fast', active ? 'outline outline-1 outline-offset-0 outline-ink' : 'outline outline-1 outline-offset-0 outline-transparent hover:outline-line')}
                    >
                      <span className="size-7 rounded-full border border-ink/15" style={{ backgroundColor: COLOR_HEX[name] }} />
                      {active ? <Check className={cn('absolute size-3.5', DARK_SWATCHES.has(name) ? 'text-white' : 'text-ink')} strokeWidth={2.5} aria-hidden /> : null}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{name}</TooltipContent>
                </Tooltip>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section id="price" title="Price">
        <Slider.Root
          className="relative flex h-11 w-full touch-none select-none items-center"
          min={PRICE_RANGE.min}
          max={PRICE_RANGE.max}
          step={PRICE_RANGE.step}
          minStepsBetweenThumbs={1}
          value={range}
          onValueChange={(value) => setDragging([value[0] ?? min, value[1] ?? max])}
          onValueCommit={(value) => {
            const [low = PRICE_RANGE.min, high = PRICE_RANGE.max] = value
            setDragging(null)
            onChange({
              minPrice: low > PRICE_RANGE.min ? low : undefined,
              maxPrice: high < PRICE_RANGE.max ? high : undefined,
            })
          }}
          aria-label="Price range"
        >
          <Slider.Track className="relative h-[3px] grow bg-sand">
            <Slider.Range className="absolute h-full bg-ink" />
          </Slider.Track>
          {['Minimum price', 'Maximum price'].map((label) => (
            <Slider.Thumb
              key={label}
              aria-label={label}
              className="block size-5 rounded-full border border-ink bg-white shadow transition-transform motion-fast hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
          ))}
        </Slider.Root>
        <p className="mt-1 flex justify-between text-[0.8125rem] text-stone" aria-live="polite">
          <span>${range[0]}</span>
          <span>${range[1]}{range[1] >= PRICE_RANGE.max ? '+' : ''}</span>
        </p>
      </Section>

      <Section id="availability" title="Availability">
        <CheckboxField
          label="In stock only"
          checked={filters.availability === 'in-stock'}
          onCheckedChange={(checked) => onChange({ availability: checked === true ? 'in-stock' : 'all' })}
        />
      </Section>
    </Accordion>
  )
}
