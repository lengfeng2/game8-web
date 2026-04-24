<template>
  <div class="start-page">
    <div class="game-title">
      <h1>🏹 射箭打靶</h1>
      <p class="subtitle">Archery Game</p>
    </div>
    
    <div class="game-info">
      <div class="info-card">
        <div class="info-icon">🎯</div>
        <div class="info-text">
          <h3>游戏规则</h3>
          <p>拖拽或长按控制拉弓力度与射击角度</p>
          <p>发射有限数量箭矢命中靶心获取更高分</p>
        </div>
      </div>
      
      <div class="info-card">
        <div class="info-icon">🌬️</div>
        <div class="info-text">
          <h3>注意事项</h3>
          <p>风向和风力会影响箭矢飞行轨迹</p>
          <p>靶心分数最高，越往外分数越低</p>
        </div>
      </div>
      
      <div class="info-card">
        <div class="info-icon">🏆</div>
        <div class="info-text">
          <h3>目标</h3>
          <p>使用20支箭获取最高分数</p>
          <p>尽可能命中靶心获得10分</p>
        </div>
      </div>
    </div>
    
    <div class="start-button-container">
      <button class="start-button" @click="$emit('startGame')">
        开始游戏
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits<{
  (e: 'startGame'): void
}>()
</script>

<style scoped>
.start-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  box-sizing: border-box;
}

.game-title {
  text-align: center;
  margin-bottom: 3rem;
}

.game-title h1 {
  font-size: 4rem;
  color: #2c3e50;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  margin: 0;
}

.subtitle {
  font-size: 1.5rem;
  color: #34495e;
  margin: 0.5rem 0 0 0;
}

.game-info {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.5rem;
  margin-bottom: 3rem;
  max-width: 1200px;
}

.info-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  display: flex;
  gap: 1rem;
  max-width: 350px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

.info-icon {
  font-size: 3rem;
  display: flex;
  align-items: flex-start;
}

.info-text h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.info-text p {
  margin: 0.25rem 0;
  color: #34495e;
  font-size: 0.95rem;
  line-height: 1.4;
}

.start-button-container {
  display: flex;
  justify-content: center;
}

.start-button {
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  color: white;
  font-size: 1.5rem;
  font-weight: bold;
  padding: 1rem 3rem;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.4);
  transition: all 0.3s ease;
}

.start-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(231, 76, 60, 0.5);
}

.start-button:active {
  transform: translateY(1px);
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.3);
}

@media (max-width: 768px) {
  .game-title h1 {
    font-size: 3rem;
  }
  
  .info-card {
    max-width: 100%;
  }
  
  .start-button {
    font-size: 1.2rem;
    padding: 0.8rem 2rem;
  }
}
</style>
