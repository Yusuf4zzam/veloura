import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/** Starts the in-browser mock API. Everything under /api/* is answered by the service worker. */
export async function startMockApi(): Promise<void> {
  const worker = setupWorker(...handlers)
  await worker.start({
    onUnhandledRequest: 'bypass',
    quiet: true,
    serviceWorker: { url: '/mockServiceWorker.js' },
  })
}
