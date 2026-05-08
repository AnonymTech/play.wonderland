'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Game, User } from '@/lib/db'
import { DoodleJump } from './doodle-jump'
import { Wordle } from './wordle'
import { CookieClicker } from './cookie-clicker'
import { Minesweeper } from './minesweeper'
import { Snake } from './snake'
import { Game2048 } from './game-2048'
import { FlappyBird } from './flappy-bird'

type HighScore = {
  score: number
  created_at: Date
  username: string
  display_name: string | null
}

type Props = {
  game: Game
  user: User | null
  highScores: HighScore[]
  userBestScore: number
}

const gameComponents: Record<string, React.ComponentType<{ user: User | null; onScoreSubmit: (score: number) => void }>> = {
  'doodle-jump': DoodleJump,
  'wordle': Wordle,
  'cookie-clicker': CookieClicker,
  'minesweeper': Minesweeper,
  'snake': Snake,
  '2048': Game2048,
  'flappy-bird': FlappyBird,
}

export function GameWrapper({ game, user, highScores, userBestScore }: Props) {
  const [currentScore, setCurrentScore] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const GameComponent = gameComponents[game.slug]

  async function handleScoreSubmit(score: number) {
    setCurrentScore(score)
    
    if (!user) return
    
    setIsSubmitting(true)
    try {
      await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: game.id, score }),
      })
      setSubmitted(true)
    } catch (error) {
      console.error('Failed to submit score:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr,320px]">
      <div>
        <div className="mb-4 flex items-center gap-4">
          <Link href="/games" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Games
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border p-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold">{game.name}</h1>
                <p className="text-sm text-muted-foreground">{game.description}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Current Score</p>
                <p className="text-2xl font-bold tabular-nums">{currentScore.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="aspect-[4/3] bg-background">
            {GameComponent ? (
              <GameComponent user={user} onScoreSubmit={handleScoreSubmit} />
            ) : (
              <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">Game coming soon...</p>
              </div>
            )}
          </div>

          {!user && (
            <div className="border-t border-border bg-secondary/50 p-4">
              <p className="text-center text-sm text-muted-foreground">
                <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
                {' '}to save your scores and compete on the leaderboard!
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {user && (
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-3 font-semibold">Your Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-xs text-muted-foreground">Best Score</p>
                <p className="text-lg font-bold tabular-nums">{userBestScore.toLocaleString()}</p>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-lg font-bold">
                  {isSubmitting ? 'Saving...' : submitted ? 'Saved!' : 'Playing'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 font-semibold">Top 10 Leaderboard</h3>
          {highScores.length > 0 ? (
            <div className="space-y-2">
              {highScores.map((entry, index) => (
                <div key={index} className="flex items-center gap-3 rounded-lg bg-secondary p-2">
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    index === 0 ? 'bg-coin text-background' :
                    index === 1 ? 'bg-muted-foreground text-background' :
                    index === 2 ? 'bg-warning/80 text-background' :
                    'bg-accent text-foreground'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {entry.display_name || entry.username}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">
                    {entry.score.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-muted-foreground">
              No scores yet. Be the first!
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="mb-3 font-semibold">How to Play</h3>
          <div className="text-sm text-muted-foreground">
            {game.slug === 'doodle-jump' && (
              <p>Use left and right arrow keys or A/D to move. Jump on platforms to go higher!</p>
            )}
            {game.slug === 'wordle' && (
              <p>Guess the 5-letter word in 6 tries. Green = correct, Yellow = wrong position, Gray = not in word.</p>
            )}
            {game.slug === 'cookie-clicker' && (
              <p>Click the cookie to earn cookies. Buy upgrades to earn more!</p>
            )}
            {game.slug === 'minesweeper' && (
              <p>Left click to reveal, right click to flag. Clear all non-mine squares to win!</p>
            )}
            {game.slug === 'snake' && (
              <p>Use arrow keys to move. Eat food to grow, but don&apos;t hit walls or yourself!</p>
            )}
            {game.slug === '2048' && (
              <p>Use arrow keys to slide tiles. Merge same numbers to reach 2048!</p>
            )}
            {game.slug === 'flappy-bird' && (
              <p>Press Space or click to flap. Navigate through the pipes!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
