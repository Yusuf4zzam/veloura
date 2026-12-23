import { http } from 'msw'
import { z } from 'zod'
import type { Session, User } from '@/features/account/types'
import { getUsers, saveUsers } from '../db'
import type { StoredUser } from '../seed/users'
import { HttpError, simulate } from './respond'

const TOKEN_PREFIX = 'demo.'

export function toUser(stored: StoredUser): User {
  return {
    id: stored.id,
    firstName: stored.firstName,
    lastName: stored.lastName,
    email: stored.email,
    ...(stored.phone ? { phone: stored.phone } : {}),
    createdAt: stored.createdAt,
  }
}

export function tokenFor(user: User): string {
  return `${TOKEN_PREFIX}${user.id}`
}

export function userFromRequest(request: Request): StoredUser {
  const header = request.headers.get('Authorization') ?? ''
  const token = header.replace(/^Bearer\s+/i, '')
  const userId = token.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : null
  const user = userId ? getUsers().find((candidate) => candidate.id === userId) : undefined
  if (!user) throw new HttpError(401, 'Please sign in to continue.')
  return user
}

const loginSchema = z.object({ email: z.email(), password: z.string().min(1) })
const registerSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(8),
})
const profileSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  phone: z.string().trim().optional(),
})

export const authHandlers = [
  http.post('/api/auth/login', ({ request }) =>
    simulate(async (): Promise<Session> => {
      const parsed = loginSchema.safeParse(await request.json().catch(() => null))
      if (!parsed.success) throw new HttpError(422, 'Enter your email and password.')
      const user = getUsers().find((u) => u.email === parsed.data.email.toLowerCase())
      if (!user || user.password !== parsed.data.password) throw new HttpError(401, 'The email or password is incorrect.')
      const publicUser = toUser(user)
      return { user: publicUser, token: tokenFor(publicUser) }
    }),
  ),

  http.post('/api/auth/register', ({ request }) =>
    simulate(async (): Promise<Session> => {
      const parsed = registerSchema.safeParse(await request.json().catch(() => null))
      if (!parsed.success) throw new HttpError(422, 'Please check the details you entered.')
      const email = parsed.data.email.toLowerCase()
      const users = getUsers()
      if (users.some((u) => u.email === email)) {
        throw new HttpError(409, 'An account with this email already exists.', { email: 'An account with this email already exists' })
      }
      const stored: StoredUser = {
        id: `usr-${Date.now().toString(36)}`,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        email,
        password: parsed.data.password,
        createdAt: new Date().toISOString(),
      }
      saveUsers([...users, stored])
      const user = toUser(stored)
      return { user, token: tokenFor(user) }
    }),
  ),

  http.get('/api/me', ({ request }) => simulate(() => ({ user: toUser(userFromRequest(request)) }))),

  http.patch('/api/me', ({ request }) =>
    simulate(async () => {
      const current = userFromRequest(request)
      const parsed = profileSchema.safeParse(await request.json().catch(() => null))
      if (!parsed.success) throw new HttpError(422, 'Please check the details you entered.')
      const updated: StoredUser = { ...current, ...parsed.data }
      saveUsers(getUsers().map((u) => (u.id === current.id ? updated : u)))
      return { user: toUser(updated) }
    }),
  ),
]
