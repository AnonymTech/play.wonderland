import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const user = await getSession()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { cosmeticId } = await request.json()

    if (!cosmeticId) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    // Get cosmetic details
    const cosmetics = await sql`SELECT * FROM cosmetics WHERE id = ${cosmeticId} AND is_active = true`
    const cosmetic = cosmetics[0]

    if (!cosmetic) {
      return NextResponse.json({ error: 'Cosmetic not found' }, { status: 404 })
    }

    // Check if already owned
    const owned = await sql`SELECT id FROM user_cosmetics WHERE user_id = ${user.id} AND cosmetic_id = ${cosmeticId}`
    if (owned.length > 0) {
      return NextResponse.json({ error: 'Already owned' }, { status: 400 })
    }

    // Check if user can afford
    const useGems = cosmetic.price_gems > 0
    if (useGems && user.gems < cosmetic.price_gems) {
      return NextResponse.json({ error: 'Not enough gems' }, { status: 400 })
    }
    if (!useGems && user.coins < cosmetic.price_coins) {
      return NextResponse.json({ error: 'Not enough coins' }, { status: 400 })
    }

    // Deduct currency
    if (useGems) {
      await sql`UPDATE users SET gems = gems - ${cosmetic.price_gems} WHERE id = ${user.id}`
    } else {
      await sql`UPDATE users SET coins = coins - ${cosmetic.price_coins} WHERE id = ${user.id}`
    }

    // Add to user's inventory
    await sql`INSERT INTO user_cosmetics (user_id, cosmetic_id) VALUES (${user.id}, ${cosmeticId})`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Purchase error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
