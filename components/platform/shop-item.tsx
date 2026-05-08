'use client'

import { useState } from 'react'
import type { Cosmetic } from '@/lib/db'

const rarityColors: Record<string, { bg: string; border: string; text: string }> = {
  common: { bg: 'bg-muted-foreground/10', border: 'border-muted-foreground/30', text: 'text-muted-foreground' },
  rare: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' },
  epic: { bg: 'bg-gem/10', border: 'border-gem/30', text: 'text-gem' },
  legendary: { bg: 'bg-coin/10', border: 'border-coin/30', text: 'text-coin' },
}

type Props = {
  cosmetic: Cosmetic
  owned: boolean
  canAfford: boolean
  isLoggedIn: boolean
}

export function ShopItem({ cosmetic, owned, canAfford, isLoggedIn }: Props) {
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [purchaseSuccess, setPurchaseSuccess] = useState(false)

  const rarity = rarityColors[cosmetic.rarity] || rarityColors.common
  const useGems = cosmetic.price_gems > 0

  async function handlePurchase() {
    if (!isLoggedIn || owned || !canAfford) return

    setIsPurchasing(true)
    try {
      const res = await fetch('/api/shop/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cosmeticId: cosmetic.id }),
      })

      if (res.ok) {
        setPurchaseSuccess(true)
        setTimeout(() => window.location.reload(), 1000)
      }
    } catch (error) {
      console.error('Purchase failed:', error)
    } finally {
      setIsPurchasing(false)
    }
  }

  return (
    <div className={`overflow-hidden rounded-xl border ${rarity.border} ${rarity.bg}`}>
      <div className="relative flex h-32 items-center justify-center bg-gradient-to-br from-secondary to-accent">
        <div className={`h-20 w-20 rounded-lg ${rarity.bg} ${rarity.border} border-2 flex items-center justify-center`}>
          <span className="text-3xl">
            {cosmetic.type === 'border' ? '🖼️' : cosmetic.type === 'effect' ? '✨' : '🎨'}
          </span>
        </div>
        <div className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${rarity.bg} ${rarity.text}`}>
          {cosmetic.rarity}
        </div>
        {owned && (
          <div className="absolute left-2 top-2 rounded-full bg-success px-2 py-0.5 text-xs font-medium text-white">
            Owned
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-semibold">{cosmetic.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {cosmetic.description}
        </p>
        
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {useGems ? (
              <>
                <svg className="h-4 w-4 text-gem" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12,2 22,9 18,22 6,22 2,9" />
                </svg>
                <span className="font-semibold text-gem">{cosmetic.price_gems}</span>
              </>
            ) : (
              <>
                <svg className="h-4 w-4 text-coin" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="10" />
                </svg>
                <span className="font-semibold text-coin">{cosmetic.price_coins}</span>
              </>
            )}
          </div>
          
          <button
            onClick={handlePurchase}
            disabled={!isLoggedIn || owned || !canAfford || isPurchasing || purchaseSuccess}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              purchaseSuccess
                ? 'bg-success text-white'
                : owned
                ? 'cursor-not-allowed bg-muted text-muted-foreground'
                : canAfford
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'cursor-not-allowed bg-muted text-muted-foreground'
            }`}
          >
            {purchaseSuccess ? 'Purchased!' : owned ? 'Owned' : isPurchasing ? 'Buying...' : !canAfford ? 'Not enough' : 'Buy'}
          </button>
        </div>
      </div>
    </div>
  )
}
