'use client'

import { useState } from 'react'
import type { User } from '@/lib/db'

export function ProfileForm({ user }: { user: User }) {
  const [displayName, setDisplayName] = useState(user.display_name || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName }),
      })

      if (res.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' })
        setTimeout(() => window.location.reload(), 1000)
      } else {
        setMessage({ type: 'error', text: 'Failed to update profile' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Something went wrong' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="displayName" className="mb-1.5 block text-sm font-medium">
          Display Name
        </label>
        <input
          id="displayName"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={100}
          className="w-full rounded-lg border border-border bg-input px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
          placeholder="Your display name"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          This is how your name appears on leaderboards
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-muted-foreground">
          Email
        </label>
        <input
          type="email"
          value={user.email}
          disabled
          className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-muted-foreground"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-muted-foreground">
          Username
        </label>
        <input
          type="text"
          value={user.username}
          disabled
          className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-muted-foreground"
        />
      </div>

      {message && (
        <div className={`rounded-lg px-4 py-2 text-sm ${
          message.type === 'success' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
        }`}>
          {message.text}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}
