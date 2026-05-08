import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { GameWrapper } from '@/components/games/game-wrapper'
import type { Game } from '@/lib/db'
import type { Metadata } from 'next'

async function getGame(slug: string): Promise<Game | null> {
  const games = await sql`SELECT * FROM games WHERE slug = ${slug} AND is_active = true`
  return (games[0] as Game) || null
}

async function getHighScores(gameId: number, limit = 10) {
  const scores = await sql`
    SELECT s.score, s.created_at, u.username, u.display_name
    FROM scores s
    JOIN users u ON u.id = s.user_id
    WHERE s.game_id = ${gameId}
    ORDER BY s.score DESC
    LIMIT ${limit}
  `
  return scores
}

async function getUserBestScore(gameId: number, userId: number) {
  const scores = await sql`
    SELECT MAX(score) as best_score
    FROM scores
    WHERE game_id = ${gameId} AND user_id = ${userId}
  `
  return scores[0]?.best_score || 0
}

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const game = await getGame(slug)
  if (!game) return { title: 'Game Not Found' }
  return {
    title: game.name,
    description: game.description || `Play ${game.name} on Wonderland`,
  }
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params
  const game = await getGame(slug)
  
  if (!game) {
    notFound()
  }

  const user = await getSession()
  const highScores = await getHighScores(game.id)
  const userBestScore = user ? await getUserBestScore(game.id, user.id) : 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <GameWrapper 
        game={game} 
        user={user} 
        highScores={highScores}
        userBestScore={userBestScore}
      />
    </div>
  )
}
