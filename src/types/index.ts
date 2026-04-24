export type GameState = 'start' | 'playing' | 'result'

export interface Point {
  x: number
  y: number
}

export interface Arrow {
  id: number
  position: Point
  velocity: Point
  angle: number
  active: boolean
  score: number | null
}

export interface HitResult {
  hit: boolean
  score: number
  ring: number
}

export interface Wind {
  strength: number
  direction: 'left' | 'right'
}
