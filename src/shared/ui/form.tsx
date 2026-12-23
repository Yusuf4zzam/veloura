import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

const controlBase =
  'block h-12 w-full border bg-white px-4 text-[0.9375rem] text-ink placeholder:text-stone-soft transition-colors focus:border-ink focus:outline-none focus-visible:outline-none focus:ring-1 focus:ring-ink disabled:bg-sand-soft/60 disabled:text-stone'

interface FieldProps {
  label: string
  error?: string | undefined
  hint?: ReactNode
  optional?: boolean
  className?: string
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode
}

/** Label + control + hint + error wiring for accessible forms. */
export function Field({ label, error, hint, optional, className, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-[0.8125rem] font-medium">
        <span>{label}</span>
        {optional ? <span className="text-[0.75rem] font-normal text-stone">Optional</span> : null}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint ? <p id={hintId} className="mt-1.5 text-[0.75rem] text-stone">{hint}</p> : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[0.8125rem] text-brick">
          {error}
        </p>
      ) : null}
    </div>
  )
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  error?: string | undefined
  hint?: ReactNode
  optional?: boolean
  wrapperClassName?: string
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, optional, wrapperClassName, className, ...props },
  ref,
) {
  return (
    <Field label={label} error={error} hint={hint} optional={optional ?? false} {...(wrapperClassName ? { className: wrapperClassName } : {})}>
      {({ id, describedBy, invalid }) => (
        <input
          ref={ref}
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(controlBase, invalid ? 'border-brick' : 'border-line', className)}
          {...props}
        />
      )}
    </Field>
  )
})

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string
  error?: string | undefined
  wrapperClassName?: string
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, error, wrapperClassName, className, children, ...props },
  ref,
) {
  return (
    <Field label={label} error={error} {...(wrapperClassName ? { className: wrapperClassName } : {})}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select
            ref={ref}
            id={id}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(controlBase, 'appearance-none pr-10', invalid ? 'border-brick' : 'border-line', className)}
            {...props}
          >
            {children}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-stone" aria-hidden />
        </div>
      )}
    </Field>
  )
})

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  className?: string
}

/** Native checkbox, custom-styled. Stays a real input so keyboard and AT behaviour is free. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, className, ...props }, ref) {
  return (
    <label className={cn('group flex min-h-11 cursor-pointer items-center gap-3 text-[0.875rem]', className)}>
      <span className="relative flex size-5 shrink-0 items-center justify-center">
        <input ref={ref} type="checkbox" className="peer absolute inset-0 size-5 cursor-pointer appearance-none border border-ink/40 bg-white transition-colors checked:border-ink checked:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink" {...props} />
        <Check className="pointer-events-none relative size-3.5 text-paper opacity-0 peer-checked:opacity-100" strokeWidth={2.5} aria-hidden />
      </span>
      <span>{label}</span>
    </label>
  )
})

interface RadioCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'title'> {
  title: ReactNode
  description?: ReactNode
  aside?: ReactNode
}

/** A radio presented as a selectable card (delivery and payment choices). */
export const RadioCard = forwardRef<HTMLInputElement, RadioCardProps>(function RadioCard({ title, description, aside, className, ...props }, ref) {
  return (
    <label className={cn('relative flex min-h-[4.25rem] cursor-pointer items-center gap-4 border border-line bg-white p-4 transition-colors has-[:checked]:border-ink has-[:checked]:bg-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink hover:border-stone-soft', className)}>
      <input ref={ref} type="radio" className="peer sr-only" {...props} />
      <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full border border-ink/40 peer-checked:border-ink peer-checked:[&>span]:scale-100">
        <span className="size-2.5 scale-0 rounded-full bg-ink transition-transform" />
      </span>
      <span className="flex-1">
        <span className="block text-[0.9375rem] font-medium">{title}</span>
        {description ? <span className="block text-[0.8125rem] text-stone">{description}</span> : null}
      </span>
      {aside ? <span className="text-[0.9375rem] font-medium">{aside}</span> : null}
    </label>
  )
})
