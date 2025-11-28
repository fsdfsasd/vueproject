<template>
  <div class="game-detail-page">
    <!-- 顶部导航栏 -->
    <header class="main-header">
      <div class="header-content">
        <router-link to="/" class="back-link">
          <svg class="back-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 10L5 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M10 15L5 10L10 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          返回首页
        </router-link>
        
        <div class="logo-section">
          <img src="/favicon.ico" alt="次元回廊" class="logo-img">
          <span class="logo-text">次元回廊</span>
        </div>
        
        <div class="user-section">
          <button class="login-btn">登录</button>
        </div>
      </div>
    </header>
    
    <!-- 游戏基本信息 -->
    <div class="game-header-section">
      <div class="game-cover-container">
        <img :src="gameData.coverImage" :alt="gameData.name" class="game-cover">
        <div class="game-platforms">
          <span v-for="platform in gameData.platforms" :key="platform" class="platform-badge">{{ platform }}</span>
        </div>
      </div>
      
      <div class="game-info">
        <h1 class="game-title">{{ gameData.name }}</h1>
        
        <div class="game-meta">
          <div class="game-rating">
            <span class="rating-score">{{ gameData.overallRating }}</span>
            <div class="rating-stars">
              <span 
                v-for="star in 5" 
                :key="star"
                class="star"
                :class="{ filled: star <= Math.floor(gameData.overallRating) }"
              >
                {{ star <= Math.floor(gameData.overallRating) ? '★' : '☆' }}
              </span>
            </div>
            <span class="rating-count">({{ gameData.reviewCount }} 条评论)</span>
          </div>
          
          <div class="game-price">
            <span v-if="gameData.hasDiscount" class="original-price">{{ gameData.originalPrice }}</span>
            <span class="current-price">{{ gameData.price }}</span>
            <span v-if="gameData.hasDiscount" class="discount-badge">{{ gameData.discountPercentage }}% OFF</span>
          </div>
        </div>
        
        <div class="game-tags">
          <span v-for="tag in gameData.tags" :key="tag" class="game-tag">{{ tag }}</span>
        </div>
        
        <div class="game-actions">
          <button class="buy-btn">立即购买</button>
          <button class="wishlist-btn">加入愿望单</button>
          <button class="share-btn">分享</button>
        </div>
      </div>
    </div>
    
    <!-- 游戏详情导航 -->
    <div class="game-detail-nav">
      <button 
        v-for="tab in detailTabs" 
        :key="tab.id"
        class="detail-tab"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        {{ tab.name }}
      </button>
    </div>
    
    <!-- 游戏详情内容 -->
    <div class="game-detail-content">
      <!-- 游戏简介 -->
      <div v-if="activeTab === 'description'" class="description-section">
        <h2>游戏简介</h2>
        <div class="description-content">
          {{ gameData.description }}
        </div>
        
        <div class="game-features">
          <h3>游戏特色</h3>
          <ul>
            <li v-for="feature in gameData.features" :key="feature">{{ feature }}</li>
          </ul>
        </div>
        
        <div class="system-requirements">
          <h3>系统需求</h3>
          
          <div class="requirements-section">
            <h4>最低配置</h4>
            <ul>
              <li><strong>操作系统:</strong> {{ gameData.systemRequirements.minimum.os }}</li>
              <li><strong>处理器:</strong> {{ gameData.systemRequirements.minimum.processor }}</li>
              <li><strong>内存:</strong> {{ gameData.systemRequirements.minimum.memory }}</li>
              <li><strong>显卡:</strong> {{ gameData.systemRequirements.minimum.graphics }}</li>
              <li><strong>存储空间:</strong> {{ gameData.systemRequirements.minimum.storage }}</li>
            </ul>
          </div>
          
          <div class="requirements-section">
            <h4>推荐配置</h4>
            <ul>
              <li><strong>操作系统:</strong> {{ gameData.systemRequirements.recommended.os }}</li>
              <li><strong>处理器:</strong> {{ gameData.systemRequirements.recommended.processor }}</li>
              <li><strong>内存:</strong> {{ gameData.systemRequirements.recommended.memory }}</li>
              <li><strong>显卡:</strong> {{ gameData.systemRequirements.recommended.graphics }}</li>
              <li><strong>存储空间:</strong> {{ gameData.systemRequirements.recommended.storage }}</li>
            </ul>
          </div>
        </div>
      </div>
      
      <!-- 游戏截图 -->
      <div v-else-if="activeTab === 'screenshots'" class="screenshots-section">
        <h2>游戏截图</h2>
        <div class="screenshot-grid">
          <img 
            v-for="(screenshot, index) in gameData.screenshots" 
            :key="index"
            :src="screenshot" 
            :alt="`${gameData.name} 截图 ${index + 1}`"
            class="screenshot-item"
          >
        </div>
      </div>
      
      <!-- 游戏评论（集成评分系统） -->
      <div v-else-if="activeTab === 'reviews'" class="reviews-section">
        <GameReviews 
          :gameId="gameData.id" 
          :gameName="gameData.name"
        />
      </div>
      
      <!-- 讨论区 -->
      <div v-else-if="activeTab === 'discussions'" class="discussions-section">
        <GameForum />
      </div>
    </div>
    
    <!-- 页脚 -->
    <footer class="main-footer">
      <div class="footer-content">
        <p>© 2024 次元回廊 - 游戏社区平台</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import GameReviews from '../components/GameReviews.vue'
