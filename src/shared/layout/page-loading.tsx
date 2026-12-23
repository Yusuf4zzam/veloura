/** Shown while the first route's code is still loading, so the screen is never blank. */
export function PageLoading() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] items-center justify-center">
      <span className="font-display text-2xl uppercase tracking-[0.34em] text-stone">Veloura</span>
      <span className="sr-only">Loading</span>
    </div>
  )
}
