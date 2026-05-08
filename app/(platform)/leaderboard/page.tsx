import { sql } from '@/lib/db'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Leaderboards',
  description: 'See the top players across all games.',
}

async function getLeaderboards() {
  const games = await sql`SELECT * FROM games WHERE is_active = true ORDER BY name`
  
  const leaderboards = await Promise.all(
    games.map(async (game) => {
      const scores = await sql`
        SELECT s.score, s.created_at, u.username, u.display_name
        FROM scores s
        JOIN users u ON u.id = s.user_id
        WHERE s.game_id = ${game.id}
        ORDER BY s.score DESC
        LIMIT 10
      `
      return { game, scores }
    })
  )
  
  return leaderboards
}

async function getGlobalLeaderboard() {
  const scores = await sql`
    SELECT u.username, u.display_name, SUM(s.score) as total_score, COUNT(DISTINCT s.game_id) as games_played
    FROM users u
    JOIN scores s ON s.user_id = u.id
    GROUP BY u.id, u.username, u.display_name
    ORDER BY total_score DESC
    LIMIT 20
  `
  return scores
}

export default async function LeaderboardPage() {
  const leaderboards = await getLeaderboards()
  const globalLeaderboard = await getGlobalLeaderboard()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Leaderboards</h1>
        <p className="mt-2 text-muted-foreground">
          See how you rank against other players across all games.
        </p>
      </div>

      <div className="mb-12">
        <h2 className="mb-4 text-xl font-semibold">Global Rankings</h2>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {globalLeaderboard.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Rank</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Player</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Games</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Total Score</th>
                </tr>
              </thead>
              <tbody>
                {globalLeaderboard.map((entry, index) => (
                  <tr key={index} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        index === 0 ? 'bg-coin text-background' :
                        index === 1 ? 'bg-muted-foreground text-background' :
                        index === 2 ? 'bg-warning/80 text-background' :
                        'bg-secondary text-foreground'
                      }`}>
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{entry.display_name || entry.username}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{entry.games_played}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{Number(entry.total_score).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              No scores yet. Be the first to play!
            </div>
          )}
        </div>
      </div>

      <h2 className="mb-4 text-xl font-semibold">Game Leaderboards</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {leaderboards.map(({ game, scores }) => (
          <div key={game.id} className="rounded-xl border border-border bg-card">
            <div className="border-b border-border p-4">
              <h3 className="font-semibold">{game.name}</h3>
            </div>
            <div className="p-2">
              {scores.length > 0 ? (
                <div className="space-y-1">
                  {scores.map((entry, index) => (
                    <div key={index} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-secondary/50">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                        index === 0 ? 'bg-coin text-background' :
                        index === 1 ? 'bg-muted-foreground text-background' :
                        index === 2 ? 'bg-warning/80 text-background' :
                        'bg-secondary text-foreground'
                      }`}>
                        {index + 1}
                      </span>
                      <span className="flex-1 truncate text-sm">{entry.display_name || entry.username}</span>
                      <span className="text-sm font-semibold tabular-nums">{entry.score.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-4 text-center text-sm text-muted-foreground">
                  No scores yet
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
