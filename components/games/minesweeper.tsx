'use client'

import { useState, useCallback, useEffect } from 'react'
import type { User } from '@/lib/db'

type Cell = {
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  neighborMines: number
}

type Props = {
  user: User | null
  onScoreSubmit: (score: number) => void
}

const GRID_SIZE = 10
const MINE_COUNT = 15

export function Minesweeper({ onScoreSubmit }: Props) {
  const [grid, setGrid] = useState<Cell[][]>([])
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle')
  const [flagCount, setFlagCount] = useState(0)
  const [startTime, setStartTime] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)

  const initGrid = useCallback(() => {
    const newGrid: Cell[][] = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => ({
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0,
      }))
    )

    // Place mines
    let minesPlaced = 0
    while (minesPlaced < MINE_COUNT) {
      const x = Math.floor(Math.random() * GRID_SIZE)
      const y = Math.floor(Math.random() * GRID_SIZE)
      if (!newGrid[y][x].isMine) {
        newGrid[y][x].isMine = true
        minesPlaced++
      }
    }

    // Calculate neighbor mines
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (newGrid[y][x].isMine) continue
        let count = 0
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = y + dy
            const nx = x + dx
            if (ny >= 0 && ny < GRID_SIZE && nx >= 0 && nx < GRID_SIZE) {
              if (newGrid[ny][nx].isMine) count++
            }
          }
        }
        newGrid[y][x].neighborMines = count
      }
    }

    setGrid(newGrid)
    setGameState('idle')
    setFlagCount(0)
    setElapsedTime(0)
  }, [])

  useEffect(() => {
    initGrid()
  }, [initGrid])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (gameState === 'playing') {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [gameState, startTime])

  const revealCell = useCallback((x: number, y: number, currentGrid: Cell[][]): Cell[][] => {
    if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return currentGrid
    if (currentGrid[y][x].isRevealed || currentGrid[y][x].isFlagged) return currentGrid

    const newGrid = currentGrid.map(row => row.map(cell => ({ ...cell })))
    newGrid[y][x].isRevealed = true

    if (newGrid[y][x].neighborMines === 0 && !newGrid[y][x].isMine) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const result = revealCell(x + dx, y + dy, newGrid)
          for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
              newGrid[i][j] = result[i][j]
            }
          }
        }
      }
    }

    return newGrid
  }, [])

  const handleCellClick = (x: number, y: number) => {
    if (gameState === 'won' || gameState === 'lost') return
    if (grid[y][x].isFlagged) return

    if (gameState === 'idle') {
      setGameState('playing')
      setStartTime(Date.now())
    }

    if (grid[y][x].isMine) {
      const newGrid = grid.map(row => row.map(cell => ({
        ...cell,
        isRevealed: cell.isMine ? true : cell.isRevealed,
      })))
      setGrid(newGrid)
      setGameState('lost')
      onScoreSubmit(0)
      return
    }

    const newGrid = revealCell(x, y, grid)
    setGrid(newGrid)

    // Check win condition
    const unrevealedSafe = newGrid.flat().filter(c => !c.isRevealed && !c.isMine)
    if (unrevealedSafe.length === 0) {
      setGameState('won')
      const timeBonus = Math.max(0, 300 - elapsedTime)
      const score = 1000 + timeBonus * 10
      onScoreSubmit(score)
    }
  }

  const handleCellRightClick = (e: React.MouseEvent, x: number, y: number) => {
    e.preventDefault()
    if (gameState === 'won' || gameState === 'lost') return
    if (grid[y][x].isRevealed) return

    const newGrid = grid.map(row => row.map(cell => ({ ...cell })))
    newGrid[y][x].isFlagged = !newGrid[y][x].isFlagged
    setGrid(newGrid)
    setFlagCount(prev => newGrid[y][x].isFlagged ? prev + 1 : prev - 1)
  }

  const getNumberColor = (n: number): string => {
    const colors = ['', 'text-blue-400', 'text-green-400', 'text-red-400', 'text-purple-400', 'text-yellow-400', 'text-cyan-400', 'text-pink-400', 'text-gray-400']
    return colors[n] || ''
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-4">
      <div className="flex items-center gap-8 rounded-lg bg-secondary px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🚩</span>
          <span className="text-xl font-bold tabular-nums">{MINE_COUNT - flagCount}</span>
        </div>
        <button
          onClick={initGrid}
          className="text-2xl transition-transform hover:scale-110"
        >
          {gameState === 'won' ? '😎' : gameState === 'lost' ? '💀' : '🙂'}
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xl">⏱️</span>
          <span className="text-xl font-bold tabular-nums">{elapsedTime}</span>
        </div>
      </div>

      <div className="grid gap-1 rounded-lg bg-secondary p-2" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}>
        {grid.map((row, y) =>
          row.map((cell, x) => (
            <button
              key={`${x}-${y}`}
              onClick={() => handleCellClick(x, y)}
              onContextMenu={(e) => handleCellRightClick(e, x, y)}
              className={`flex h-8 w-8 items-center justify-center rounded text-sm font-bold transition-all ${
                cell.isRevealed
                  ? cell.isMine
                    ? 'bg-destructive'
                    : 'bg-muted'
                  : 'bg-accent hover:bg-accent/80'
              }`}
            >
              {cell.isRevealed ? (
                cell.isMine ? (
                  '💣'
                ) : cell.neighborMines > 0 ? (
                  <span className={getNumberColor(cell.neighborMines)}>{cell.neighborMines}</span>
                ) : null
              ) : cell.isFlagged ? (
                '🚩'
              ) : null}
            </button>
          ))
        )}
      </div>

      {(gameState === 'won' || gameState === 'lost') && (
        <div className="text-center">
          <p className={`mb-2 text-xl font-bold ${gameState === 'won' ? 'text-success' : 'text-destructive'}`}>
            {gameState === 'won' ? 'You Won!' : 'Game Over!'}
          </p>
          <button
            onClick={initGrid}
            className="rounded-lg bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Play Again
          </button>
        </div>
      )}

      {gameState === 'idle' && (
        <p className="text-sm text-muted-foreground">
          Left click to reveal, right click to flag
        </p>
      )}
    </div>
  )
}
