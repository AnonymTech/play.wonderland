import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/platform/profile-form'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Profile',
  description: 'View and edit your profile.',
}

async function getUserStats(userId: number) {
  const totalScore = await sql`SELECT COALESCE(SUM(score), 0) as total FROM scores WHERE user_id = ${userId}`
  const gamesPlayed = await sql`SELECT COUNT(DISTINCT game_id) as count FROM scores WHERE user_id = ${userId}`
  const highScores = await sql`
    SELECT g.name, MAX(s.score) as score
    FROM scores s
    JOIN games g ON g.id = s.game_id
    WHERE s.user_id = ${userId}
    GROUP BY g.id, g.name
    ORDER BY score DESC
    LIMIT 5
  `
  const recentScores = await sql`
    SELECT g.name, s.score, s.created_at
    FROM scores s
    JOIN games g ON g.id = s.game_id
    WHERE s.user_id = ${userId}
    ORDER BY s.created_at DESC
    LIMIT 10
  `
  
  return {
    totalScore: Number(totalScore[0]?.total || 0),
    gamesPlayed: Number(gamesPlayed[0]?.count || 0),
    highScores,
    recentScores,
  }
}

export default async function ProfilePage() {
  const user = await getSession()
  
  if (!user) {
    redirect('/login')
  }

  const stats = await getUserStats(user.id)
  const memberSince = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Profile</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr,320px]">
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">
                {user.display_name?.[0]?.toUpperCase() || user.username[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold">{user.display_name || user.username}</h2>
                <p className="text-muted-foreground">@{user.username}</p>
                <p className="mt-1 text-sm text-muted-foreground">Member since {memberSince}</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-4 gap-4">
              <div className="rounded-lg bg-secondary p-3 text-center">
                <p className="text-2xl font-bold tabular-nums">{stats.totalScore.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Score</p>
              </div>
              <div className="rounded-lg bg-secondary p-3 text-center">
                <p className="text-2xl font-bold tabular-nums">{stats.gamesPlayed}</p>
                <p className="text-xs text-muted-foreground">Games Played</p>
              </div>
              <div className="rounded-lg bg-secondary p-3 text-center">
                <p className="text-2xl font-bold tabular-nums text-coin">{user.coins.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Coins</p>
              </div>
              <div className="rounded-lg bg-secondary p-3 text-center">
                <p className="text-2xl font-bold tabular-nums text-gem">{user.gems}</p>
                <p className="text-xs text-muted-foreground">Gems</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold">Edit Profile</h3>
            <ProfileForm user={user} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-4 font-semibold">Best Scores</h3>
            {stats.highScores.length > 0 ? (
              <div className="space-y-2">
                {stats.highScores.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-secondary p-2">
                    <span className="text-sm">{entry.name}</span>
                    <span className="font-semibold tabular-nums">{entry.score.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">No scores yet. Start playing!</p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-4 font-semibold">Recent Activity</h3>
            {stats.recentScores.length > 0 ? (
              <div className="space-y-2">
                {stats.recentScores.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-secondary p-2">
                    <div>
                      <p className="text-sm font-medium">{entry.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums">{entry.score.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
