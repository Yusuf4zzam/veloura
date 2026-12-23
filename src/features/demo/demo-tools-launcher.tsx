import { SlidersHorizontal } from 'lucide-react'
import { Component, lazy, Suspense, useState, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogTrigger, ModalContent } from '@/shared/ui/dialog'

const TITLE = 'Demo tools'

/** Starts the download of the modal and the controls it needs. Nothing calls this until the dialog is opened. */
function loadDemoTools() {
  return import('./demo-tools').then((module) => ({ default: module.DemoTools }))
}

function LoadingPanel() {
  return (
    <ModalContent title={TITLE} description="Loading the controls…">
      <p role="status" className="text-[0.875rem] text-stone">Loading demo tools…</p>
    </ModalContent>
  )
}

function FailedPanel({ onRetry }: { onRetry: () => void }) {
  return (
    <ModalContent title={TITLE} description="These controls could not be loaded.">
      <div className="space-y-4">
        <p role="alert" className="text-[0.875rem] text-ink">
          Demo tools did not load, probably because the connection dropped. The rest of the store is not affected.
        </p>
        <Button type="button" variant="outline" onClick={onRetry}>Try again</Button>
      </div>
    </ModalContent>
  )
}

interface BoundaryProps {
  readonly onRetry: () => void
  readonly children: ReactNode
}

/**
 * Keeps a failed download of this optional feature from reaching the route error boundary, which would replace the
 * whole page. Only the dialog shows the failure.
 */
class DemoToolsBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn('Demo tools could not be loaded', error, info.componentStack)
  }

  private retry = (): void => {
    this.props.onRetry()
    this.setState({ failed: false })
  }

  render(): ReactNode {
    return this.state.failed ? <FailedPanel onRetry={this.retry} /> : this.props.children
  }
}

/** Footer entry point for the demo tools. The tools are downloaded the first time the dialog is opened. */
export function DemoToolsLauncher() {
  const [open, setOpen] = useState(false)
  // Stays true after the first open so the dialog can play its closing animation and reopen instantly.
  const [requested, setRequested] = useState(false)
  // A rejected lazy component stays rejected, so a retry needs a new one.
  const [DemoTools, setDemoTools] = useState(() => lazy(loadDemoTools))

  const handleOpenChange = (next: boolean): void => {
    setOpen(next)
    if (next) setRequested(true)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button type="button" className="inline-flex min-h-11 items-center gap-2 uppercase tracking-[0.14em] hover:text-white">
          <SlidersHorizontal className="size-3.5" aria-hidden /> Demo tools
        </button>
      </DialogTrigger>
      {requested ? (
        <DemoToolsBoundary onRetry={() => setDemoTools(() => lazy(loadDemoTools))}>
          <Suspense fallback={<LoadingPanel />}>
            <DemoTools />
          </Suspense>
        </DemoToolsBoundary>
      ) : null}
    </Dialog>
  )
}
