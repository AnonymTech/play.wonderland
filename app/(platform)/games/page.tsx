import { sql } from '@/lib/db'
import { GameCard } from '@/components/platform/game-card'
import type { Game } from '@/lib/db'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Games',
  description: 'Browse and play our collection of classic arcade games.',
}

async function getGames(): Promise<Game[]> {
  const games = await sql`SELECT * FROM games WHERE is_active = true ORDER BY name`
  return games as Game[]
}

export default async function GamesPage() {
  const games = await getGames()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Games</h1>
        <p className="mt-2 text-muted-foreground">
          Choose a game and start playing. Earn coins and compete on the leaderboards!
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <button className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          All Games
        </button>
        <button className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent">
          Arcade
        </button>
        <button className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent">
          Puzzle
        </button>
        <button className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent">
          Idle
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {games.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">No games available yet. Check back soon!</p>
        </div>
      )}
    </div>
  )
}
