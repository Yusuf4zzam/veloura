import { Slot } from '@radix-ui/react-slot'
import {
  createContext,
  useContext,
  useId,
  type ComponentProps,
  type ReactNode,
} from 'react'
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form'
import { cn } from '@/shared/lib/cn'
import { Checkbox } from './checkbox'
import { Input } from './input'
import { Label } from './label'
import { RadioGroupItem } from './radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

/* ── Messages ─────────────────────────────────────────────────────────────────────────────────
   Hints and validation errors share one look. Errors grow into place (see .v-message) so the page
   below them eases down instead of jumping. */

function Hint({ id, children }: { id: string; children: ReactNode }) {
  return <p id={id} className="mt-1.5 text-[0.75rem] text-stone">{children}</p>
}

function ErrorMessage({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="v-message">
      <p id={id} role="alert" className="pt-1.5 text-[0.8125rem] text-brick">{children}</p>
    </div>
  )
}

/* ── shadcn Form: react-hook-form context for controlled fields (select, checkbox, radio group) ── */

export const Form = FormProvider

interface FormFieldContextValue { name: string }
const FormFieldContext = createContext<FormFieldContextValue | null>(null)
const FormItemContext = createContext<{ id: string } | null>(null)

export function FormField<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>>(
  props: ControllerProps<TFieldValues, TName>,
) {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

function useFormField() {
  const field = useContext(FormFieldContext)
  const item = useContext(FormItemContext)
  const { getFieldState, control } = useFormContext()
  if (!field || !item) throw new Error('Form field components must be rendered inside <FormField> and <FormItem>.')
  const formState = useFormState({ name: field.name, control })
  const state = getFieldState(field.name, formState)
  return {
    name: field.name,
    error: state.error,
    formItemId: `${item.id}-item`,
    formMessageId: `${item.id}-message`,
  }
}

export function FormItem({ className, ...props }: ComponentProps<'div'>) {
  const id = useId()
  return (
    <FormItemContext.Provider value={{ id }}>
      <div data-slot="form-item" className={className} {...props} />
    </FormItemContext.Provider>
  )
}

export function FormLabel({ className, optional, children, ...props }: ComponentProps<typeof Label> & { optional?: boolean }) {
  const { formItemId } = useFormField()
  return (
    <Label htmlFor={formItemId} className={cn('mb-2 flex items-baseline justify-between', className)} {...props}>
      <span>{children}</span>
      {optional ? <span className="text-[0.75rem] font-normal text-stone">Optional</span> : null}
    </Label>
  )
}

/** Wires id, aria-describedby and aria-invalid onto the single control inside it. */
export function FormControl(props: ComponentProps<typeof Slot>) {
  const { error, formItemId, formMessageId } = useFormField()
  return (
    <Slot
      id={formItemId}
      aria-describedby={error ? formMessageId : undefined}
      aria-invalid={Boolean(error) || undefined}
      {...props}
    />
  )
}

export function FormMessage() {
  const { error, formMessageId } = useFormField()
  const message = error?.message
  return message ? <ErrorMessage id={formMessageId}>{message}</ErrorMessage> : null
}

/* ── Register-style fields (uncontrolled inputs wired through form.register) ── */

interface FieldProps {
  label: string
  error?: string | undefined
  hint?: ReactNode
  optional?: boolean
  className?: string
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode
}

/** Label + control + hint + error wiring for accessible forms. */
function Field({ label, error, hint, optional, className, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-2 flex items-baseline justify-between">
        <span>{label}</span>
        {optional ? <span className="text-[0.75rem] font-normal text-stone">Optional</span> : null}
      </Label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint ? <Hint id={hintId ?? `${id}-hint`}>{hint}</Hint> : null}
      {error ? <ErrorMessage id={errorId ?? `${id}-error`}>{error}</ErrorMessage> : null}
    </div>
  )
}

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'id'> {
  label: string
  error?: string | undefined
  hint?: ReactNode
  optional?: boolean
  wrapperClassName?: string
}

export function TextField({ label, error, hint, optional, wrapperClassName, className, ...props }: TextFieldProps) {
  return (
    <Field label={label} error={error} hint={hint} optional={optional ?? false} {...(wrapperClassName ? { className: wrapperClassName } : {})}>
      {({ id, describedBy, invalid }) => (
        <Input id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={className} {...props} />
      )}
    </Field>
  )
}

/* ── Controlled fields ── */

export interface SelectOption { value: string; label: string; disabled?: boolean }

interface SelectFieldProps {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: readonly SelectOption[]
  placeholder?: string
  error?: string | undefined
  /** Hide the visible label (it stays available to assistive technology). */
  hideLabel?: boolean
  autoComplete?: string
  name?: string
  className?: string
  triggerClassName?: string
}

/** Labelled select built on the Radix Select: keyboard typeahead, collision-aware popover, hidden native input for autofill. */
export function SelectField({ label, value, onValueChange, options, placeholder, error, hideLabel, autoComplete, name, className, triggerClassName }: SelectFieldProps) {
  const id = useId()
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className={className}>
      <Label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-2 block'}>{label}</Label>
      <Select value={value} onValueChange={onValueChange} {...(autoComplete ? { autoComplete } : {})} {...(name ? { name } : {})}>
        <SelectTrigger id={id} aria-invalid={Boolean(error) || undefined} aria-describedby={errorId} className={triggerClassName}>
          <SelectValue {...(placeholder ? { placeholder } : {})} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} {...(option.disabled ? { disabled: true } : {})}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && errorId ? <ErrorMessage id={errorId}>{error}</ErrorMessage> : null}
    </div>
  )
}

interface CheckboxFieldProps extends Omit<ComponentProps<typeof Checkbox>, 'children'> {
  label: ReactNode
  wrapperClassName?: string
}

/** Radix checkbox with its label. The whole row (min 44px high) is the click target. */
export function CheckboxField({ label, wrapperClassName, id, ...props }: CheckboxFieldProps) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <div className={cn('flex min-h-11 items-center gap-3', wrapperClassName)}>
      <Checkbox id={inputId} {...props} />
      <Label htmlFor={inputId} className="flex-1 cursor-pointer py-3 text-[0.875rem] font-normal">{label}</Label>
    </div>
  )
}

interface RadioCardProps extends Omit<ComponentProps<typeof RadioGroupItem>, 'title'> {
  title: ReactNode
  description?: ReactNode
  aside?: ReactNode
}

/** A radio presented as a selectable card (delivery and payment choices). Render inside a RadioGroup. */
export function RadioCard({ title, description, aside, className, id, ...props }: RadioCardProps) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <Label
      htmlFor={inputId}
      className={cn(
        'relative flex min-h-[4.25rem] cursor-pointer items-center gap-4 border border-line bg-white p-4 font-normal transition-[border-color,box-shadow] motion-fast',
        'hover:border-stone-soft has-[[data-state=checked]]:border-ink has-[[data-state=checked]]:shadow-[inset_0_0_0_1px_var(--color-ink)]',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
        className,
      )}
    >
      <RadioGroupItem id={inputId} {...props} />
      <span className="flex-1">
        <span className="block text-[0.9375rem] font-medium">{title}</span>
        {description ? <span className="block text-[0.8125rem] text-stone">{description}</span> : null}
      </span>
      {aside ? <span className="text-[0.9375rem] font-medium">{aside}</span> : null}
    </Label>
  )
}
