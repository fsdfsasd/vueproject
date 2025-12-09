<template>
  <div class="game-card">
    <div class="game-image">
      <img v-if="game.imageType === 'url'" :src="game.image" :alt="game.name" class="game-image-url">
      <span v-else class="game-icon">{{ game.image }}</span>
      <div v-if="hasDiscount" class="discount-badge">
        {{ game.discount }}
      </div>
    </div>
    
    <div class="game-info">
      <h3 class="game-name">{{ game.name }}</h3>
      
      <div class="game-meta">
        <div v-if="!game.isUpcoming" class="game-rating">
          <span class="rating-score">{{ game.rating }}</span>
        </div>
        <div v-else class="upcoming-badge">
          即将上市
        </div>
        
        <span class="game-date">{{ game.date }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GameCard',
  props: {
    game: {
      type: Object,
      required: true
    },
    hasDiscount: {
      type: Boolean,
      default: false
    },
    isUpcoming: {
      type: Boolean,
      default: false
    }
  }
}
</script>

<style scoped>
.game-card {
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.05s, box-shadow 0.05s;
  cursor: pointer;
  /* Edge浏览器优化 */
  -ms-transform: translateZ(0);
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
  will-change: transform; /* GPU加速 */
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden; /* 优化渲染性能 */
  -webkit-perspective: 1000;
  perspective: 1000;
}

.game-card:hover {
  transform: translateY(-4px) translateZ(0); /* 添加GPU加速 */
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
  /* Edge浏览器优化 */
  -ms-transform: translateY(-4px) translateZ(0);
  -webkit-transform: translateY(-4px) translateZ(0);
}

.game-image {
  position: relative;
  height: 120px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.game-icon {
  font-size: 3rem;
  opacity: 0.9;
}

.game-image-url {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.discount-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background-color: #ef4444;
  color: white;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: bold;
}

.game-info {
  padding: 12px;
}

.game-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.2;
}

.game-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.game-rating {
  background-color: #fbbf24;
  padding: 2px 6px;
  border-radius: 4px;
}

.rating-score {
  font-size: 0.75rem;
  font-weight: bold;
  color: white;
}

.upcoming-badge {
  background-color: #9ca3af;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.625rem;
  font-weight: 500;
}

.game-date {
  font-size: 0.75rem;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>