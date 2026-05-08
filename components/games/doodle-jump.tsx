'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { User } from '@/lib/db'

type Platform = {
  x: number
  y: number
  width: number
  type: 'normal' | 'moving' | 'breaking'
  broken?: boolean
  direction?: number
}

type Props = {
  user: User | null
  onScoreSubmit: (score: number) => void
}

export function DoodleJump({ onScoreSubmit }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle')
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)

  const gameRef = useRef({
    player: { x: 0, y: 0, vy: 0, vx: 0, width: 40, height: 50 },
    platforms: [] as Platform[],
    cameraY: 0,
    keys: { left: false, right: false },
    animationId: 0,
  })

  const generatePlatforms = useCallback((startY: number, count: number): Platform[] => {
    const platforms: Platform[] = []
    for (let i = 0; i < count; i++) {
      const y = startY - i * 80 - Math.random() * 40
      const type = Math.random() < 0.1 ? 'moving' : Math.random() < 0.15 ? 'breaking' : 'normal'
      platforms.push({
        x: Math.random() * 320,
        y,
        width: 70,
        type,
        direction: type === 'moving' ? (Math.random() < 0.5 ? 1 : -1) : undefined,
      })
    }
    return platforms
  }, [])

  const startGame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const game = gameRef.current
    game.player = { x: canvas.width / 2 - 20, y: canvas.height - 100, vy: 0, vx: 0, width: 40, height: 50 }
    game.platforms = [
      { x: canvas.width / 2 - 35, y: canvas.height - 50, width: 70, type: 'normal' },
      ...generatePlatforms(canvas.height - 100, 10),
    ]
    game.cameraY = 0
    
    setGameState('playing')
    setScore(0)
  }, [generatePlatforms])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const game = gameRef.current
    const gravity = 0.4
    const jumpForce = -12
    const moveSpeed = 6

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') game.keys.left = true
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') game.keys.right = true
    }

    function handleKeyUp(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') game.keys.left = false
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') game.keys.right = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    function gameLoop() {
      if (gameState !== 'playing') return

      // Update player velocity
      if (game.keys.left) game.player.vx = -moveSpeed
      else if (game.keys.right) game.player.vx = moveSpeed
      else game.player.vx *= 0.9

      game.player.vy += gravity
      game.player.x += game.player.vx
      game.player.y += game.player.vy

      // Screen wrap
      if (game.player.x < -game.player.width) game.player.x = canvas.width
      if (game.player.x > canvas.width) game.player.x = -game.player.width

      // Update platforms
      game.platforms.forEach(platform => {
        if (platform.type === 'moving' && platform.direction) {
          platform.x += platform.direction * 2
          if (platform.x <= 0 || platform.x >= canvas.width - platform.width) {
            platform.direction *= -1
          }
        }
      })

      // Platform collision (only when falling)
      if (game.player.vy > 0) {
        game.platforms.forEach(platform => {
          if (platform.broken) return
          
          const playerBottom = game.player.y + game.player.height
          const playerLeft = game.player.x
          const playerRight = game.player.x + game.player.width

          if (
            playerBottom >= platform.y &&
            playerBottom <= platform.y + 15 &&
            playerRight > platform.x &&
            playerLeft < platform.x + platform.width
          ) {
            if (platform.type === 'breaking') {
              platform.broken = true
            } else {
              game.player.vy = jumpForce
              game.player.y = platform.y - game.player.height
            }
          }
        })
      }

      // Camera movement
      const playerScreenY = game.player.y - game.cameraY
      if (playerScreenY < canvas.height * 0.4) {
        const diff = canvas.height * 0.4 - playerScreenY
        game.cameraY -= diff
        setScore(prev => {
          const newScore = Math.max(prev, Math.floor(-game.cameraY / 10))
          return newScore
        })

        // Generate new platforms
        const topPlatformY = Math.min(...game.platforms.map(p => p.y))
        if (topPlatformY > game.cameraY - 200) {
          game.platforms.push(...generatePlatforms(topPlatformY - 100, 5))
        }

        // Remove platforms below screen
        game.platforms = game.platforms.filter(p => p.y < game.cameraY + canvas.height + 100)
      }

      // Game over check
      if (game.player.y - game.cameraY > canvas.height) {
        setGameState('gameover')
        const finalScore = Math.floor(-game.cameraY / 10)
        setScore(finalScore)
        setHighScore(prev => Math.max(prev, finalScore))
        onScoreSubmit(finalScore)
        return
      }

      // Draw
      ctx.fillStyle = '#08080c'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw platforms
      game.platforms.forEach(platform => {
        if (platform.broken) return
        
        const y = platform.y - game.cameraY
        if (y < -20 || y > canvas.height + 20) return

        ctx.fillStyle = platform.type === 'normal' ? '#6366f1' : 
                        platform.type === 'moving' ? '#a855f7' : '#ef4444'
        ctx.beginPath()
        ctx.roundRect(platform.x, y, platform.width, 12, 6)
        ctx.fill()
      })

      // Draw player
      const playerY = game.player.y - game.cameraY
      ctx.fillStyle = '#22c55e'
      ctx.beginPath()
      ctx.roundRect(game.player.x, playerY, game.player.width, game.player.height, 8)
      ctx.fill()

      // Eyes
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(game.player.x + 12, playerY + 15, 6, 0, Math.PI * 2)
      ctx.arc(game.player.x + 28, playerY + 15, 6, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#000'
      ctx.beginPath()
      ctx.arc(game.player.x + 12 + (game.player.vx > 0 ? 2 : game.player.vx < 0 ? -2 : 0), playerY + 15, 3, 0, Math.PI * 2)
      ctx.arc(game.player.x + 28 + (game.player.vx > 0 ? 2 : game.player.vx < 0 ? -2 : 0), playerY + 15, 3, 0, Math.PI * 2)
      ctx.fill()

      game.animationId = requestAnimationFrame(gameLoop)
    }

    if (gameState === 'playing') {
      game.animationId = requestAnimationFrame(gameLoop)
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      cancelAnimationFrame(game.animationId)
    }
  }, [gameState, generatePlatforms, onScoreSubmit])

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        width={400}
        height={600}
        className="rounded-lg border border-border"
      />

      {gameState === 'idle' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90">
          <h2 className="mb-4 text-2xl font-bold">Doodle Jump</h2>
          <p className="mb-6 text-muted-foreground">Use arrow keys or A/D to move</p>
          <button
            onClick={startGame}
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Start Game
          </button>
        </div>
      )}

      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90">
          <h2 className="mb-2 text-2xl font-bold">Game Over!</h2>
          <p className="mb-1 text-4xl font-bold tabular-nums">{score.toLocaleString()}</p>
          <p className="mb-6 text-sm text-muted-foreground">High Score: {highScore.toLocaleString()}</p>
          <button
            onClick={startGame}
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Play Again
          </button>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="absolute left-4 top-4 rounded-lg bg-background/80 px-3 py-1.5">
          <p className="text-lg font-bold tabular-nums">{score.toLocaleString()}</p>
        </div>
      )}
    </div>
  )
}
