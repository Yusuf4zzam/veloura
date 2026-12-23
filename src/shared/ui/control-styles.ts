/**
 * Shared surface for every text-like control (input, select trigger). One definition keeps height,
 * border, hover, focus and error states identical across the application.
 */
export const controlBase =
  'block h-12 w-full border border-line bg-white px-4 text-[0.9375rem] text-ink placeholder:text-stone-soft ' +
  'transition-[border-color,box-shadow,background-color] motion-fast hover:border-stone-soft ' +
  'focus-visible:border-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink ' +
  'disabled:cursor-not-allowed disabled:bg-sand-soft/60 disabled:text-stone disabled:hover:border-line ' +
  'aria-invalid:border-brick aria-invalid:focus-visible:ring-brick'
