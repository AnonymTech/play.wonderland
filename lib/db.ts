import { neon } from '@neondatabase/serverless'

export const sql = neon(process.env.DATABASE_URL!)

export type User = {
  id: number
  username: string
  email: string
  password_hash: string
  display_name: string | null
  avatar_url: string | null
  coins: number
  gems: number
  created_at: Date
  updated_at: Date
}

export type Game = {
  id: number
  slug: string
  name: string
  description: string | null
  thumbnail_url: string | null
  category: string | null
  is_active: boolean
  created_at: Date
}

export type Score = {
  id: number
  user_id: number
  game_id: number
  score: number
  metadata: Record<string, unknown> | null
  created_at: Date
}

export type Cosmetic = {
  id: number
  name: string
  description: string | null
  type: string
  rarity: string
  price_coins: number
  price_gems: number
  image_url: string | null
  css_class: string | null
  is_active: boolean
  created_at: Date
}

export type UserCosmetic = {
  id: number
  user_id: number
  cosmetic_id: number
  is_equipped: boolean
  purchased_at: Date
}

export type Session = {
  id: string
  user_id: number
  expires_at: Date
  created_at: Date
}
