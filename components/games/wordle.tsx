'use client'

import { useState, useEffect, useCallback } from 'react'
import type { User } from '@/lib/db'

const WORDS = [
  'REACT', 'WORLD', 'HELLO', 'GAMES', 'BRAIN', 'CHAIR', 'DANCE', 'EARTH',
  'FLAME', 'GRAPE', 'HORSE', 'JOLLY', 'KNIFE', 'LEMON', 'MUSIC', 'NIGHT',
  'OCEAN', 'PIANO', 'QUEEN', 'RIVER', 'STONE', 'TRAIN', 'UNITY', 'VIDEO',
  'WATER', 'YOUTH', 'ZEBRA', 'APPLE', 'BEACH', 'CLOUD', 'DREAM', 'EAGLE',
]

type LetterState = 'correct' | 'present' | 'absent' | 'empty'

type Props = {
  user: User | null
  onScoreSubmit: (score: number) => void
}

export function Wordle({ onScoreSubmit }: Props) {
  const [targetWord, setTargetWord] = useState('')
  const [guesses, setGuesses] = useState<string[]>([])
  const [currentGuess, setCurrentGuess] = useState('')
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing')
  const [shake, setShake] = useState(false)

  const startNewGame = useCallback(() => {
    const word = WORDS[Math.floor(Math.random() * WORDS.length)]
    setTargetWord(word)
    setGuesses([])
    setCurrentGuess('')
    setGameState('playing')
  }, [])

  useEffect(() => {
    startNewGame()
  }, [startNewGame])

  const getLetterState = (letter: string, index: number, guess: string): LetterState => {
    if (targetWord[index] === letter) return 'correct'
    if (targetWord.includes(letter)) {
      const targetCount = targetWord.split('').filter(l => l === letter).length
      const correctCount = guess.split('').filter((l, i) => l === letter && targetWord[i] === letter).length
      const presentCount = guess.split('').slice(0, index + 1).filter((l, i) => l === letter && targetWord[i] !== letter).length
      if (correctCount + presentCount <= targetCount) return 'present'
    }
    return 'absent'
  }

  const getKeyState = (key: string): LetterState => {
    let state: LetterState = 'empty'
    guesses.forEach(guess => {
      guess.split('').forEach((letter, index) => {
        if (letter === key) {
          const letterState = getLetterState(letter, index, guess)
          if (letterState === 'correct') state = 'correct'
          else if (letterState === 'present' && state !== 'correct') state = 'present'
          else if (state === 'empty') state = 'absent'
        }
      })
    })
    return state
  }

  const submitGuess = useCallback(() => {
    if (currentGuess.length !== 5) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }

    const newGuesses = [...guesses, currentGuess]
    setGuesses(newGuesses)
    setCurrentGuess('')

    if (currentGuess === targetWord) {
      setGameState('won')
      const score = (7 - newGuesses.length) * 100
      onScoreSubmit(score)
    } else if (newGuesses.length >= 6) {
      setGameState('lost')
      onScoreSubmit(0)
    }
  }, [currentGuess, guesses, targetWord, onScoreSubmit])

  const handleKeyPress = useCallback((key: string) => {
    if (gameState !== 'playing') return

    if (key === 'ENTER') {
      submitGuess()
    } else if (key === 'BACKSPACE') {
      setCurrentGuess(prev => prev.slice(0, -1))
    } else if (key.length === 1 && /^[A-Z]$/.test(key) && currentGuess.length < 5) {
      setCurrentGuess(prev => prev + key)
    }
  }, [gameState, currentGuess, submitGuess])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Enter') handleKeyPress('ENTER')
      else if (e.key === 'Backspace') handleKeyPress('BACKSPACE')
      else if (/^[a-zA-Z]$/.test(e.key)) handleKeyPress(e.key.toUpperCase())
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyPress])

  const keyboard = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
  ]

  const stateColors: Record<LetterState, string> = {
    correct: 'bg-success text-white border-success',
    present: 'bg-warning text-background border-warning',
    absent: 'bg-muted text-muted-foreground border-muted',
    empty: 'bg-transparent border-border',
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-4">
      <div className="grid gap-1.5">
        {Array.from({ length: 6 }).map((_, rowIndex) => {
          const guess = guesses[rowIndex] || (rowIndex === guesses.length ? currentGuess : '')
          const isCurrentRow = rowIndex === guesses.length

          return (
            <div
              key={rowIndex}
              className={`flex gap-1.5 ${isCurrentRow && shake ? 'animate-shake' : ''}`}
              style={{ animation: isCurrentRow && shake ? 'shake 0.5s ease-in-out' : undefined }}
            >
              {Array.from({ length: 5 }).map((_, colIndex) => {
                const letter = guess[colIndex] || ''
                const state = guesses[rowIndex]
                  ? getLetterState(letter, colIndex, guesses[rowIndex])
                  : 'empty'

                return (
                  <div
                    key={colIndex}
                    className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 text-2xl font-bold transition-all ${stateColors[state]} ${
                      letter && !guesses[rowIndex] ? 'border-muted-foreground scale-105' : ''
                    }`}
                  >
                    {letter}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="flex flex-col items-center gap-2">
        {keyboard.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1.5">
            {row.map(key => {
              const state = key.length === 1 ? getKeyState(key) : 'empty'
              const isSpecial = key === 'ENTER' || key === 'BACKSPACE'

              return (
                <button
                  key={key}
                  onClick={() => handleKeyPress(key)}
                  className={`flex h-12 items-center justify-center rounded-lg font-semibold transition-colors ${
                    isSpecial ? 'w-16 bg-secondary text-secondary-foreground' : `w-9 ${stateColors[state]}`
                  } ${state === 'empty' && !isSpecial ? 'bg-secondary text-secondary-foreground' : ''} hover:opacity-80`}
                >
                  {key === 'BACKSPACE' ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
                    </svg>
                  ) : (
                    key
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {gameState !== 'playing' && (
        <div className="text-center">
          <p className={`mb-2 text-xl font-bold ${gameState === 'won' ? 'text-success' : 'text-destructive'}`}>
            {gameState === 'won' ? 'Congratulations!' : `The word was ${targetWord}`}
          </p>
          <button
            onClick={startNewGame}
            className="rounded-lg bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Play Again
          </button>
        </div>
      )}

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  )
}
