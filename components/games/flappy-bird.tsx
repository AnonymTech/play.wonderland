'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { User } from '@/lib/db'

type Pipe = {
  x: number
  gapY: number
  passed: boolean
}

type Props = {
  user: User | null
  onScoreSubmit: (score: number) => void
}

const CANVAS_WIDTH = 400
const CANVAS_HEIGHT = 600
const BIRD_SIZE = 30
const PIPE_WIDTH = 60
const PIPE_GAP = 150
const GRAVITY = 0.5
const JUMP_FORCE = -9

export function FlappyBird({ onScoreSubmit }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle')
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)

  const gameRef = useRef({
    bird: { y: CANVAS_HEIGHT / 2, vy: 0 },
    pipes: [] as Pipe[],
    animationId: 0,
    frameCount: 0,
  })

  const startGame = useCallback(() => {
    const game = gameRef.current
    game.bird = { y: CANVAS_HEIGHT / 2, vy: 0 }
    game.pipes = []
    game.frameCount = 0
    setScore(0)
    setGameState('playing')
  }, [])

  const jump = useCallback(() => {
    if (gameState === 'idle') {
      startGame()
      return
    }
    if (gameState === 'playing') {
      gameRef.current.bird.vy = JUMP_FORCE
    }
  }, [gameState, startGame])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        jump()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [jump])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const game = gameRef.current

    function gameLoop() {
      if (gameState !== 'playing') return

      game.frameCount++

      // Update bird
      game.bird.vy += GRAVITY
      game.bird.y += game.bird.vy

      // Generate pipes
      if (game.frameCount % 100 === 0) {
        const gapY = Math.random() * (CANVAS_HEIGHT - PIPE_GAP - 100) + 50
        game.pipes.push({ x: CANVAS_WIDTH, gapY, passed: false })
      }

      // Update pipes
      game.pipes = game.pipes.filter(pipe => pipe.x > -PIPE_WIDTH)
      game.pipes.forEach(pipe => {
        pipe.x -= 3

        // Score
        if (!pipe.passed && pipe.x + PIPE_WIDTH < CANVAS_WIDTH / 4) {
          pipe.passed = true
          setScore(prev => prev + 1)
        }
      })

      // Collision detection
      const birdLeft = CANVAS_WIDTH / 4 - BIRD_SIZE / 2
      const birdRight = CANVAS_WIDTH / 4 + BIRD_SIZE / 2
      const birdTop = game.bird.y - BIRD_SIZE / 2
      const birdBottom = game.bird.y + BIRD_SIZE / 2

      // Ground/ceiling collision
      if (birdTop < 0 || birdBottom > CANVAS_HEIGHT) {
        setGameState('gameover')
        const finalScore = game.pipes.filter(p => p.passed).length
        setHighScore(prev => Math.max(prev, finalScore))
        onScoreSubmit(finalScore * 10)
        return
      }

      // Pipe collision
      for (const pipe of game.pipes) {
        if (birdRight > pipe.x && birdLeft < pipe.x + PIPE_WIDTH) {
          if (birdTop < pipe.gapY || birdBottom > pipe.gapY + PIPE_GAP) {
            setGameState('gameover')
            const finalScore = game.pipes.filter(p => p.passed).length
            setHighScore(prev => Math.max(prev, finalScore))
            onScoreSubmit(finalScore * 10)
            return
          }
        }
      }

      // Draw
      // Sky gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
      gradient.addColorStop(0, '#1a1a2e')
      gradient.addColorStop(1, '#16213e')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Stars
      ctx.fillStyle = '#fff'
      for (let i = 0; i < 50; i++) {
        const x = (i * 47 + game.frameCount * 0.2) % CANVAS_WIDTH
        const y = (i * 71) % CANVAS_HEIGHT
        ctx.beginPath()
        ctx.arc(x, y, 1, 0, Math.PI * 2)
        ctx.fill()
      }

      // Pipes
      game.pipes.forEach(pipe => {
        // Top pipe
        ctx.fillStyle = '#22c55e'
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.gapY)
        ctx.fillStyle = '#16a34a'
        ctx.fillRect(pipe.x - 5, pipe.gapY - 20, PIPE_WIDTH + 10, 20)

        // Bottom pipe
        ctx.fillStyle = '#22c55e'
        ctx.fillRect(pipe.x, pipe.gapY + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT - pipe.gapY - PIPE_GAP)
        ctx.fillStyle = '#16a34a'
        ctx.fillRect(pipe.x - 5, pipe.gapY + PIPE_GAP, PIPE_WIDTH + 10, 20)
      })

      // Bird
      const birdX = CANVAS_WIDTH / 4
      const rotation = Math.min(Math.max(game.bird.vy * 3, -30), 90) * Math.PI / 180

      ctx.save()
      ctx.translate(birdX, game.bird.y)
      ctx.rotate(rotation)

      // Body
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.ellipse(0, 0, BIRD_SIZE / 2, BIRD_SIZE / 2.5, 0, 0, Math.PI * 2)
      ctx.fill()

      // Wing
      ctx.fillStyle = '#f59e0b'
      ctx.beginPath()
      ctx.ellipse(-5, 5, 10, 6, -0.3, 0, Math.PI * 2)
      ctx.fill()

      // Eye
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(8, -5, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#000'
      ctx.beginPath()
      ctx.arc(10, -5, 3, 0, Math.PI * 2)
      ctx.fill()

      // Beak
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.moveTo(15, 0)
      ctx.lineTo(22, 3)
      ctx.lineTo(15, 6)
      ctx.closePath()
      ctx.fill()

      ctx.restore()

      game.animationId = requestAnimationFrame(gameLoop)
    }

    if (gameState === 'playing') {
      game.animationId = requestAnimationFrame(gameLoop)
    } else if (gameState === 'idle') {
      // Draw idle state
      const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
      gradient.addColorStop(0, '#1a1a2e')
      gradient.addColorStop(1, '#16213e')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Bird at center
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.ellipse(CANVAS_WIDTH / 4, CANVAS_HEIGHT / 2, BIRD_SIZE / 2, BIRD_SIZE / 2.5, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    return () => {
      cancelAnimationFrame(game.animationId)
    }
  }, [gameState, onScoreSubmit])

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onClick={jump}
        className="cursor-pointer rounded-lg border border-border"
      />

      {gameState === 'idle' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70">
          <h2 className="mb-4 text-2xl font-bold">Flappy Bird</h2>
          <p className="mb-6 text-muted-foreground">Press Space or Click to fly</p>
          <button
            onClick={startGame}
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Start Game
          </button>
        </div>
      )}

      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70">
          <h2 className="mb-2 text-2xl font-bold">Game Over!</h2>
          <p className="mb-1 text-4xl font-bold tabular-nums">{score}</p>
          <p className="mb-6 text-sm text-muted-foreground">High Score: {highScore}</p>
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
          <p className="text-lg font-bold tabular-nums">{score}</p>
        </div>
      )}
    </div>
  )
}
