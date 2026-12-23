import { cva, type VariantProps } from 'class-variance-authority'

export const buttonVariants = cva(
  [
    'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium uppercase tracking-[0.14em] text-[0.75rem]',
    'transition-[color,background-color,border-color,opacity,scale] motion-fast',
    'active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-ink text-paper hover:bg-ink-soft active:bg-ink',
        outline: 'border border-ink text-ink hover:bg-ink hover:text-paper active:bg-ink-soft active:text-paper',
        ghost: 'text-ink hover:bg-sand-soft active:bg-sand',
        light: 'bg-paper text-ink hover:bg-white active:bg-sand-soft',
        'outline-light': 'border border-paper/70 text-paper hover:bg-paper hover:text-ink active:bg-sand-soft active:text-ink',
        link: 'h-auto px-0 tracking-[0.12em] underline decoration-1 underline-offset-[6px] hover:decoration-2 active:scale-100',
      },
      size: {
        sm: 'h-10 px-5',
        md: 'h-12 px-7',
        lg: 'h-14 px-9',
        icon: 'h-11 w-11 p-0',
      },
      block: { true: 'w-full', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'md', block: false },
  },
)

export type ButtonVariantProps = VariantProps<typeof buttonVariants>
