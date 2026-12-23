import { DEMO_EMAIL, DEMO_PASSWORD } from '@/features/account/demo-credentials'
import type { User } from '@/features/account/types'

export interface StoredUser extends User {
  /** Plain text on purpose: this is a fictional demo user store, not real authentication. */
  password: string
}


export const SEED_USERS: StoredUser[] = [
  {
    id: 'usr-demo',
    firstName: 'Amelia',
    lastName: 'Hart',
    email: DEMO_EMAIL,
    phone: '+1 212 555 0142',
    password: DEMO_PASSWORD,
    createdAt: '2026-02-11T10:00:00Z',
  },
]
