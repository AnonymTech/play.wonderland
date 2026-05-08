'use client'

import { useState } from 'react'

const rarityColors: Record<string, { bg: string; border: string; text: string }> = {
  common: { bg: 'bg-muted-foreground/10', border: 'border-muted-foreground/30', text: 'text-muted-foreground' },
  rare: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' },
  epic: { bg: 'bg-gem/10', border: 'border-gem/30', text: 'text-gem' },
  legendary: { bg: 'bg-coin/10', border: 'border-coin/30', text: 'text-coin' },
}

type InventoryItemType = {
  id: number
  name: string
  description: string | null
  type: string
  rarity: string
  is_equipped: boolean
  purchased_at: Date
}

type Props = {
  item: InventoryItemType
  userId: number
}

export function InventoryItem({ item }: Props) {
  const [isEquipped, setIsEquipped] = useState(item.is_equipped)
  const [isLoading, setIsLoading] = useState(false)

  const rarity = rarityColors[item.rarity] || rarityColors.common

  async function toggleEquip() {
    setIsLoading(true)
    try {
      const res = await fetch('/api/inventory/equip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cosmeticId: item.id, equip: !isEquipped }),
      })

      if (res.ok) {
        setIsEquipped(!isEquipped)
      }
    } catch (error) {
      console.error('Equip toggle failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={`overflow-hidden rounded-xl border ${rarity.border} ${rarity.bg} ${isEquipped ? 'ring-2 ring-primary' : ''}`}>
      <div className="relative flex h-28 items-center justify-center bg-gradient-to-br from-secondary to-accent">
        <div className={`h-16 w-16 rounded-lg ${rarity.bg} ${rarity.border} border-2 flex items-center justify-center`}>
          <span className="text-2xl">
            {item.type === 'border' ? '🖼️' : item.type === 'effect' ? '✨' : '🎨'}
          </span>
        </div>
        <div className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${rarity.bg} ${rarity.text}`}>
          {item.rarity}
        </div>
        {isEquipped && (
          <div className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
            Equipped
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-semibold">{item.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {item.description}
        </p>
        
        <button
          onClick={toggleEquip}
          disabled={isLoading}
          className={`mt-4 w-full rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            isEquipped
              ? 'bg-secondary text-secondary-foreground hover:bg-accent'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {isLoading ? 'Loading...' : isEquipped ? 'Unequip' : 'Equip'}
        </button>
      </div>
    </div>
  )
}
