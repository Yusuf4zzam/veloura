import { http } from 'msw'
import { z } from 'zod'
import { addSubscriber } from '../db'
import { HttpError, simulate } from './respond'

const schema = z.object({ email: z.email() })

export const newsletterHandlers = [
  http.post('/api/newsletter', ({ request }) =>
    simulate(async () => {
      const parsed = schema.safeParse(await request.json().catch(() => null))
      if (!parsed.success) throw new HttpError(422, 'Enter a valid email address.', { email: 'Enter a valid email address' })
      const email = parsed.data.email.toLowerCase()
      const isNew = addSubscriber(email)
      return { status: isNew ? 'subscribed' : 'already-subscribed', email }
    }),
  ),
]
