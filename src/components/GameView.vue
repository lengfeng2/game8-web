<template>
  <div class="game-view">
    <div class="game-ui">
      <div class="ui-left">
        <div class="ui-item">
          <span class="ui-label">分数</span>
          <span class="ui-value">{{ gameStore.currentScore }}</span>
        </div>
        <div class="ui-item">
          <span class="ui-label">箭矢</span>
          <span class="ui-value">{{ gameStore.arrowsRemaining }}/{{ gameStore.totalArrows }}</span>
        </div>
      </div>
      
      <div class="ui-center" v-if="gameStore.isAiming">
        <div class="aim-indicator">
          <div class="aim-bar">
            <div class="aim-power" :style="{ width: gameStore.power + '%' }"></div>
          </div>
          <div class="aim-text">
            <span>力度: {{ Math.round(gameStore.power) }}%</span>
            <span>角度: {{ Math.round(gameStore.angle) }}°</span>
          </div>
        </div>
      </div>
      
      <div class="ui-right">
        <div class="ui-item wind-indicator">
          <span class="ui-label">风向</span>
          <div class="wind-display">
            <span class="wind-arrow" :class="gameStore.wind.direction">
              {{ gameStore.wind.direction === 'left' ? '←' : '→' }}
            </span>
            <span class="wind-strength">{{ gameStore.wind.strength }}级</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="game-canvas-container">
      <canvas ref="canvasRef" class="game-canvas"></canvas>
    </div>
    
    <div class="game-hint" v-if="!gameStore.isAiming && gameStore.arrowsRemaining > 0">
      <span>拖拽或长按进行瞄准，释放箭矢</span>
    </div>
    
    <div class="last-score" v-if="lastScore !== null">
      <span class="score-value">{{ lastScore }}分</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { GameEngine } from '../game/GameEngine'

const gameStore = useGameStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)
const lastScore = ref<number | null>(null)
let gameEngine: GameEngine | null = null

onMounted(() => {
  if (canvasRef.value) {
    gameEngine = new GameEngine(
      canvasRef.value,
      gameStore,
      (score: number) => {
        lastScore.value = score
        setTimeout(() => {
          lastScore.value = null
        }, 2000)
      },
      () => {
        gameStore.generateWind()
      }
    )
    gameEngine.start()
  }
})

onUnmounted(() => {
  if (gameEngine) {
    gameEngine.destroy()
    gameEngine = null
  }
})

watch(() => gameStore.arrowsRemaining, (newVal, oldVal) => {
  if (newVal < oldVal && gameEngine) {
    gameEngine.onArrowUsed()
  }
})
</script>

<style scoped>
.game-view {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
}

.game-ui {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem;
  pointer-events: none;
}

.ui-left, .ui-right {
  display: flex;
  gap: 1rem;
}

.ui-item {
  background: rgba(0, 0, 0, 0.6);
  border-radius: 12px;
  padding: 0.75rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: white;
}

.ui-label {
  font-size: 0.8rem;
  opacity: 0.8;
  margin-bottom: 0.25rem;
}

.ui-value {
  font-size: 1.5rem;
  font-weight: bold;
}

.ui-center {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  pointer-events: auto;
}

.aim-indicator {
  background: rgba(0, 0, 0, 0.7);
  border-radius: 12px;
  padding: 0.75rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  color: white;
}

.aim-bar {
  width: 200px;
  height: 12px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  overflow: hidden;
}

.aim-power {
  height: 100%;
  background: linear-gradient(90deg, #3498db, #e74c3c);
  border-radius: 6px;
  transition: width 0.05s ease;
}

.aim-text {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  gap: 1rem;
}

.wind-indicator {
  pointer-events: auto;
}

.wind-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.wind-arrow {
  font-size: 1.5rem;
  font-weight: bold;
  transition: transform 0.3s ease;
}

.wind-arrow.left {
  color: #3498db;
}

.wind-arrow.right {
  color: #e74c3c;
}

.wind-strength {
  font-size: 1.1rem;
  font-weight: bold;
}

.game-canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.game-canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
  cursor: crosshair;
}

.game-hint {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  font-size: 1rem;
  opacity: 0.9;
  pointer-events: none;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.9; }
  50% { opacity: 0.6; }
}

.last-score {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  animation: scorePopup 2s ease-out forwards;
}

.last-score .score-value {
  font-size: 4rem;
  font-weight: bold;
  color: #f39c12;
  text-shadow: 0 0 20px rgba(243, 156, 18, 0.8), 2px 2px 4px rgba(0, 0, 0, 0.3);
}

@keyframes scorePopup {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5);
  }
  20% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.2);
  }
  40% {
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -70%) scale(0.8);
  }
}

@media (max-width: 768px) {
  .game-ui {
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }
  
  .ui-left, .ui-right {
    width: 100%;
    justify-content: space-between;
  }
  
  .aim-indicator {
    margin-top: 0.5rem;
  }
  
  .aim-bar {
    width: 150px;
  }
}
</style>
