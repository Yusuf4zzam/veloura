import { readJson, writeJson } from '@/shared/lib/storage'

export type NetworkSpeed = 'realistic' | 'slow' | 'instant'

export interface MockConfig {
  speed: NetworkSpeed
  /** When true every mock API request fails with a 500, to exercise error states. */
  failRequests: boolean
}

const KEY = 'veloura:mock'
const DEFAULTS: MockConfig = { speed: 'realistic', failRequests: false }

export function getMockConfig(): MockConfig {
  return { ...DEFAULTS, ...readJson<Partial<MockConfig>>(KEY, {}) }
}

export function setMockConfig(patch: Partial<MockConfig>): MockConfig {
  const next = { ...getMockConfig(), ...patch }
  writeJson(KEY, next)
  return next
}

export function latencyFor(speed: NetworkSpeed): number {
  switch (speed) {
    case 'instant':
      return 0
    case 'slow':
      return 1800 + Math.random() * 1200
    case 'realistic':
      return 220 + Math.random() * 380
  }
}