import GameForum from '../components/GameForum.vue'

export default {
  name: 'GameDetail',
  components: {
    GameReviews,
    GameForum
  },
  setup() {
    const route = useRoute()
    const activeTab = ref('description')
    
    // 详情页标签
    const detailTabs = [
      { id: 'description', name: '游戏简介' },
      { id: 'screenshots', name: '截图' },
      { id: 'reviews', name: '评分与评论' },
      { id: 'discussions', name: '讨论区' }
    ]
    
    // 模拟游戏数据
    const gameData = ref({
      id: route.params.id || '1',
      name: '星际战争：银河指挥官',
      coverImage: '/favicon.ico',
      overallRating: 4.7,
      reviewCount: 1254,
      price: '¥199.00',
      originalPrice: '¥299.00',
      hasDiscount: true,
      discountPercentage: 33,
      platforms: ['PC', 'PS5', 'Xbox Series X'],
      tags: ['太空战略', '多人游戏', '开放世界', '策略'],
      description: '《星际战争：银河指挥官》是一款史诗级太空战略游戏，玩家将扮演一名星际舰队指挥官，在浩瀚的宇宙中探索未知星域，与其他文明交流或对抗，建立自己的太空帝国。游戏拥有深度的战略系统、丰富的科技树和震撼的太空战斗场景，让玩家体验真正的星际征服。',
      features: [
        '探索超过100个独特星系和行星',
        '指挥超过50种不同类型的太空船',
        '建立和管理太空站和殖民地',
        '研究超过200项科技',
        '与多达30个不同的外星文明互动',
        '支持多人游戏，最多可容纳16名玩家同时游戏',
        '动态事件系统，每次游戏体验都不同'
      ],
      screenshots: [
        '/favicon.ico',
        '/favicon.ico',
        '/favicon.ico',
        '/favicon.ico'
      ],
      systemRequirements: {
        minimum: {
          os: 'Windows 10 64-bit',
          processor: 'Intel Core i5-4460 / AMD Ryzen 3 1200',
          memory: '8 GB RAM',
          graphics: 'NVIDIA GeForce GTX 960 / AMD Radeon RX 470',
          storage: '50 GB 可用空间'
        },
        recommended: {
          os: 'Windows 10/11 64-bit',
          processor: 'Intel Core i7-8700K / AMD Ryzen 7 3700X',
          memory: '16 GB RAM',
          graphics: 'NVIDIA GeForce RTX 2070 / AMD Radeon RX 5700 XT',
          storage: '50 GB SSD'
        }
      }
    })
    
    return {
      activeTab,
      detailTabs,
      gameData
    }
  }
}
</script>

<style scoped>
.game-detail-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: #ffffff;
}

