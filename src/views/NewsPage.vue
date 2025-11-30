<template>
  <div class="content-page news-page">
    <div class="page-header">
      <h2>🎮 最新游戏资讯</h2>
      <p>了解最新游戏动态、发布信息和行业趋势</p>
    </div>
    <div class="news-grid">
      <div v-for="news in newsList" :key="news.id" class="news-card">
        <div class="news-image">{{ news.image }}</div>
        <div class="news-content">
          <h3>{{ news.title }}</h3>
          <p class="news-summary">{{ news.summary }}</p>
          <div class="news-meta">
            <span class="news-date">{{ news.date }}</span>
            <span class="news-category">{{ news.category }}</span>
          </div>
          <button @click="readMore(news.id)" class="read-more-btn">阅读更多</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NewsPage',
  data() {
    return {
      newsList: [
        {
          id: 1,
          title: '《星际争霸3》正式发布',
          summary: '暴雪娱乐今日宣布《星际争霸3》正式发布，全新的剧情模式和多人对战系统带来前所未有的游戏体验...',
          image: '⭐',
          date: '2024-01-15',
          category: '游戏发布'
        },
        {
          id: 2,
          title: 'VR游戏技术突破',
          summary: '最新VR技术在游戏领域的应用实现了重大突破，玩家将能够体验更加沉浸式的虚拟现实游戏世界...',
          image: '🥽',
          date: '2024-01-12',
          category: '技术前沿'
        },
        {
          id: 3,
          title: '电竞赛事新规出台',
          summary: '国际电子竞技联合会发布新的赛事规则，旨在规范电竞赛事运营，提升竞技公平性...',
          image: '🏆',
          date: '2024-01-10',
          category: '电竞新闻'
        }
      ]
    }
  },
  methods: {
    readMore(id) {
      this.$router.push('/news-detail/' + id)
    }
  }
}
</script>

<style scoped>
/* 使用与main.css中相同的样式 */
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

.news-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: var(--space-6);
  margin-top: var(--space-8);
}

.news-card {
  background-color: var(--color-bg-card);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  transition: all var(--transition-normal);
  position: relative;
  overflow: hidden;
  cursor: pointer;
  animation: fadeIn 0.6s ease-out;
}

.news-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--color-primary), #c084fc);
  opacity: 0;
  transition: opacity var(--transition-normal);
}

.news-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  border-color: var(--color-primary);
  background-color: var(--color-bg-hover);
}

.news-card:hover::before {
  opacity: 1;
}

.news-image {
  font-size: 3rem;
  text-align: center;
  margin-bottom: var(--space-4);
  display: block;
}

.news-content h3 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: var(--space-3);
  line-height: 1.3;
}

.news-summary {
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin-bottom: var(--space-4);
  font-size: var(--font-size-sm);
}

.news-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.news-date,
.news-category {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  padding: var(--space-1) var(--space-2);
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
}

.news-category {
  color: var(--color-primary);
  background-color: var(--color-primary-light);
  border-color: var(--color-primary);
  font-weight: var(--font-weight-medium);
}

.read-more-btn {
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
  position: relative;
  overflow: hidden;
}

.read-more-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.read-more-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px var(--color-primary-glow);
}

.read-more-btn:hover::before {
  left: 100%;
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