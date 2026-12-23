import { useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation } from 'react-router'
import { useSeo } from '@/shared/hooks/use-seo'
import { cn } from '@/shared/lib/cn'
import { useAuthStore } from '../store'
import { useSignOut } from '../use-sign-out'

const links = [
  { to: '/account', label: 'Overview', end: true },
  { to: '/account/orders', label: 'Orders', end: false },
  { to: '/account/profile', label: 'Profile', end: false },
]

export function AccountLayout() {
  useSeo({ title: 'My account', noindex: true })
  const session = useAuthStore((state) => state.session)
  const onSignOut = useSignOut()
  const location = useLocation()

  // Visitors without a session are sent to sign in. If the session ends while this page is open the user just chose to
  // sign out and is already on their way home, so redirecting to sign-in here would override that navigation.
  const [openedSignedIn] = useState(session !== null)
  if (!session) return openedSignedIn ? null : <Navigate to={`/sign-in?next=${encodeURIComponent(location.pathname)}`} replace />

  return (
    <div className="container-v pb-8 pt-10 lg:pt-14">
      <h1 className="text-5xl">My account</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
        <nav aria-label="Account" className="no-scrollbar -mx-5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
          <ul className="flex gap-2 lg:flex-col lg:gap-0">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn('flex min-h-11 items-center whitespace-nowrap border px-5 text-[0.75rem] font-medium uppercase tracking-[0.14em] transition-colors motion-fast lg:border-0 lg:border-l-2 lg:px-4', isActive ? 'border-ink bg-ink text-paper lg:bg-transparent lg:text-ink' : 'border-line bg-white hover:border-ink lg:border-transparent lg:bg-transparent')
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li>
              <button type="button" onClick={onSignOut} className="flex min-h-11 items-center whitespace-nowrap border border-line bg-white px-5 text-[0.75rem] font-medium uppercase tracking-[0.14em] transition-colors motion-fast hover:border-ink lg:border-0 lg:border-l-2 lg:border-transparent lg:bg-transparent lg:px-4 lg:text-stone lg:hover:text-ink">
                Sign out
              </button>
            </li>
          </ul>
        </nav>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
