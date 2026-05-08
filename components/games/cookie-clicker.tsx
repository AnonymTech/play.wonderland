'use client'

import { useState, useEffect, useRef } from 'react'
import type { User } from '@/lib/db'

type Upgrade = {
  id: string
  name: string
  description: string
  baseCost: number
  cps: number
  count: number
}

type Props = {
  user: User | null
  onScoreSubmit: (score: number) => void
}

export function CookieClicker({ onScoreSubmit }: Props) {
  const [cookies, setCookies] = useState(0)
  const [totalCookies, setTotalCookies] = useState(0)
  const [clickPower, setClickPower] = useState(1)
  const [cps, setCps] = useState(0)
  const [clicks, setClicks] = useState<{ id: number; x: number; y: number }[]>([])
  const [upgrades, setUpgrades] = useState<Upgrade[]>([
    { id: 'cursor', name: 'Cursor', description: 'Auto clicks once every 10 seconds', baseCost: 15, cps: 0.1, count: 0 },
    { id: 'grandma', name: 'Grandma', description: 'A nice grandma to bake cookies', baseCost: 100, cps: 1, count: 0 },
    { id: 'farm', name: 'Farm', description: 'Grows cookie plants', baseCost: 1100, cps: 8, count: 0 },
    { id: 'factory', name: 'Factory', description: 'Produces cookies industrially', baseCost: 12000, cps: 47, count: 0 },
    { id: 'mine', name: 'Mine', description: 'Mines cookie dough', baseCost: 130000, cps: 260, count: 0 },
  ])

  const cookieRef = useRef<HTMLButtonElement>(null)
  const lastSubmitRef = useRef(0)

  const getUpgradeCost = (upgrade: Upgrade) => 
    Math.floor(upgrade.baseCost * Math.pow(1.15, upgrade.count))

  const buyUpgrade = (upgradeId: string) => {
    setUpgrades(prev => prev.map(u => {
      if (u.id !== upgradeId) return u
      const cost = getUpgradeCost(u)
      if (cookies < cost) return u
      setCookies(c => c - cost)
      setCps(c => c + u.cps)
      return { ...u, count: u.count + 1 }
    }))
  }

  const handleCookieClick = (e: React.MouseEvent) => {
    const rect = cookieRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = Date.now()

    setClicks(prev => [...prev, { id, x, y }])
    setCookies(c => c + clickPower)
    setTotalCookies(t => t + clickPower)

    setTimeout(() => {
      setClicks(prev => prev.filter(c => c.id !== id))
    }, 1000)
  }

  // CPS tick
  useEffect(() => {
    const interval = setInterval(() => {
      if (cps > 0) {
        setCookies(c => c + cps / 10)
        setTotalCookies(t => t + cps / 10)
      }
    }, 100)
    return () => clearInterval(interval)
  }, [cps])

  // Submit score periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const score = Math.floor(totalCookies)
      if (score > lastSubmitRef.current + 100) {
        onScoreSubmit(score)
        lastSubmitRef.current = score
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [totalCookies, onScoreSubmit])

  // Click power upgrades based on total cookies
  useEffect(() => {
    if (totalCookies >= 1000000) setClickPower(100)
    else if (totalCookies >= 100000) setClickPower(50)
    else if (totalCookies >= 10000) setClickPower(10)
    else if (totalCookies >= 1000) setClickPower(5)
    else if (totalCookies >= 100) setClickPower(2)
  }, [totalCookies])

  const formatNumber = (n: number): string => {
    if (n >= 1000000000) return (n / 1000000000).toFixed(1) + 'B'
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
    return Math.floor(n).toString()
  }

  return (
    <div className="flex h-full">
      <div className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="mb-4 text-center">
          <p className="text-4xl font-bold tabular-nums">{formatNumber(cookies)}</p>
          <p className="text-sm text-muted-foreground">cookies</p>
          <p className="mt-1 text-xs text-muted-foreground">
            per second: {cps.toFixed(1)} | per click: {clickPower}
          </p>
        </div>

        <button
          ref={cookieRef}
          onClick={handleCookieClick}
          className="relative h-48 w-48 select-none transition-transform active:scale-95"
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-44 w-44 rounded-full bg-amber-700 shadow-lg">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-700">
                <span className="text-8xl">🍪</span>
              </div>
            </div>
          </div>

          {clicks.map(click => (
            <span
              key={click.id}
              className="pointer-events-none absolute animate-bounce text-xl font-bold text-coin"
              style={{
                left: click.x,
                top: click.y,
                animation: 'float-up 1s ease-out forwards',
              }}
            >
              +{clickPower}
            </span>
          ))}
        </button>

        <p className="mt-4 text-xs text-muted-foreground">
          Total: {formatNumber(totalCookies)} cookies baked
        </p>
      </div>

      <div className="w-64 border-l border-border bg-card/50 p-4">
        <h3 className="mb-4 font-semibold">Upgrades</h3>
        <div className="space-y-2">
          {upgrades.map(upgrade => {
            const cost = getUpgradeCost(upgrade)
            const canAfford = cookies >= cost

            return (
              <button
                key={upgrade.id}
                onClick={() => buyUpgrade(upgrade.id)}
                disabled={!canAfford}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  canAfford
                    ? 'border-primary/50 bg-primary/10 hover:bg-primary/20'
                    : 'border-border bg-secondary/50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{upgrade.name}</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs tabular-nums">
                    x{upgrade.count}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {upgrade.description}
                </p>
                <p className="mt-2 text-sm font-semibold text-coin">
                  {formatNumber(cost)} cookies
                </p>
              </button>
            )
          })}
        </div>
      </div>

      <style jsx>{`
        @keyframes float-up {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(-50px);
          }
        }
      `}</style>
    </div>
  )
}
