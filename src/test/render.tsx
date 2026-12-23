import { render, type RenderResult } from '@testing-library/react'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'

/** Renders a component inside a memory router, returning the router so tests can assert on navigation. */
export function renderWithRouter(ui: ReactElement, { route = '/' }: { route?: string } = {}): RenderResult & { router: ReturnType<typeof createMemoryRouter> } {
  const router = createMemoryRouter([{ path: '*', element: ui }], { initialEntries: [route] })
  return { ...render(<RouterProvider router={router} />), router }
}
