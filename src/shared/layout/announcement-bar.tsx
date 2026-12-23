export function AnnouncementBar() {
  return (
    <div className="bg-ink text-paper" data-on-dark>
      <p className="container-v py-2.5 text-center text-[0.6875rem] uppercase tracking-[0.18em]">
        Complimentary shipping over $200
        <span className="mx-3 hidden text-stone-soft sm:inline" aria-hidden>·</span>
        <span className="hidden sm:inline">Use code WELCOME10 for 10% off your first order</span>
      </p>
    </div>
  )
}
