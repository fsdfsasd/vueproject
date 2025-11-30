<template>
  <div class="content-page guides-page">
    <div class="page-header">
      <h2>📖 游戏攻略指南</h2>
      <p>掌握游戏技巧，成为真正的游戏高手</p>
    </div>
    <div class="guide-categories">
      <div class="category-tabs">
        <button 
          v-for="category in categories" 
          :key="category.id"
          @click="activeCategory = category.id"
          :class="{ active: activeCategory === category.id }">
          {{ category.icon }} {{ category.name }}
        </button>
      </div>
    </div>
    <div class="guides-list">
      <div v-for="guide in filteredGuides" :key="guide.id" class="guide-card">
        <div class="guide-header">
          <h3>{{ guide.title }}</h3>
          <div class="guide-rating">
            <span v-for="star in 5" :key="star" class="star" :class="{ filled: star <= guide.rating }">★</span>
          </div>
        </div>
        <p class="guide-description">{{ guide.description }}</p>
        <div class="guide-meta">
          <span class="difficulty" :class="'diff-' + guide.difficulty">{{ guide.difficultyText }}</span>
          <span class="duration">⏱️ {{ guide.duration }}</span>
          <span class="author">👤 {{ guide.author }}</span>
        </div>
        <button @click="viewGuide(guide.id)" class="view-guide-btn">查看攻略</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GuidesPage',
  data() {
    return {
      activeCategory: 1,
      categories: [
        { id: 1, name: '新手入门', icon: '🎯' },
        { id: 2, name: '进阶技巧', icon: '⚡' },
        { id: 3, name: '高级攻略', icon: '🏆' },
        { id: 4, name: '副本攻略', icon: '🗝️' }
      ],
      guides: [
        {
          id: 1,
          title: '《星际争霸》新手完全指南',
          description: '从零开始学习星际争霸的基本操作、战术布局和高级技巧...',
          difficulty: 'easy',
          difficultyText: '简单',
          rating: 5,
          duration: '30分钟',
          author: '星际大师',
          categoryId: 1
        },
        {
          id: 2,
          title: '高级微操作技巧训练',
          description: '掌握高级微操作技巧，提升你的APM和战术执行力...',
          difficulty: 'hard',
          difficultyText: '困难',
          rating: 4,
          duration: '1小时',
          author: '操作之王',
          categoryId: 2
        },
        {
          id: 3,
          title: '多人对战心理战术',
          description: '学习如何在多人对战中运用心理战术，获得战术优势...',
          difficulty: 'medium',
          difficultyText: '中等',
          rating: 4,
          duration: '45分钟',
          author: '战术大师',
          categoryId: 2
        }
      ]
    }
  },
  computed: {
    filteredGuides() {
      return this.guides.filter(guide => guide.categoryId === this.activeCategory)
    }
  },
  methods: {
    viewGuide(id) {
      this.$router.push('/guide-detail/' + id)
    }
  }
}
</script>

<style scoped>
.content-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-8);
  background-color: var(--color-bg-tertiary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(var(--blur-sm));
  animation: fadeIn 0.6s ease-out;
}

.page-header {
  text-align: center;
  margin-bottom: var(--space-12);
  padding-bottom: var(--space-6);
  border-bottom: 1px solid var(--color-border);
  position: relative;
}

.page-header::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 2px;
  background: linear-gradient(90deg, var(--color-primary), #c084fc);
  border-radius: var(--radius-full);
}

.page-header h2 {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-primary);
  margin-bottom: var(--space-3);
  background: linear-gradient(135deg, var(--color-primary), #c084fc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

.guide-categories {
  margin-bottom: var(--space-8);
}

.category-tabs {
  display: flex;
  justify-content: center;
  gap: var(--space-2);
  margin-bottom: var(--space-6);
  flex-wrap: wrap;
}

.category-tabs button {
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg-card);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.category-tabs button:hover {
  background-color: var(--color-bg-hover);
  border-color: var(--color-primary);
  color: var(--color-text-primary);
}

.category-tabs button.active {
  background: linear-gradient(90deg, var(--color-primary), #c084fc);
  border-color: transparent;
  color: white;
  box-shadow: 0 4px 12px rgba(74, 158, 255, 0.2);
}

.guides-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: var(--space-6);
}

.guide-card {
  background-color: var(--color-bg-card);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  transition: all var(--transition-normal);
  position: relative;
  overflow: hidden;
}

.guide-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  border-color: var(--color-primary);
}

.guide-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-4);
}

.guide-header h3 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  line-height: 1.3;
  margin: 0;
  flex: 1;
}

.guide-rating {
  display: flex;
  gap: 2px;
  margin-left: var(--space-3);
}

.star {
  color: var(--color-border);
  font-size: var(--font-size-sm);
}

.star.filled {
  color: #fbbd23;
}

.guide-description {
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin-bottom: var(--space-4);
  font-size: var(--font-size-sm);
}

.guide-meta {
  display: flex;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
}

.difficulty {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.diff-easy {
  background-color: rgba(54, 211, 153, 0.1);
  color: #36d399;
  border: 1px solid rgba(54, 211, 153, 0.2);
}

.diff-medium {
  background-color: rgba(251, 189, 35, 0.1);
  color: #fbbd23;
  border: 1px solid rgba(251, 189, 35, 0.2);
}

.diff-hard {
  background-color: rgba(248, 114, 114, 0.1);
  color: #f87272;
  border: 1px solid rgba(248, 114, 114, 0.2);
}

.duration, .author {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  padding: var(--space-1) var(--space-2);
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
}

.view-guide-btn {
  background: linear-gradient(90deg, var(--color-primary), #c084fc);
  color: white;
  border: none;
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
  width: 100%;
}

.view-guide-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px var(--color-primary-glow);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>