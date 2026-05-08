import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const user = await getSession()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { gameId, score, metadata } = await request.json()

    if (!gameId || typeof score !== 'number') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    await sql`
      INSERT INTO scores (user_id, game_id, score, metadata)
      VALUES (${user.id}, ${gameId}, ${score}, ${metadata ? JSON.stringify(metadata) : null})
    `

    // Award coins based on score (simple formula)
    const coinsEarned = Math.floor(score / 100)
    if (coinsEarned > 0) {
      await sql`
        UPDATE users SET coins = coins + ${coinsEarned} WHERE id = ${user.id}
      `
    }

    return NextResponse.json({ success: true, coinsEarned })
  } catch (error) {
    console.error('Score submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
