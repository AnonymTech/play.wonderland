import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { InventoryItem } from '@/components/platform/inventory-item'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Inventory',
  description: 'View your owned cosmetics.',
}

async function getUserInventory(userId: number) {
  const items = await sql`
    SELECT c.*, uc.is_equipped, uc.purchased_at
    FROM user_cosmetics uc
    JOIN cosmetics c ON c.id = uc.cosmetic_id
    WHERE uc.user_id = ${userId}
    ORDER BY uc.purchased_at DESC
  `
  return items
}

export default async function InventoryPage() {
  const user = await getSession()
  
  if (!user) {
    redirect('/login')
  }

  const inventory = await getUserInventory(user.id)

  const groupedInventory = inventory.reduce((acc, item) => {
    const type = item.type
    if (!acc[type]) acc[type] = []
    acc[type].push(item)
    return acc
  }, {} as Record<string, typeof inventory>)

  const typeLabels: Record<string, string> = {
    border: 'Profile Borders',
    effect: 'Special Effects',
    background: 'Backgrounds',
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
        <p className="mt-2 text-muted-foreground">
          Your owned cosmetics. Equip them to customize your profile!
        </p>
      </div>

      {inventory.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <p className="mb-4 text-muted-foreground">You don&apos;t own any cosmetics yet.</p>
          <a
            href="/shop"
            className="inline-block rounded-lg bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Visit the Shop
          </a>
        </div>
      ) : (
        Object.entries(groupedInventory).map(([type, items]) => (
          <section key={type} className="mb-12">
            <h2 className="mb-4 text-xl font-semibold">{typeLabels[type] || type}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map(item => (
                <InventoryItem key={item.id} item={item} userId={user.id} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
