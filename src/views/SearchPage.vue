<template>
  <div class="search-page">
    <div class="search-container">
      <!-- 搜索头部 -->
      <div class="search-header">
        <div class="search-input-container">
          <input 
            type="text" 
            class="search-input" 
            placeholder="搜索游戏、攻略、评测..." 
            v-model="searchQuery"
            @keyup.enter="performSearch"
          />
          <button class="search-button" @click="performSearch">
            <span class="search-icon">🔍</span>
          </button>
        </div>
        
        <!-- 高级筛选按钮 -->
        <button class="filter-toggle" @click="toggleFilters">
          <span class="filter-icon">⚙️</span>
          <span>高级筛选</span>
          <span class="filter-arrow" :class="{ expanded: showFilters }">▼</span>
        </button>
      </div>
      
      <!-- 高级筛选面板 -->
      <div v-if="showFilters" class="filter-panel">
        <div class="filter-section">
          <h3 class="filter-title">游戏类型</h3>
          <div class="filter-options">
            <label 
              v-for="category in gameCategories" 
              :key="category" 
              class="filter-option"
            >
              <input 
                type="checkbox" 
                :value="category" 
                v-model="selectedCategories"
              />
              <span>{{ category }}</span>
            </label>
          </div>
        </div>
        
        <div class="filter-section">
          <h3 class="filter-title">价格范围</h3>
          <div class="price-range">
            <div class="price-input">
              <label>最低价</label>
              <input 
                type="number" 
                min="0" 
                v-model="priceRange.min"
              />
            </div>
            <div class="price-separator">-</div>
            <div class="price-input">
              <label>最高价</label>
              <input 
                type="number" 
                min="0" 
                v-model="priceRange.max"
              />
            </div>
          </div>
        </div>
        
        <div class="filter-section">
          <h3 class="filter-title">评分</h3>
          <div class="rating-filter">
            <label 
              v-for="rating in ratingOptions" 
              :key="rating.value" 
              class="filter-option"
            >
              <input 
                type="radio" 
                :value="rating.value" 
                v-model="selectedRating"
                name="rating"
              />
              <span>{{ rating.label }}</span>
            </label>
          </div>
        </div>
        
        <div class="filter-actions">
          <button class="btn-secondary" @click="resetFilters">重置筛选</button>
          <button class="btn-primary" @click="applyFilters">应用筛选</button>
        </div>
      </div>
      
      <!-- 搜索结果标签页 -->
      <div class="search-tabs">
        <button 
          v-for="tab in searchTabs" 
          :key="tab.id"
          class="search-tab"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.name }}
          <span v-if="getTabCount(tab.id) > 0" class="tab-count">
            {{ getTabCount(tab.id) }}
          </span>
        </button>
      </div>
      
      <!-- 搜索结果内容 -->
      <div class="search-results">
        <!-- 游戏搜索结果 -->
        <div v-if="activeTab === 'games'" class="results-section">
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>正在搜索游戏...</p>
          </div>
          
          <div v-else-if="filteredGames.length > 0" class="games-grid">
            <div v-for="game in filteredGames" :key="game.id" class="game-card">
              <img :src="game.image" :alt="game.title" class="game-cover" />
              <div class="game-info">
                <h3 class="game-title">{{ game.title }}</h3>
                <div class="game-category">{{ game.category }}</div>
                <div class="game-rating">
                  <span 
                    v-for="star in 5" 
                    :key="star"
                    class="star"
                    :class="{ filled: star <= Math.floor(game.rating) }"
                  >
                    {{ star <= Math.floor(game.rating) ? '★' : '☆' }}
                  </span>
                  <span class="rating-value">{{ game.rating }}</span>
                </div>
                <div class="game-price">
                  <span v-if="game.isDiscounted" class="original-price">¥{{ game.price }}</span>
                  <span class="current-price">¥{{ game.discountPrice || game.price }}</span>
                </div>
                <button class="btn-view-game" @click="viewGame(game.id)">查看详情</button>
              </div>
            </div>
          </div>
          
          <div v-else class="empty-state">
            <div class="empty-icon">🎮</div>
            <h3>没有找到相关游戏</h3>
            <p>尝试使用其他关键词或调整筛选条件</p>
          </div>
        </div>
        
        <!-- 攻略搜索结果 -->
        <div v-if="activeTab === 'guides'" class="results-section">
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>正在搜索攻略...</p>
          </div>
          
          <div v-else-if="guides.length > 0" class="guides-list">
            <div v-for="guide in guides" :key="guide.id" class="guide-item">
              <h3 class="guide-title">{{ guide.title }}</h3>
              <p class="guide-summary">{{ guide.summary }}</p>
              <div class="guide-meta">
                <span class="guide-game">游戏: {{ guide.gameName }}</span>
                <span class="guide-author">作者: {{ guide.author }}</span>
                <span class="guide-date">{{ formatDate(guide.createdAt) }}</span>
              </div>
              <button class="btn-view-guide">查看攻略</button>
            </div>
          </div>
          
          <div v-else class="empty-state">
            <div class="empty-icon">📖</div>
            <h3>没有找到相关攻略</h3>
            <p>尝试使用其他关键词或调整筛选条件</p>
          </div>
        </div>
        
        <!-- 评测搜索结果 -->
        <div v-if="activeTab === 'reviews'" class="results-section">
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>正在搜索评测...</p>
          </div>
          
          <div v-else-if="reviews.length > 0" class="reviews-list">
            <div v-for="review in reviews" :key="review.id" class="review-item">
              <h3 class="review-title">{{ review.title }}</h3>
              <div class="review-rating">
                <span 
                  v-for="star in 5" 
                  :key="star"
                  class="star"
                  :class="{ filled: star <= review.rating }"
                >
                  {{ star <= review.rating ? '★' : '☆' }}
                </span>
              </div>
              <p class="review-summary">{{ review.summary }}</p>
              <div class="review-meta">
                <span class="review-game">游戏: {{ review.gameName }}</span>
                <span class="review-author">作者: {{ review.author }}</span>
                <span class="review-date">{{ formatDate(review.createdAt) }}</span>
              </div>
              <button class="btn-view-review">查看评测</button>
            </div>
          </div>
          
          <div v-else class="empty-state">
            <div class="empty-icon">⭐</div>
            <h3>没有找到相关评测</h3>
            <p>尝试使用其他关键词或调整筛选条件</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '@/stores/gameStore'

