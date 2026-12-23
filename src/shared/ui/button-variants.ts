import { cva, type VariantProps } from 'class-variance-authority'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium uppercase tracking-[0.14em] text-[0.75rem] transition-colors duration-300 disabled:pointer-events-none disabled:opacity-45 select-none',
  {
    variants: {
      variant: {
        primary: 'bg-ink text-paper hover:bg-ink-soft',
        outline: 'border border-ink text-ink hover:bg-ink hover:text-paper',
        ghost: 'text-ink hover:bg-sand-soft',
        light: 'bg-paper text-ink hover:bg-white',
        'outline-light': 'border border-paper/70 text-paper hover:bg-paper hover:text-ink',
        link: 'tracking-[0.12em] underline underline-offset-[6px] decoration-1 hover:decoration-2 px-0 h-auto',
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
