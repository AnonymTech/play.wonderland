import { AuthForm } from '@/components/platform/auth-form'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your Wonderland account.',
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <AuthForm mode="login" />
    </div>
  )
}