export default {
  name: 'SearchPage',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const gameStore = useGameStore()
    
    // 搜索相关状态
    const searchQuery = ref('')
    const activeTab = ref('games')
    const loading = ref(false)
    
    // 筛选相关状态
    const showFilters = ref(false)
    const selectedCategories = ref([])
    const priceRange = ref({ min: 0, max: 1000 })
    const selectedRating = ref(0)
    
    // 搜索结果
    const searchResults = ref({
      games: [],
      guides: [],
      reviews: []
    })
    
    // 搜索标签页
    const searchTabs = [
      { id: 'games', name: '游戏' },
      { id: 'guides', name: '攻略' },
      { id: 'reviews', name: '评测' }
    ]
    
    // 游戏分类
    const gameCategories = ['RPG', '动作', '策略', '射击', '冒险', '模拟', '竞速', '体育']
    
    // 评分选项
    const ratingOptions = [
      { value: 0, label: '全部' },
      { value: 4, label: '4星以上' },
      { value: 3, label: '3星以上' },
      { value: 2, label: '2星以上' },
      { value: 1, label: '1星以上' }
    ]
    
    // 模拟攻略数据
    const guides = ref([
      {
        id: 1,
        title: '《艾尔登法环》全Boss攻略',
        summary: '详细解析所有Boss的打法技巧和注意事项，助你轻松通关。',
        gameName: '艾尔登法环',
        author: '游戏达人',
        createdAt: '2023-06-15'
      },
      {
        id: 2,
        title: '《塞尔达传说：王国之泪》100%收集指南',
        summary: '包含所有克洛格种子、神庙解谜和隐藏要素的详细位置。',
        gameName: '塞尔达传说：王国之泪',
        author: '探索者',
        createdAt: '2023-05-20'
      }
    ])
    
    // 模拟评测数据
    const reviews = ref([
      {
        id: 1,
        title: '《博德之门3》深度评测：CRPG的巅峰之作',
        summary: '经过100小时的游玩，我认为这款游戏是近年来最出色的CRPG作品。',
        rating: 5,
        gameName: '博德之门3',
        author: '资深玩家',
        createdAt: '2023-08-10'
      },
      {
        id: 2,
        title: '《星空》评测：贝塞斯达的太空探索之旅',
        summary: '虽然有一些缺点，但总体来说是一款值得体验的太空RPG游戏。',
        rating: 4,
        gameName: '星空',
        author: '游戏评论家',
        createdAt: '2023-09-05'
      }
    ])
    
    // 过滤后的游戏
    const filteredGames = computed(() => {
      let games = searchResults.value.games
      
      // 应用分类筛选
      if (selectedCategories.value.length > 0) {
        games = games.filter(game => selectedCategories.value.includes(game.category))
      }
      
      // 应用价格筛选
      if (priceRange.value.min > 0 || priceRange.value.max < 1000) {
        games = games.filter(game => {
          const price = game.discountPrice || game.price
          return price >= priceRange.value.min && price <= priceRange.value.max
        })
      }
      
      // 应用评分筛选
      if (selectedRating.value > 0) {
        games = games.filter(game => game.rating >= selectedRating.value)
      }
      
      return games
    })
    
    // 获取标签页数量
    const getTabCount = (tabId) => {
      switch (tabId) {
        case 'games':
          return filteredGames.value.length
        case 'guides':
          return guides.value.length
        case 'reviews':
          return reviews.value.length
        default:
          return 0
      }
    }
    
    // 执行搜索
    const performSearch = async () => {
      if (!searchQuery.value.trim()) return
      
      loading.value = true
      
      try {
        // 搜索游戏
        const gameResult = await gameStore.searchForGames(searchQuery.value.trim())
        if (gameResult.success) {
          searchResults.value.games = gameResult.data
        }
        
        // 这里可以添加攻略和评测的搜索逻辑
        // 目前使用模拟数据
        
      } catch (error) {
        console.error('搜索失败:', error)
      } finally {
        loading.value = false
      }
    }
    
    // 切换筛选面板
    const toggleFilters = () => {
      showFilters.value = !showFilters.value
    }
    
    // 应用筛选
    const applyFilters = () => {
      // 筛选逻辑已在computed中实现
      showFilters.value = false
    }
    
    // 重置筛选
    const resetFilters = () => {
      selectedCategories.value = []
      priceRange.value = { min: 0, max: 1000 }
      selectedRating.value = 0
    }
    
    // 查看游戏详情
    const viewGame = (gameId) => {
      router.push(`/game/${gameId}`)
    }
    
    // 格式化日期
    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    }
    
    // 监听路由变化
    watch(() => route.query.q, (newQuery) => {
      if (newQuery) {
        searchQuery.value = newQuery
        performSearch()
      }
    }, { immediate: true })
    
    onMounted(() => {
      // 如果路由中有查询参数，执行搜索
      if (route.query.q) {
        searchQuery.value = route.query.q
        performSearch()
      }
    })
    
    return {
      searchQuery,
      activeTab,
      loading,
      showFilters,
      selectedCategories,
      priceRange,
      selectedRating,
      searchTabs,
      gameCategories,
      ratingOptions,
      filteredGames,
      guides,
      reviews,
      getTabCount,
      performSearch,
      toggleFilters,
      applyFilters,
      resetFilters,
      viewGame,
      formatDate
    }
  }
}
</script>

