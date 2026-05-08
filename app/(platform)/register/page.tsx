import { AuthForm } from '@/components/platform/auth-form'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign Up',
  description: 'Create your Wonderland account and start playing.',
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <AuthForm mode="register" />
    </div>
  )
}