/* 顶部导航栏 */
.main-header {
  background: rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-link {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ffffff;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.back-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.back-icon {
  color: #ffffff;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-img {
  width: 40px;
  height: 40px;
  border-radius: 8px;
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
  color: #ffffff;
}

.login-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.login-btn:hover {
  background: #5b6ee1;
  transform: translateY(-2px);
}

/* 游戏基本信息 */
.game-header-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  display: flex;
  gap: 40px;
}

.game-cover-container {
  position: relative;
  flex: 0 0 300px;
}

.game-cover {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
  transition: transform 0.3s ease;
}

.game-cover:hover {
  transform: translateY(-10px);
}

.game-platforms {
  position: absolute;
  bottom: 20px;
  left: 20px;
  display: flex;
  gap: 8px;
}

.platform-badge {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.game-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.game-title {
  font-size: 36px;
  font-weight: bold;
  margin: 0;
  background: linear-gradient(135deg, #ffffff 0%, #cccccc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.game-meta {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 20px;
}

.game-rating {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-score {
  font-size: 32px;
  font-weight: bold;
  color: #f59e0b;
}

.rating-stars .star {
  font-size: 20px;
  color: #444444;
}

.rating-stars .star.filled {
  color: #f59e0b;
}

.rating-count {
  color: #999999;
  font-size: 14px;
}

.game-price {
  display: flex;
  align-items: center;
  gap: 12px;
}

.original-price {
  color: #999999;
  text-decoration: line-through;
  font-size: 20px;
}

.current-price {
  font-size: 32px;
  font-weight: bold;
  color: #10b981;
}

.discount-badge {
  background: #ef4444;
  color: white;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 500;
}

.game-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.game-tag {
  background: rgba(255, 255, 255, 0.1);
  padding: 6px 16px;
  border-radius: 16px;
  font-size: 14px;
  color: #cccccc;
  transition: all 0.3s ease;
}

.game-tag:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.game-actions {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.buy-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 2;
}

.buy-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.4);
}

.wishlist-btn, .share-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 14px 20px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
}

.wishlist-btn:hover, .share-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

/* 详情导航 */
.game-detail-nav {
  background: rgba(15, 23, 42, 0.8);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: sticky;
  top: 76px;
  z-index: 90;
}

.game-detail-nav > div {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  overflow-x: auto;
  scrollbar-width: none;
}

.game-detail-nav > div::-webkit-scrollbar {
  display: none;
}

.detail-tab {
  background: none;
  color: #999999;
  border: none;
  padding: 16px 32px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  position: relative;
}

.detail-tab:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.05);
}

.detail-tab.active {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.05);
}

.detail-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 20%;
  width: 60%;
  height: 3px;
  background: #667eea;
  border-radius: 3px;
}

/* 详情内容 */
.game-detail-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* 简介部分 */
.description-section {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.description-section h2 {
  font-size: 28px;
  font-weight: bold;
  margin: 0;
  color: #ffffff;
}

.description-content {
  font-size: 16px;
  line-height: 1.8;
  color: #cccccc;
  background: rgba(255, 255, 255, 0.03);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.game-features h3,
.system-requirements h3 {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: #ffffff;
}

.game-features ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.game-features li {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #cccccc;
  font-size: 15px;
}

.game-features li::before {
  content: '✓';
  color: #10b981;
  font-weight: bold;
  font-size: 18px;
  flex-shrink: 0;
}

.system-requirements {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.requirements-section {
  background: rgba(255, 255, 255, 0.03);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.requirements-section h4 {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: #ffffff;
}

.requirements-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.requirements-section li {
  color: #cccccc;
  font-size: 15px;
  line-height: 1.5;
}

.requirements-section li strong {
  color: #ffffff;
}

/* 截图部分 */
.screenshots-section {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.screenshots-section h2 {
  font-size: 28px;
  font-weight: bold;
  margin: 0;
  color: #ffffff;
}

.screenshot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.screenshot-item {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
  transition: transform 0.3s ease;
  cursor: pointer;
}

.screenshot-item:hover {
  transform: translateY(-5px);
}

/* 页脚 */
.main-footer {
  background: rgba(15, 23, 42, 0.9);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 60px;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px;
  text-align: center;
}

.footer-content p {
  color: #999999;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .game-header-section {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .game-cover-container {
    flex: 0 0 auto;
    width: 250px;
  }
  
  .game-meta {
    justify-content: center;
  }
  
  .game-actions {
    flex-direction: column;
  }
  
  .game-features ul {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .header-content {
    padding: 12px 16px;
  }
  
  .game-title {
    font-size: 28px;
  }
  
  .rating-score {
    font-size: 24px;
  }
  
  .current-price {
    font-size: 24px;
  }
  
  .game-detail-nav {
    top: 68px;
  }
  
  .detail-tab {
    padding: 14px 20px;
    font-size: 14px;
  }
  
  .game-detail-content {
    padding: 24px 16px;
  }
  
  .screenshot-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
}
</style>