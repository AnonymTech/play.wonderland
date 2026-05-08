'use server'

import { registerUser, loginUser, createSession, destroySession } from '@/lib/auth'
import { redirect } from 'next/navigation'

export async function signUp(formData: FormData) {
  const username = formData.get('username') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  if (!username || !email || !password) {
    return { error: 'All fields are required' }
  }
  
  if (username.length < 3 || username.length > 20) {
    return { error: 'Username must be 3-20 characters' }
  }
  
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters' }
  }
  
  try {
    const user = await registerUser(username, email, password)
    await createSession(user.id)
  } catch (error: unknown) {
    const err = error as { code?: string }
    if (err.code === '23505') {
      return { error: 'Username or email already exists' }
    }
    return { error: 'Something went wrong' }
  }
  
  redirect('/games')
}

export async function signIn(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  if (!email || !password) {
    return { error: 'All fields are required' }
  }
  
  const user = await loginUser(email, password)
  
  if (!user) {
    return { error: 'Invalid email or password' }
  }
  
  await createSession(user.id)
  redirect('/games')
}

export async function signOut() {
  await destroySession()
  redirect('/')
}
