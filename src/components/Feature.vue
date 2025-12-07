<template>
  <div class="feature-section">
    <div class="feature-grid">
      <GlobalCard 
        v-for="feature in features" 
        :key="feature.id" 
        hoverable
        class="feature-item"
        @click="handleFeatureClick(feature)"
      >
        <div class="feature-content">
          <div class="feature-icon">{{ feature.icon }}</div>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>
        </div>
      </GlobalCard>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const features = [
  { id: 1, title: '游戏评测', description: '深度解析热门大作，提供最专业的评分', icon: '🎮', link: '/reviews' },
  { id: 2, title: '攻略指南', description: '详细的通关秘籍，助你轻松应对挑战', icon: '📖', link: '/guides' },
  { id: 3, title: '推荐游戏', description: '为你精选本年度不容错过的佳作', icon: '🎯', link: '/recommended-games' },
  { id: 4, title: '最新资讯', description: '掌握一手游戏动态，不错过任何消息', icon: '📰', link: '/news' }
]

const handleFeatureClick = (feature) => {
  if (feature.link) {
    router.push(feature.link)
  }
}
</script>

<style scoped>
.feature-section {
  padding: 20px 0;
  margin-bottom: 30px;
}

.feature-grid {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  justify-content: space-between;
}

.feature-item {
  flex: 1 1 220px;
  cursor: pointer;
  min-width: 200px;
}

.feature-content {
  text-align: center;
  padding: 10px;
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 16px;
  transition: transform 0.3s;
}

.feature-item:hover .feature-icon {
  transform: scale(1.1);
}

h3 {
  margin-bottom: 12px;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text-primary, #333);
}

p {
  color: var(--color-text-secondary, #666);
  font-size: 0.95rem;
  line-height: 1.5;
}

/* Dark mode overrides if CSS vars are not set */
:global(.dark-mode) h3 {
  color: #eee;
}

:global(.dark-mode) p {
  color: #aaa;
}

/* Responsive */
@media (max-width: 768px) {
  .feature-grid {
    gap: 16px;
  }
  .feature-item {
    flex: 1 1 45%; /* 2 per row on mobile */
  }
}

@media (max-width: 480px) {
  .feature-item {
    flex: 1 1 100%; /* 1 per row on small mobile */
  }
}
</style>
