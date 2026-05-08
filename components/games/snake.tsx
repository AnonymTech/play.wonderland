'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { User } from '@/lib/db'

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
type Point = { x: number; y: number }

type Props = {
  user: User | null
  onScoreSubmit: (score: number) => void
}

const GRID_SIZE = 20
const CELL_SIZE = 20
const INITIAL_SPEED = 150

export function Snake({ onScoreSubmit }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle')
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)

  const gameRef = useRef({
    snake: [{ x: 10, y: 10 }] as Point[],
    direction: 'RIGHT' as Direction,
    nextDirection: 'RIGHT' as Direction,
    food: { x: 15, y: 10 } as Point,
    speed: INITIAL_SPEED,
    intervalId: null as NodeJS.Timeout | null,
  })

  const generateFood = useCallback((): Point => {
    const game = gameRef.current
    let food: Point
    do {
      food = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
    } while (game.snake.some(s => s.x === food.x && s.y === food.y))
    return food
  }, [])

  const startGame = useCallback(() => {
    const game = gameRef.current
    game.snake = [{ x: 10, y: 10 }]
    game.direction = 'RIGHT'
    game.nextDirection = 'RIGHT'
    game.food = generateFood()
    game.speed = INITIAL_SPEED
    setScore(0)
    setGameState('playing')
  }, [generateFood])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const game = gameRef.current

    // Clear
    ctx.fillStyle = '#08080c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = '#1e1e28'
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, canvas.height)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(canvas.width, i * CELL_SIZE)
      ctx.stroke()
    }

    // Draw food
    ctx.fillStyle = '#ef4444'
    ctx.beginPath()
    ctx.arc(
      game.food.x * CELL_SIZE + CELL_SIZE / 2,
      game.food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2
    )
    ctx.fill()

    // Draw snake
    game.snake.forEach((segment, index) => {
      const isHead = index === 0
      ctx.fillStyle = isHead ? '#22c55e' : '#16a34a'
      ctx.beginPath()
      ctx.roundRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2,
        4
      )
      ctx.fill()

      // Draw eyes on head
      if (isHead) {
        ctx.fillStyle = '#fff'
        const eyeOffset = CELL_SIZE / 4
        const eyeSize = 3
        if (game.direction === 'RIGHT') {
          ctx.beginPath()
          ctx.arc(segment.x * CELL_SIZE + CELL_SIZE - eyeOffset, segment.y * CELL_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.arc(segment.x * CELL_SIZE + CELL_SIZE - eyeOffset, segment.y * CELL_SIZE + CELL_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.fill()
        } else if (game.direction === 'LEFT') {
          ctx.beginPath()
          ctx.arc(segment.x * CELL_SIZE + eyeOffset, segment.y * CELL_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.arc(segment.x * CELL_SIZE + eyeOffset, segment.y * CELL_SIZE + CELL_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.fill()
        } else if (game.direction === 'UP') {
          ctx.beginPath()
          ctx.arc(segment.x * CELL_SIZE + eyeOffset, segment.y * CELL_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.arc(segment.x * CELL_SIZE + CELL_SIZE - eyeOffset, segment.y * CELL_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.arc(segment.x * CELL_SIZE + eyeOffset, segment.y * CELL_SIZE + CELL_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.arc(segment.x * CELL_SIZE + CELL_SIZE - eyeOffset, segment.y * CELL_SIZE + CELL_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    })
  }, [])

  const gameLoop = useCallback(() => {
    const game = gameRef.current

    // Update direction
    game.direction = game.nextDirection

    // Move snake
    const head = { ...game.snake[0] }
    switch (game.direction) {
      case 'UP': head.y--; break
      case 'DOWN': head.y++; break
      case 'LEFT': head.x--; break
      case 'RIGHT': head.x++; break
    }

    // Check wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      setGameState('gameover')
      const finalScore = game.snake.length - 1
      setHighScore(prev => Math.max(prev, finalScore))
      onScoreSubmit(finalScore * 10)
      return
    }

    // Check self collision
    if (game.snake.some(s => s.x === head.x && s.y === head.y)) {
      setGameState('gameover')
      const finalScore = game.snake.length - 1
      setHighScore(prev => Math.max(prev, finalScore))
      onScoreSubmit(finalScore * 10)
      return
    }

    game.snake.unshift(head)

    // Check food collision
    if (head.x === game.food.x && head.y === game.food.y) {
      game.food = generateFood()
      setScore(game.snake.length - 1)
      // Speed up slightly
      game.speed = Math.max(50, game.speed - 2)
    } else {
      game.snake.pop()
    }

    draw()
  }, [draw, generateFood, onScoreSubmit])

  useEffect(() => {
    const game = gameRef.current

    function handleKeyDown(e: KeyboardEvent) {
      if (gameState !== 'playing') return

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (game.direction !== 'DOWN') game.nextDirection = 'UP'
          break
        case 'ArrowDown':
        case 's':
        case 'S':
          if (game.direction !== 'UP') game.nextDirection = 'DOWN'
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (game.direction !== 'RIGHT') game.nextDirection = 'LEFT'
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (game.direction !== 'LEFT') game.nextDirection = 'RIGHT'
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [gameState])

  useEffect(() => {
    if (gameState === 'playing') {
      const game = gameRef.current
      game.intervalId = setInterval(gameLoop, game.speed)
      draw()
      return () => {
        if (game.intervalId) clearInterval(game.intervalId)
      }
    }
  }, [gameState, gameLoop, draw])

  // Restart interval when speed changes
  useEffect(() => {
    if (gameState === 'playing') {
      const game = gameRef.current
      if (game.intervalId) clearInterval(game.intervalId)
      game.intervalId = setInterval(gameLoop, game.speed)
    }
  }, [gameState, gameLoop])

  useEffect(() => {
    draw()
  }, [draw])

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        className="rounded-lg border border-border"
      />

      {gameState === 'idle' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90">
          <h2 className="mb-4 text-2xl font-bold">Snake</h2>
          <p className="mb-6 text-muted-foreground">Use arrow keys or WASD to move</p>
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
          <p className="text-lg font-bold tabular-nums">Score: {score}</p>
        </div>
      )}
    </div>
  )
}
