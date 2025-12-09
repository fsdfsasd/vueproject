<template>
  <div class="game-detail-page">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>正在加载游戏数据...</p>
    </div>
    
    <!-- 游戏详情内容 -->
    <div v-else>
    <!-- 顶部导航栏 -->
    <header class="main-header">
      <div class="header-content">
        <router-link to="/recommended-games" class="back-link">
          <svg class="back-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 10L5 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M10 15L5 10L10 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          返回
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
        <img :src="gameData.image || gameData.coverImage" :alt="gameData.title || gameData.name" class="game-cover">
        <div class="game-platforms">
          <span v-for="platform in gameData.platforms" :key="platform" class="platform-badge">{{ platform }}</span>
        </div>
      </div>
      
      <div class="game-info">
        <h1 class="game-title">{{ gameData.title || gameData.name }}</h1>
        
        <div class="game-meta">
          <div class="game-rating">
            <span class="rating-score">{{ gameData.rating || gameData.overallRating }}</span>
            <div class="rating-stars">
              <span 
                v-for="star in 5" 
                :key="star"
                class="star"
                :class="{ filled: star <= Math.floor(gameData.rating || gameData.overallRating) }"
              >
                {{ star <= Math.floor(gameData.rating || gameData.overallRating) ? '★' : '☆' }}
              </span>
            </div>
            <span class="rating-count">({{ gameData.reviewCount || 0 }} 条评论)</span>
          </div>
          
          <div class="user-rating" v-if="userStore && userStore.isLoggedIn">
            <div class="user-rating-label">你的评分:</div>
            <div class="user-rating-stars">
              <span 
                v-for="star in 5" 
                :key="star"
                class="user-star"
                :class="{ filled: star <= userRating }"
                @click="rateGame(star)"
              >
                {{ star <= userRating ? '★' : '☆' }}
              </span>
            </div>
          </div>
          
          <div class="game-price">
            <span v-if="gameData.isDiscounted || gameData.hasDiscount" class="original-price">{{ gameData.discountPrice || gameData.originalPrice }}</span>
            <span class="current-price">{{ gameData.price }}</span>
            <span v-if="gameData.isDiscounted || gameData.hasDiscount" class="discount-badge">{{ calculateDiscountPercentage(gameData) }}% OFF</span>
          </div>
        </div>
        
        <div class="game-tags">
          <span v-for="tag in gameData.tags" :key="tag" class="game-tag">{{ tag }}</span>
        </div>
        
        <div class="game-actions">
          <button class="buy-btn" @click="handleBuyGame">立即购买</button>
          <button 
            class="wishlist-btn" 
            :class="{ active: isFavorited }"
            @click="toggleFavorite"
          >
            {{ isFavorited ? '已收藏' : '加入愿望单' }}
          </button>
          <button class="share-btn" @click="handleShareGame">分享</button>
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
          
          <div class="requirements-section" v-if="gameData.systemRequirements && gameData.systemRequirements.minimum">
            <h4>最低配置</h4>
            <ul>
              <li><strong>操作系统:</strong> {{ gameData.systemRequirements.minimum.os || '未知' }}</li>
              <li><strong>处理器:</strong> {{ gameData.systemRequirements.minimum.processor || '未知' }}</li>
              <li><strong>内存:</strong> {{ gameData.systemRequirements.minimum.memory || '未知' }}</li>
              <li><strong>显卡:</strong> {{ gameData.systemRequirements.minimum.graphics || '未知' }}</li>
              <li><strong>存储空间:</strong> {{ gameData.systemRequirements.minimum.storage || '未知' }}</li>
            </ul>
          </div>
          
          <div class="requirements-section" v-if="gameData.systemRequirements && gameData.systemRequirements.recommended">
            <h4>推荐配置</h4>
            <ul>
              <li><strong>操作系统:</strong> {{ gameData.systemRequirements.recommended.os || '未知' }}</li>
              <li><strong>处理器:</strong> {{ gameData.systemRequirements.recommended.processor || '未知' }}</li>
              <li><strong>内存:</strong> {{ gameData.systemRequirements.recommended.memory || '未知' }}</li>
              <li><strong>显卡:</strong> {{ gameData.systemRequirements.recommended.graphics || '未知' }}</li>
              <li><strong>存储空间:</strong> {{ gameData.systemRequirements.recommended.storage || '未知' }}</li>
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
            :alt="`${gameData.title || gameData.name} 截图 ${index + 1}`"
            class="screenshot-item"
          >
        </div>
      </div>
      
      <!-- 游戏评论（集成评分系统） -->
      <div v-else-if="activeTab === 'reviews'" class="reviews-section">
        <GameReviews 
          :gameId="gameData.id" 
          :gameName="gameData.title || gameData.name"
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
  </div>
</template>

