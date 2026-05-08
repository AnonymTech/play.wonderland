import Link from 'next/link'
import type { Game } from '@/lib/db'

const gameIcons: Record<string, string> = {
  'doodle-jump': '🚀',
  'wordle': '📝',
  'cookie-clicker': '🍪',
  'minesweeper': '💣',
  'snake': '🐍',
  '2048': '🔢',
  'flappy-bird': '🐦',
}

const categoryColors: Record<string, string> = {
  arcade: 'bg-primary/20 text-primary',
  puzzle: 'bg-gem/20 text-gem',
  idle: 'bg-coin/20 text-coin',
}

export function GameCard({ game }: { game: Game }) {
  const icon = gameIcons[game.slug] || '🎮'
  const categoryClass = categoryColors[game.category || 'arcade'] || categoryColors.arcade

  return (
    <Link href={`/games/${game.slug}`} className="game-card group">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-secondary to-accent">
          <span className="text-6xl transition-transform group-hover:scale-110">{icon}</span>
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
        </div>
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">{game.name}</h3>
            {game.category && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${categoryClass}`}>
                {game.category}
              </span>
            )}
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {game.description}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Play Now
            </div>
            <svg className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  )
}
