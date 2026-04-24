<template>
  <div class="result-page">
    <div class="result-container">
      <div class="result-header">
        <h1>🏆 游戏结束</h1>
        <p class="subtitle">Game Over</p>
      </div>
      
      <div class="score-display">
        <div class="total-score">
          <div class="score-label">总得分</div>
          <div class="score-value">{{ gameStore.currentScore }}</div>
          <div class="score-unit">分</div>
        </div>
      </div>
      
      <div class="stats-container">
        <div class="stat-item">
          <div class="stat-icon">🎯</div>
          <div class="stat-info">
            <div class="stat-value">{{ gameStore.hitResults.length }}</div>
            <div class="stat-label">命中次数</div>
          </div>
        </div>
        
        <div class="stat-item">
          <div class="stat-icon">📊</div>
          <div class="stat-info">
            <div class="stat-value">{{ gameStore.averageScore }}</div>
            <div class="stat-label">平均得分</div>
          </div>
        </div>
        
        <div class="stat-item">
          <div class="stat-icon">⭐</div>
          <div class="stat-info">
            <div class="stat-value">{{ maxScore }}</div>
            <div class="stat-label">最高单次</div>
          </div>
        </div>
      </div>
      
      <div class="score-history" v-if="gameStore.hitResults.length > 0">
        <h3>得分记录</h3>
        <div class="history-container">
          <div 
            v-for="(result, index) in gameStore.hitResults" 
            :key="index" 
            class="history-item"
            :class="'score-' + result.score"
          >
            <div class="history-index">第{{ index + 1 }}箭</div>
            <div class="history-score">{{ result.score }}分</div>
          </div>
        </div>
      </div>
      
      <div class="button-container">
        <button class="restart-button" @click="$emit('restartGame')">
          🔄 再来一局
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const maxScore = computed(() => {
  if (gameStore.hitResults.length === 0) return 0
  return Math.max(...gameStore.hitResults.map(r => r.score))
})

defineEmits<{
  (e: 'restartGame'): void
}>()
</script>

<style scoped>
.result-page {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  box-sizing: border-box;
}

.result-container {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  padding: 2.5rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  max-width: 600px;
  width: 100%;
}

.result-header {
  text-align: center;
  margin-bottom: 2rem;
}

.result-header h1 {
  font-size: 2.5rem;
  color: #2c3e50;
  margin: 0;
}

.subtitle {
  font-size: 1.1rem;
  color: #7f8c8d;
  margin: 0.5rem 0 0 0;
}

.score-display {
  background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  margin-bottom: 2rem;
  color: white;
}

.total-score {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-label {
  font-size: 1.2rem;
  opacity: 0.9;
}

.score-value {
  font-size: 5rem;
  font-weight: bold;
  line-height: 1;
  margin: 0.5rem 0;
}

.score-unit {
  font-size: 1.5rem;
  opacity: 0.9;
}

.stats-container {
  display: flex;
  justify-content: space-around;
  margin-bottom: 2rem;
  gap: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 12px;
  flex: 1;
  transition: transform 0.2s ease;
}

.stat-item:hover {
  transform: translateY(-3px);
}

.stat-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.stat-info {
  text-align: center;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: bold;
  color: #2c3e50;
}

.stat-label {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.score-history {
  margin-bottom: 2rem;
}

.score-history h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.history-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  max-height: 150px;
  overflow-y: auto;
}

.history-item {
  background: #f0f0f0;
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  font-size: 0.85rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 60px;
}

.history-index {
  color: #7f8c8d;
  font-size: 0.75rem;
}

.history-score {
  font-weight: bold;
  color: #2c3e50;
}

.history-item.score-10 { background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%); }
.history-item.score-10 .history-score { color: white; }
.history-item.score-10 .history-index { color: rgba(255, 255, 255, 0.8); }

.history-item.score-9 { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); }
.history-item.score-9 .history-score { color: white; }
.history-item.score-9 .history-index { color: rgba(255, 255, 255, 0.8); }

.history-item.score-8 { background: linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%); }
.history-item.score-8 .history-score { color: white; }
.history-item.score-8 .history-index { color: rgba(255, 255, 255, 0.8); }

.history-item.score-7 { background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); }
.history-item.score-7 .history-score { color: white; }
.history-item.score-7 .history-index { color: rgba(255, 255, 255, 0.8); }

.history-item.score-6 { background: linear-gradient(135deg, #1abc9c 0%, #16a085 100%); }
.history-item.score-6 .history-score { color: white; }
.history-item.score-6 .history-index { color: rgba(255, 255, 255, 0.8); }

.history-item.score-5 { background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%); }
.history-item.score-5 .history-score { color: white; }
.history-item.score-5 .history-index { color: rgba(255, 255, 255, 0.8); }

.history-item.score-0 { background: #e74c3c; }
.history-item.score-0 .history-score { color: white; }
.history-item.score-0 .history-index { color: rgba(255, 255, 255, 0.8); }

.button-container {
  display: flex;
  justify-content: center;
}

.restart-button {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  color: white;
  font-size: 1.2rem;
  font-weight: bold;
  padding: 1rem 2.5rem;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.4);
  transition: all 0.3s ease;
}

.restart-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(52, 152, 219, 0.5);
}

.restart-button:active {
  transform: translateY(1px);
  box-shadow: 0 3px 10px rgba(52, 152, 219, 0.3);
}

@media (max-width: 600px) {
  .result-container {
    padding: 1.5rem;
  }
  
  .score-value {
    font-size: 4rem;
  }
  
  .stats-container {
    flex-direction: column;
  }
  
  .stat-item {
    flex-direction: row;
    justify-content: center;
    gap: 1rem;
  }
}
</style>
