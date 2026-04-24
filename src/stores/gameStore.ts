import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, HitResult, Wind } from '../types'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>('start')
  const currentScore = ref(0)
  const arrowsRemaining = ref(20)
  const totalArrows = 20
  const wind = ref<Wind>({ strength: 0, direction: 'right' })
  const hitResults = ref<HitResult[]>([])

  const power = ref(0)
  const angle = ref(0)
  const isAiming = ref(false)

  const percentageRemaining = computed(() => (arrowsRemaining.value / totalArrows) * 100)
  const averageScore = computed(() => {
    if (hitResults.value.length === 0) return 0
    const total = hitResults.value.reduce((sum, result) => sum + result.score, 0)
    return Math.round((total / hitResults.value.length) * 10) / 10
  })

  const startGame = () => {
    gameState.value = 'playing'
    currentScore.value = 0
    arrowsRemaining.value = totalArrows
    hitResults.value = []
    generateWind()
  }

  const endGame = () => {
    gameState.value = 'result'
  }

  const resetGame = () => {
    gameState.value = 'start'
    currentScore.value = 0
    arrowsRemaining.value = totalArrows
    hitResults.value = []
    power.value = 0
    angle.value = 0
    isAiming.value = false
    wind.value = { strength: 0, direction: 'right' }
  }

  const useArrow = () => {
    if (arrowsRemaining.value > 0) {
      arrowsRemaining.value--
      if (arrowsRemaining.value === 0) {
        setTimeout(() => endGame(), 1500)
      }
    }
  }

  const addScore = (hitResult: HitResult) => {
    currentScore.value += hitResult.score
    hitResults.value.push(hitResult)
  }

  const generateWind = () => {
    const strength = Math.floor(Math.random() * 6)
    const direction = Math.random() > 0.5 ? 'right' : 'left'
    wind.value = { strength, direction }
  }

  const updateAiming = (newPower: number, newAngle: number) => {
    power.value = Math.max(0, Math.min(100, newPower))
    angle.value = Math.max(-90, Math.min(90, newAngle))
  }

  const setAiming = (aiming: boolean) => {
    isAiming.value = aiming
  }

  return {
    gameState,
    currentScore,
    arrowsRemaining,
    totalArrows,
    wind,
    hitResults,
    power,
    angle,
    isAiming,
    percentageRemaining,
    averageScore,
    startGame,
    endGame,
    resetGame,
    useArrow,
    addScore,
    generateWind,
    updateAiming,
    setAiming,
  }
})
