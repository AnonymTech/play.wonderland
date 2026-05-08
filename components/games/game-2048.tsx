'use client'

import { useState, useEffect, useCallback } from 'react'
import type { User } from '@/lib/db'

type Props = {
  user: User | null
  onScoreSubmit: (score: number) => void
}

const SIZE = 4

export function Game2048({ onScoreSubmit }: Props) {
  const [grid, setGrid] = useState<number[][]>([])
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing')

  const createEmptyGrid = (): number[][] => 
    Array.from({ length: SIZE }, () => Array(SIZE).fill(0))

  const addRandomTile = useCallback((currentGrid: number[][]): number[][] => {
    const emptyCells: [number, number][] = []
    currentGrid.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell === 0) emptyCells.push([y, x])
      })
    })
    
    if (emptyCells.length === 0) return currentGrid
    
    const [y, x] = emptyCells[Math.floor(Math.random() * emptyCells.length)]
    const newGrid = currentGrid.map(row => [...row])
    newGrid[y][x] = Math.random() < 0.9 ? 2 : 4
    return newGrid
  }, [])

  const initGame = useCallback(() => {
    let newGrid = createEmptyGrid()
    newGrid = addRandomTile(newGrid)
    newGrid = addRandomTile(newGrid)
    setGrid(newGrid)
    setScore(0)
    setGameState('playing')
  }, [addRandomTile])

  useEffect(() => {
    initGame()
  }, [initGame])

  const slide = (row: number[]): { row: number[]; score: number } => {
    let arr = row.filter(val => val !== 0)
    let newScore = 0
    
    for (let i = 0; i < arr.length - 1; i++) {
      if (arr[i] === arr[i + 1]) {
        arr[i] *= 2
        newScore += arr[i]
        arr.splice(i + 1, 1)
      }
    }
    
    while (arr.length < SIZE) arr.push(0)
    return { row: arr, score: newScore }
  }

  const move = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (gameState !== 'playing') return

    let newGrid = grid.map(row => [...row])
    let moved = false
    let addedScore = 0

    const rotateClockwise = (g: number[][]): number[][] => {
      return g[0].map((_, i) => g.map(row => row[i]).reverse())
    }
    const rotateCounterClockwise = (g: number[][]): number[][] => {
      return g[0].map((_, i) => g.map(row => row[SIZE - 1 - i]))
    }

    // Rotate to make left the universal direction
    if (direction === 'right') {
      newGrid = newGrid.map(row => row.reverse())
    } else if (direction === 'up') {
      newGrid = rotateCounterClockwise(newGrid)
    } else if (direction === 'down') {
      newGrid = rotateClockwise(newGrid)
    }

    // Slide left
    newGrid = newGrid.map(row => {
      const original = [...row]
      const result = slide(row)
      addedScore += result.score
      if (JSON.stringify(original) !== JSON.stringify(result.row)) moved = true
      return result.row
    })

    // Rotate back
    if (direction === 'right') {
      newGrid = newGrid.map(row => row.reverse())
    } else if (direction === 'up') {
      newGrid = rotateClockwise(newGrid)
    } else if (direction === 'down') {
      newGrid = rotateCounterClockwise(newGrid)
    }

    if (moved) {
      newGrid = addRandomTile(newGrid)
      const newScore = score + addedScore
      setGrid(newGrid)
      setScore(newScore)
      setBestScore(prev => Math.max(prev, newScore))

      // Check for 2048 win
      if (newGrid.flat().includes(2048) && gameState === 'playing') {
        setGameState('won')
        onScoreSubmit(newScore)
      }

      // Check for game over
      const hasEmpty = newGrid.flat().includes(0)
      if (!hasEmpty) {
        let canMove = false
        for (let y = 0; y < SIZE; y++) {
          for (let x = 0; x < SIZE; x++) {
            if (
              (x < SIZE - 1 && newGrid[y][x] === newGrid[y][x + 1]) ||
              (y < SIZE - 1 && newGrid[y][x] === newGrid[y + 1][x])
            ) {
              canMove = true
              break
            }
          }
          if (canMove) break
        }
        if (!canMove) {
          setGameState('lost')
          onScoreSubmit(newScore)
        }
      }
    }
  }, [grid, gameState, score, addRandomTile, onScoreSubmit])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }
      switch (e.key) {
        case 'ArrowUp': move('up'); break
        case 'ArrowDown': move('down'); break
        case 'ArrowLeft': move('left'); break
        case 'ArrowRight': move('right'); break
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [move])

  const getTileColor = (value: number): string => {
    const colors: Record<number, string> = {
      0: 'bg-muted',
      2: 'bg-stone-200 text-stone-800',
      4: 'bg-stone-300 text-stone-800',
      8: 'bg-orange-300 text-white',
      16: 'bg-orange-400 text-white',
      32: 'bg-orange-500 text-white',
      64: 'bg-orange-600 text-white',
      128: 'bg-yellow-400 text-white',
      256: 'bg-yellow-500 text-white',
      512: 'bg-yellow-600 text-white',
      1024: 'bg-yellow-700 text-white',
      2048: 'bg-yellow-500 text-white',
    }
    return colors[value] || 'bg-stone-900 text-white'
  }

  const getFontSize = (value: number): string => {
    if (value >= 1024) return 'text-2xl'
    if (value >= 128) return 'text-3xl'
    return 'text-4xl'
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-4">
      <div className="flex items-center gap-8">
        <div className="rounded-lg bg-secondary px-4 py-2 text-center">
          <p className="text-xs text-muted-foreground">SCORE</p>
          <p className="text-xl font-bold tabular-nums">{score}</p>
        </div>
        <div className="rounded-lg bg-secondary px-4 py-2 text-center">
          <p className="text-xs text-muted-foreground">BEST</p>
          <p className="text-xl font-bold tabular-nums">{bestScore}</p>
        </div>
        <button
          onClick={initGame}
          className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          New Game
        </button>
      </div>

      <div className="relative rounded-xl bg-muted/50 p-3">
        <div className="grid grid-cols-4 gap-3">
          {grid.flat().map((value, i) => (
            <div
              key={i}
              className={`flex h-20 w-20 items-center justify-center rounded-lg font-bold transition-all ${getTileColor(value)} ${getFontSize(value)}`}
            >
              {value > 0 ? value : ''}
            </div>
          ))}
        </div>

        {gameState !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-background/80">
            <p className={`mb-4 text-2xl font-bold ${gameState === 'won' ? 'text-success' : 'text-destructive'}`}>
              {gameState === 'won' ? 'You Win!' : 'Game Over!'}
            </p>
            <button
              onClick={initGame}
              className="rounded-lg bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {gameState === 'won' ? 'Keep Playing' : 'Try Again'}
            </button>
          </div>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        Use arrow keys to move tiles
      </p>
    </div>
  )
}
