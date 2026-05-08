'use client'

export function CurrencyDisplay({ coins, gems }: { coins: number; gems: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5">
        <svg className="h-4 w-4 text-coin" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="10" />
          <text x="12" y="16" textAnchor="middle" fontSize="10" fill="#08080c" fontWeight="bold">$</text>
        </svg>
        <span className="text-sm font-semibold tabular-nums">{coins.toLocaleString()}</span>
      </div>
      <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5">
        <svg className="h-4 w-4 text-gem" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="12,2 22,9 18,22 6,22 2,9" />
        </svg>
        <span className="text-sm font-semibold tabular-nums">{gems.toLocaleString()}</span>
      </div>
    </div>
  )
}
