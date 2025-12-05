<template>
  <div class="content-page reviews-page">
    <div class="page-header">
      <h2>🎮 游戏评测</h2>
      <p>深度解析热门游戏，助你发现下一个最爱</p>
    </div>
    
    <div class="review-filters">
      <div class="filter-group">
        <label>平台筛选：</label>
        <select v-model="selectedPlatform">
          <option value="all">全部平台</option>
          <option value="pc">PC</option>
          <option value="ps5">PlayStation 5</option>
          <option value="xbox">Xbox Series X</option>
          <option value="switch">Nintendo Switch</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label>评分筛选：</label>
        <select v-model="selectedRating">
          <option value="all">全部评分</option>
          <option value="9">9分以上</option>
          <option value="8">8分以上</option>
          <option value="7">7分以上</option>
        </select>
      </div>
    </div>
    
    <div class="reviews-grid">
      <div v-for="review in filteredReviews" :key="review.id" class="review-card">
        <div class="review-cover">
          <img :src="review.coverImage" :alt="review.title" />
          <div class="review-score" :class="'score-' + getScoreClass(review.score)">
            {{ review.score }}
          </div>
        </div>
        
        <div class="review-content">
          <div class="review-header">
            <h3>{{ review.title }}</h3>
            <div class="review-platforms">
              <span v-for="platform in review.platforms" :key="platform" class="platform-badge">
                {{ platform }}
              </span>
            </div>
          </div>
          
          <p class="review-summary">{{ review.summary }}</p>
          
          <div class="review-meta">
            <span class="review-genre">{{ review.genre }}</span>
            <span class="review-date">{{ review.reviewDate }}</span>
            <span class="review-author">评测者: {{ review.author }}</span>
          </div>
          
          <div class="review-pros-cons">
            <div class="pros">
              <h4>👍 优点</h4>
              <ul>
                <li v-for="pro in review.pros" :key="pro">{{ pro }}</li>
              </ul>
            </div>
            
            <div class="cons">
              <h4>👎 缺点</h4>
              <ul>
                <li v-for="con in review.cons" :key="con">{{ con }}</li>
              </ul>
            </div>
          </div>
          
          <button @click="readFullReview(review.id)" class="read-full-btn">阅读完整评测</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { convertToLocalImage } from '@/utils/imageManager'
export default {
  name: 'ReviewsPage',
  data() {
    return {
      selectedPlatform: 'all',
      selectedRating: 'all',
      reviews: [
        {
          id: 1,
          title: '赛博朋克2077：往日之影',
          summary: '经过多次更新，这款备受争议的科幻RPG终于展现出了应有的光芒。往日之影DLC带来了令人印象深刻的新内容和改进。',
          score: 8.5,
          genre: 'RPG',
          platforms: ['PC', 'PS5', 'Xbox'],
          reviewDate: '2023-10-15',
          author: '游戏评测员小王',
          coverImage: convertToLocalImage('https://picsum.photos/seed/cyberpunk/400/225.jpg'),
          pros: ['出色的视觉效果', '引人入胜的故事情节', '丰富的角色发展'],
          cons: ['仍有一些技术问题', '部分任务设计重复']
        },
        {
          id: 2,
          title: '塞尔达传说：王国之泪',
          summary: '任天堂再次证明了他们在开放世界游戏设计上的天赋，这款续作在前作基础上增加了令人惊叹的创新机制。',
          score: 9.5,
          genre: '冒险',
          platforms: ['Switch'],
          reviewDate: '2023-09-20',
          author: '任天堂粉丝小李',
          coverImage: convertToLocalImage('https://picsum.photos/seed/zelda/400/225.jpg'),
          pros: ['创新的游戏机制', '广阔的探索空间', '精美的艺术风格'],
          cons: ['部分性能问题', '难度曲线不平滑']
        },
        {
          id: 3,
          title: '暗黑破坏神IV',
          summary: '暴雪回归其黑暗根源，带来了一款既现代又经典的ARPG体验。尽管有一些争议，但核心玩法非常出色。',
          score: 8.0,
          genre: 'ARPG',
          platforms: ['PC', 'PS5', 'Xbox'],
          reviewDate: '2023-08-10',
          author: '暗黑粉丝老张',
          coverImage: convertToLocalImage('https://picsum.photos/seed/diablo4/400/225.jpg'),
          pros: ['出色的战斗系统', '黑暗的视觉风格', '丰富的装备系统'],
          cons: ['后期内容不足', '微交易系统']
        }
      ]
    }
  },
  computed: {
    filteredReviews() {
      let result = this.reviews;
      
      // 平台筛选
      if (this.selectedPlatform !== 'all') {
        result = result.filter(review => 
          review.platforms.includes(this.selectedPlatform.toUpperCase())
        );
      }
      
      // 评分筛选
      if (this.selectedRating !== 'all') {
        const minScore = parseFloat(this.selectedRating);
        result = result.filter(review => review.score >= minScore);
      }
      
      return result;
    }
  },
  methods: {
    getScoreClass(score) {
      if (score >= 9) return 'excellent';
      if (score >= 8) return 'good';
      if (score >= 7) return 'average';
      return 'poor';
    },
    readFullReview(id) {
      this.$router.push('/review-detail/' + id);
    }
  }
}
</script>

<style scoped>
.content-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-8);
  background-color: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid rgba(0, 0, 0, 0.1);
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

.review-filters {
  display: flex;
  justify-content: center;
  gap: var(--space-6);
  margin-bottom: var(--space-10);
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.filter-group label {
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
}

.filter-group select {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg-card);
  color: var(--color-text-primary);
  font-size: var(--font-size-sm);
  cursor: pointer;
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: var(--space-8);
}

.review-card {
  background-color: var(--color-bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--color-border);
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-md);
}

.review-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.15);
  border-color: var(--color-primary);
}

.review-cover {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.review-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-normal);
}

.review-card:hover .review-cover img {
  transform: scale(1.05);
}

.review-score {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-lg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.score-excellent {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.score-good {
  background: linear-gradient(135deg, var(--color-primary), #2563eb);
  color: white;
}

.score-average {
  background: linear-gradient(135deg, #fbbd23, #f59e0b);
  color: white;
}

.score-poor {
  background: linear-gradient(135deg, #f87272, #ef4444);
  color: white;
}

.review-content {
  padding: var(--space-6);
}

.review-header {
  margin-bottom: var(--space-4);
}

.review-header h3 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin: 0 0 var(--space-2) 0;
  line-height: 1.3;
}

.review-platforms {
  display: flex;
  gap: var(--space-2);
}

.platform-badge {
  padding: var(--space-1) var(--space-2);
  background-color: var(--color-bg-secondary);
  color: var(--color-text-secondary);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.review-summary {
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin-bottom: var(--space-4);
  font-size: var(--font-size-sm);
}

.review-meta {
  display: flex;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
  flex-wrap: wrap;
}

.review-genre, .review-date, .review-author {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  padding: var(--space-1) var(--space-2);
  background-color: var(--color-bg-secondary);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
}

.review-pros-cons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.pros h4, .cons h4 {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  margin: 0 0 var(--space-2) 0;
}

.pros ul, .cons ul {
  margin: 0;
  padding-left: var(--space-4);
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.pros li, .cons li {
  margin-bottom: var(--space-1);
}

.read-full-btn {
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

.read-full-btn:hover {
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