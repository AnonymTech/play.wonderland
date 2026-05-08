import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { ShopItem } from '@/components/platform/shop-item'
import type { Cosmetic } from '@/lib/db'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Purchase cosmetics to customize your profile.',
}

async function getCosmetics(): Promise<Cosmetic[]> {
  const cosmetics = await sql`SELECT * FROM cosmetics WHERE is_active = true ORDER BY type, price_coins, price_gems`
  return cosmetics as Cosmetic[]
}

async function getUserCosmetics(userId: number): Promise<number[]> {
  const owned = await sql`SELECT cosmetic_id FROM user_cosmetics WHERE user_id = ${userId}`
  return owned.map(o => o.cosmetic_id)
}

export default async function ShopPage() {
  const user = await getSession()
  const cosmetics = await getCosmetics()
  const ownedIds = user ? await getUserCosmetics(user.id) : []

  const groupedCosmetics = cosmetics.reduce((acc, cosmetic) => {
    const type = cosmetic.type
    if (!acc[type]) acc[type] = []
    acc[type].push(cosmetic)
    return acc
  }, {} as Record<string, Cosmetic[]>)

  const typeLabels: Record<string, string> = {
    border: 'Profile Borders',
    effect: 'Special Effects',
    background: 'Backgrounds',
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Shop</h1>
          <p className="mt-2 text-muted-foreground">
            Customize your profile with unique cosmetics.
          </p>
        </div>
        
        {user && (
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-card px-4 py-2 text-center">
              <p className="text-xs text-muted-foreground">Coins</p>
              <p className="text-xl font-bold text-coin">{user.coins.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-card px-4 py-2 text-center">
              <p className="text-xs text-muted-foreground">Gems</p>
              <p className="text-xl font-bold text-gem">{user.gems.toLocaleString()}</p>
            </div>
          </div>
        )}
      </div>

      {!user && (
        <div className="mb-8 rounded-xl border border-primary/50 bg-primary/10 p-4">
          <p className="text-center">
            <a href="/login" className="font-medium text-primary hover:underline">Sign in</a>
            {' '}to purchase cosmetics and customize your profile!
          </p>
        </div>
      )}

      {Object.entries(groupedCosmetics).map(([type, items]) => (
        <section key={type} className="mb-12">
          <h2 className="mb-4 text-xl font-semibold">{typeLabels[type] || type}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map(cosmetic => (
              <ShopItem
                key={cosmetic.id}
                cosmetic={cosmetic}
                owned={ownedIds.includes(cosmetic.id)}
                canAfford={user ? (
                  cosmetic.price_gems > 0 
                    ? user.gems >= cosmetic.price_gems 
                    : user.coins >= cosmetic.price_coins
                ) : false}
                isLoggedIn={!!user}
              />
            ))}
          </div>
        </section>
      ))}

      {cosmetics.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <p className="text-muted-foreground">No cosmetics available yet. Check back soon!</p>
        </div>
      )}
    </div>
  )
}
