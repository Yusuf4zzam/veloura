import type { ReactNode } from 'react'

export function AuthShell({ title, intro, children, footer }: { title: string; intro: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="container-v py-14 lg:py-24">
      <div className="mx-auto max-w-md">
        <h1 className="text-center text-5xl">{title}</h1>
        <p className="mt-4 text-center text-stone">{intro}</p>
        <div className="mt-10">{children}</div>
        <div className="mt-8 border-t border-line pt-6 text-center text-[0.875rem] text-stone">{footer}</div>
      </div>
    </div>
  )
}
