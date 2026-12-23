import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { useAuthStore } from '@/features/account/store'
import { configureApi } from '@/shared/lib/api'
import '../index.css'
import { Providers } from './providers'
import { router } from './router'

configureApi({ getToken: () => useAuthStore.getState().session?.token ?? null })

async function bootstrap(): Promise<void> {
  // The whole backend is an in-browser mock (MSW), so it must be ready before the first request.
  try {
    const { startMockApi } = await import('@/mocks/browser')
    await startMockApi()
  } catch (error) {
    console.error('Mock API failed to start; data requests will fail.', error)
  }
  const root = document.getElementById('root')
  if (!root) throw new Error('Missing #root element')
  createRoot(root).render(
    <StrictMode>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  )
}

void bootstrap()
