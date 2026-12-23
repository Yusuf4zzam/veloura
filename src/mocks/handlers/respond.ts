import { delay, HttpResponse } from 'msw'
import { getMockConfig, latencyFor } from '../config'

/** Wraps a handler with the configurable latency and failure simulation. */
export async function simulate<T>(produce: () => T | Promise<T>): Promise<Response> {
  const config = getMockConfig()
  const wait = latencyFor(config.speed)
  if (wait > 0) await delay(wait)
  if (config.failRequests) {
    return HttpResponse.json({ message: 'Simulated outage: the Veloura API is not responding.' }, { status: 500 })
  }
  try {
    const result = await produce()
    return result instanceof Response ? result : HttpResponse.json(result as never)
  } catch (error) {
    if (error instanceof HttpError) {
      return HttpResponse.json({ message: error.message, ...(error.errors ? { errors: error.errors } : {}) }, { status: error.status })
    }
    throw error
  }
}

export class HttpError extends Error {
  readonly status: number
  readonly errors: Record<string, string> | undefined
  constructor(status: number, message: string, errors?: Record<string, string>) {
    super(message)
    this.status = status
    this.errors = errors
  }
}
