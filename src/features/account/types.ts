export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  createdAt: string
}

export interface Session {
  user: User
  /** Opaque demo token. There is no real authentication in this project. */
  token: string
}
