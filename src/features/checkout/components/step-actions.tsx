import { Link } from 'react-router'
import { Button } from '@/shared/ui/button'
import { buttonVariants } from '@/shared/ui/button-variants'

interface StepActionsProps {
  backTo?: string
  backLabel?: string
  submitLabel: string
  loading?: boolean
}

export function StepActions({ backTo, backLabel = 'Back', submitLabel, loading }: StepActionsProps) {
  return (
    <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      {backTo ? <Link to={backTo} className={buttonVariants({ variant: 'ghost' })}>{backLabel}</Link> : <span />}
      <Button type="submit" size="lg" loading={loading ?? false} className="sm:min-w-56">{submitLabel}</Button>
    </div>
  )
}
