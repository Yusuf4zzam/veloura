import { authHandlers } from './auth'
import { catalogHandlers } from './catalog'
import { newsletterHandlers } from './newsletter'
import { orderHandlers } from './orders'

export const handlers = [...catalogHandlers, ...authHandlers, ...orderHandlers, ...newsletterHandlers]
