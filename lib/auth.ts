import { sql, type User } from './db'
import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateSessionId(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function createSession(userId: number): Promise<string> {
  const sessionId = generateSessionId()
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  
  await sql`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (${sessionId}, ${userId}, ${expiresAt.toISOString()})
  `
  
  const cookieStore = await cookies()
  cookieStore.set('session_id', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  })
  
  return sessionId
}

export async function getSession(): Promise<User | null> {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get('session_id')?.value
    
    if (!sessionId) return null
    
    const result = await sql`
      SELECT u.* FROM users u
      INNER JOIN sessions s ON s.user_id = u.id
      WHERE s.id = ${sessionId} AND s.expires_at > NOW()
    `
    
    return (result[0] as User) || null
  } catch {
    return null
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get('session_id')?.value
  
  if (sessionId) {
    await sql`DELETE FROM sessions WHERE id = ${sessionId}`
  }
  
  cookieStore.delete('session_id')
}

export async function registerUser(
  username: string,
  email: string,
  password: string
): Promise<User> {
  const passwordHash = await hashPassword(password)
  
  const result = await sql`
    INSERT INTO users (username, email, password_hash, display_name, coins, gems)
    VALUES (${username}, ${email}, ${passwordHash}, ${username}, 100, 10)
    RETURNING *
  `
  
  return result[0] as User
}

export async function loginUser(
  email: string,
  password: string
): Promise<User | null> {
  const result = await sql`
    SELECT * FROM users WHERE email = ${email}
  `
  
  const user = result[0] as User | undefined
  if (!user) return null
  
  const valid = await verifyPassword(password, user.password_hash)
  if (!valid) return null
  
  return user
}