<style scoped>
.search-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 20px;
}

.search-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* 搜索头部 */
.search-header {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
}

.search-input-container {
  display: flex;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.search-input {
  flex: 1;
  padding: 15px 20px;
  background: transparent;
  border: none;
  color: white;
  font-size: 16px;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.search-input:focus {
  outline: none;
}

.search-button {
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-icon {
  font-size: 20px;
}

.filter-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
  align-self: flex-start;
}

.filter-toggle:hover {
  background: rgba(255, 255, 255, 0.2);
}

.filter-arrow {
  transition: transform 0.3s;
}

.filter-arrow.expanded {
  transform: rotate(180deg);
}

/* 筛选面板 */
.filter-panel {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.filter-section {
  margin-bottom: 20px;
}

.filter-title {
  color: white;
  font-size: 18px;
  margin-bottom: 10px;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-option {
  display: flex;
  align-items: center;
  gap: 5px;
  color: white;
  cursor: pointer;
}

.price-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.price-input {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.price-input label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.price-input input {
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: white;
  width: 100px;
}

.price-separator {
  color: white;
  font-weight: bold;
  margin-top: 20px;
}

.rating-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-actions {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
}

/* 搜索标签页 */
.search-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.search-tab {
  padding: 12px 20px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 5px;
}

.search-tab.active {
  color: white;
}

.search-tab.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 100%;
  height: 2px;
  background: #4a9eff;
}

.tab-count {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 10px;
}

/* 搜索结果 */
.search-results {
  min-height: 400px;
}

.results-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: rgba(255, 255, 255, 0.7);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.2);
  border-top: 4px solid #4a9eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 游戏网格 */
.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.game-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.3s;
}

.game-card:hover {
  transform: translateY(-5px);
}

.game-cover {
  width: 100%;
  height: 150px;
  object-fit: cover;
}

.game-info {
  padding: 15px;
}

.game-title {
  color: white;
  font-size: 16px;
  margin-bottom: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.game-category {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin-bottom: 10px;
}

.game-rating {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.star {
  color: #444;
  margin-right: 2px;
}

.star.filled {
  color: #ffc107;
}

.rating-value {
  color: rgba(255, 255, 255, 0.7);
  margin-left: 5px;
  font-size: 14px;
}

.game-price {
  margin-bottom: 15px;
}

.original-price {
  color: rgba(255, 255, 255, 0.5);
  text-decoration: line-through;
  margin-right: 8px;
  font-size: 14px;
}

.current-price {
  color: #4a9eff;
  font-weight: bold;
}

/* 攻略和评测列表 */
.guides-list, .reviews-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.guide-item, .review-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
}

.guide-title, .review-title {
  color: white;
  font-size: 18px;
  margin-bottom: 10px;
}

.guide-summary, .review-summary {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 15px;
}

.guide-meta, .review-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin-bottom: 15px;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.empty-state h3 {
  color: white;
  margin-bottom: 10px;
}

.empty-state p {
  color: rgba(255, 255, 255, 0.7);
}

/* 按钮样式 */
.btn-primary, .btn-secondary, .btn-view-game, .btn-view-guide, .btn-view-review {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

.btn-view-game, .btn-view-guide, .btn-view-review {
  background: #4a9eff;
  color: white;
}

.btn-view-game:hover, .btn-view-guide:hover, .btn-view-review:hover {
  background: #3a8eef;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-header {
    flex-direction: column;
  }
  
  .filter-panel {
    padding: 15px;
  }
  
  .games-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
  
  .guide-meta, .review-meta {
    flex-direction: column;
    gap: 5px;
  }
}
</style>