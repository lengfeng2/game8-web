<template>
  <div class="app-container">
    <StartPage v-if="gameState === 'start'" @startGame="startGame" />
    <GameView v-else-if="gameState === 'playing'" @gameOver="gameOver" />
    <ResultPage v-else-if="gameState === 'result'" @restartGame="restartGame" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from './stores/gameStore'
import StartPage from './components/StartPage.vue'
import GameView from './components/GameView.vue'
import ResultPage from './components/ResultPage.vue'

const gameStore = useGameStore()
const gameState = computed(() => gameStore.gameState)

const startGame = () => {
  gameStore.startGame()
}

const gameOver = () => {
  gameStore.endGame()
}

const restartGame = () => {
  gameStore.resetGame()
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #87CEEB 0%, #98D8C8 50%, #7BC043 100%);
}
</style>
