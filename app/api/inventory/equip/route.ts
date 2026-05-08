import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const user = await getSession()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { cosmeticId, equip } = await request.json()

    if (!cosmeticId || typeof equip !== 'boolean') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    // Verify user owns the cosmetic
    const owned = await sql`
      SELECT uc.*, c.type FROM user_cosmetics uc
      JOIN cosmetics c ON c.id = uc.cosmetic_id
      WHERE uc.user_id = ${user.id} AND uc.cosmetic_id = ${cosmeticId}
    `
    
    if (owned.length === 0) {
      return NextResponse.json({ error: 'Not owned' }, { status: 400 })
    }

    const cosmeticType = owned[0].type

    if (equip) {
      // Unequip other items of the same type
      await sql`
        UPDATE user_cosmetics uc
        SET is_equipped = false
        FROM cosmetics c
        WHERE uc.cosmetic_id = c.id 
        AND uc.user_id = ${user.id} 
        AND c.type = ${cosmeticType}
      `
    }

    // Update the equipped status
    await sql`
      UPDATE user_cosmetics
      SET is_equipped = ${equip}
      WHERE user_id = ${user.id} AND cosmetic_id = ${cosmeticId}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Equip error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