<script>
import { ref, onMounted, watch, computed, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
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
    const router = useRouter()
    const gameStore = useGameStore()
    const userStore = useUserStore()
    const activeTab = ref('description')
    const isLoading = ref(true)
    
    // 详情页标签
    const detailTabs = [
      { id: 'description', name: '游戏简介' },
      { id: 'screenshots', name: '截图' },
      { id: 'reviews', name: '评分与评论' },
      { id: 'discussions', name: '讨论区' }
    ]
    
    // 游戏数据
    const gameData = ref({
      id: '',
      name: '',
      coverImage: '',
      overallRating: 0,
      reviewCount: 0,
      price: '',
      originalPrice: '',
      hasDiscount: false,
      discountPercentage: 0,
      platforms: [],
      tags: [],
      description: '',
      features: [],
      screenshots: [],
      systemRequirements: {
        minimum: {
          os: '',
          processor: '',
          memory: '',
          graphics: '',
          storage: ''
        },
        recommended: {
          os: '',
          processor: '',
          memory: '',
          graphics: '',
          storage: ''
        }
      }
    })
    
    // 加载游戏数据
    const loadGameData = async () => {
      isLoading.value = true
      try {
        // 从路由参数获取游戏ID
        const gameId = route.params.id
        
        // 从gameStore获取游戏数据
        const result = await gameStore.fetchGameById(gameId)
        
        if (result && result.success && result.data) {
          gameData.value = result.data
          
          // 加载用户评分
          if (userStore && userStore.isLoggedIn) {
            userRating.value = userStore.getGameRating(gameId)
          }
        } else {
          // 如果找不到游戏，显示错误信息
          console.error('游戏未找到:', gameId, result?.error || '未知错误')
          // 可以在这里添加错误处理，比如重定向到404页面
        }
      } catch (error) {
        console.error('加载游戏数据失败:', error)
      } finally {
        isLoading.value = false
      }
    }
    
    // 计算折扣百分比
    const calculateDiscountPercentage = (game) => {
      if (game.isDiscounted && game.discountPrice && game.price) {
        return Math.round((1 - game.discountPrice / game.price) * 100)
      } else if (game.hasDiscount && game.originalPrice && game.price) {
        return Math.round((1 - game.price / game.originalPrice) * 100)
      }
      return 0
    }
    
    // 获取通知方法
    const showNotification = inject('showNotification')
    
    // 用户评分
    const userRating = ref(0)
    
    // 评分游戏
    const rateGame = (rating) => {
      if (!userStore || !userStore.isLoggedIn) {
        // 如果用户未登录，重定向到登录页面
        if (userStore) {
          userStore.setRedirectAfterLogin(route.fullPath)
        }
        router.push('/auth')
        return
      }
      
      userRating.value = rating
      userStore.addGameRating(gameData.value.id, rating)
      
      // 显示通知
      const ratingText = rating === 5 ? '满分' : `${rating}星`
      showNotification?.(`你已为游戏评分: ${ratingText}`, 'success', 2000)
    }
    
    // 处理购买游戏
    const handleBuyGame = () => {
      if (!userStore || !userStore.isLoggedIn) {
        // 如果用户未登录，重定向到登录页面
        if (userStore) {
          userStore.setRedirectAfterLogin(route.fullPath)
        }
        router.push('/auth')
        return
      }
      
      // 特殊处理：游戏ID为game-7时跳转到Monster Hunter Wilds官网
      if (gameData.value.id === 'game-7') {
        window.open('https://www.monsterhunter.com/wilds/zh-hans/', '_blank')
        return
      }
      
      // 在这里添加购买游戏的逻辑
      console.log('购买游戏:', gameData.value.name)
      // 可以调用API处理购买
    }
    
    // 处理添加到愿望单
    const handleAddToWishlist = () => {
      if (!userStore || !userStore.isLoggedIn) {
        // 如果用户未登录，重定向到登录页面
        if (userStore) {
          userStore.setRedirectAfterLogin(route.fullPath)
        }
        router.push('/auth')
        return
      }
      
      // 添加到用户收藏
      userStore.addFavoriteGame(gameData.value.id)
      console.log('添加到愿望单:', gameData.value.name)
    }
    
    // 切换收藏状态
    const isFavorited = computed(() => {
      return userStore ? userStore.isGameFavorited(gameData.value.id) : false
    })
    
    const toggleFavorite = () => {
      if (!userStore || !userStore.isLoggedIn) {
        // 如果用户未登录，重定向到登录页面
        if (userStore) {
          userStore.setRedirectAfterLogin(route.fullPath)
        }
        router.push('/auth')
        return
      }
      
      if (isFavorited.value) {
        userStore.removeFromFavorites(gameData.value.id)
        showNotification?.('已从收藏中移除', 'info', 2000)
      } else {
        userStore.addToFavorites(gameData.value.id)
        showNotification?.('已添加到收藏', 'success', 2000)
      }
    }
    
    // 处理分享游戏
    const handleShareGame = () => {
      // 实现分享功能
      if (navigator.share) {
        navigator.share({
          title: gameData.value.title || gameData.value.name,
          text: gameData.value.description,
          url: window.location.href
        }).catch(err => console.log('分享失败:', err))
      } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href)
          .then(() => console.log('链接已复制到剪贴板'))
          .catch(err => console.error('复制链接失败:', err))
      }
    }
    
    // 监听路由参数变化，重新加载游戏数据
    watch(() => route.params.id, () => {
      loadGameData()
    })
    
    // 组件挂载时加载游戏数据
    onMounted(() => {
      loadGameData()
    })
    
    return {
      activeTab,
      detailTabs,
      gameData,
      isLoading,
      userRating,
      isFavorited,
      handleBuyGame,
      handleAddToWishlist,
      toggleFavorite,
      handleShareGame,
      rateGame,
      calculateDiscountPercentage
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

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 50vh;
  padding: 2rem;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #667eea;
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-container p {
  font-size: 1.2rem;
  color: #ddd;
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

.user-rating {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-rating-label {
  font-size: 14px;
  color: #aaa;
}

.user-rating-stars {
  display: flex;
  gap: 2px;
}

.user-star {
  cursor: pointer;
  color: #ddd;
  font-size: 16px;
  transition: color 0.2s;
}

.user-star:hover {
  color: #f59e0b;
}

.user-star.filled {
  color: #f59e0b;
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

.wishlist-btn.active {
  background: rgba(255, 82, 82, 0.2);
  border-color: #ff5252;
  color: #ff5252;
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