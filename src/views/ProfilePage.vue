<template>
  <div class="profile-page">
    <div class="profile-container">
      <!-- 个人信息头部 -->
      <div class="profile-header">
        <div class="avatar-section">
          <div class="user-avatar">{{ userStore.user?.avatar || '👤' }}</div>
          <div class="user-level">Lv.{{ userStore.user?.level || 1 }}</div>
        </div>
        
        <div class="user-info">
          <h1 class="username">{{ userStore.user?.username || '未登录用户' }}</h1>
          <p class="user-id">ID: {{ userStore.user?.id || '未知' }}</p>
          <p class="join-date">加入时间: {{ formatDate(userStore.user?.registrationDate) }}</p>
          
          <div class="user-badges" v-if="userStore.user?.badges?.length > 0">
            <span v-for="badge in userStore.user.badges" :key="badge" class="badge">{{ badge }}</span>
          </div>
        </div>
        
        <div class="user-stats">
          <div class="stat-item">
            <div class="stat-value">{{ userStore.user?.experience || 0 }}</div>
            <div class="stat-label">经验值</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ favoriteGames.length }}</div>
            <div class="stat-label">收藏游戏</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userPosts.length }}</div>
            <div class="stat-label">发帖数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userReviews.length }}</div>
            <div class="stat-label">评论数</div>
          </div>
        </div>
      </div>
      
      <!-- 个人中心导航 -->
      <div class="profile-nav">
        <button 
          v-for="tab in profileTabs" 
          :key="tab.id"
          class="nav-tab"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.name }}
        </button>
      </div>
      
      <!-- 个人中心内容 -->
      <div class="profile-content">
        <!-- 收藏的游戏 -->
        <div v-if="activeTab === 'favorites'" class="tab-content">
          <h2>收藏的游戏</h2>
          <div v-if="favoriteGames.length > 0" class="games-grid">
            <div v-for="game in favoriteGames" :key="game.id" class="game-card">
              <img :src="game.coverImage" :alt="game.name" class="game-cover">
              <div class="game-info">
                <h3>{{ game.name }}</h3>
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
                <div class="game-price">¥{{ game.price }}</div>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>还没有收藏任何游戏</p>
            <button class="btn-primary" @click="browseGames">浏览游戏</button>
          </div>
        </div>
        
        <!-- 我的帖子 -->
        <div v-if="activeTab === 'posts'" class="tab-content">
          <h2>我的帖子</h2>
          <div v-if="userPosts.length > 0" class="posts-list">
            <div v-for="post in userPosts" :key="post.id" class="post-item">
              <div class="post-title">{{ post.title }}</div>
              <div class="post-meta">
                <span>{{ formatDate(post.createdAt) }}</span>
                <span>{{ post.views }} 浏览</span>
                <span>{{ post.likes }} 点赞</span>
                <span>{{ post.comments.length }} 评论</span>
              </div>
              <div class="post-actions">
                <button class="btn-secondary" @click="viewPost(post.id)">查看</button>
                <button class="btn-secondary" @click="editPost(post.id)">编辑</button>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>还没有发布任何帖子</p>
            <button class="btn-primary" @click="createPost">发布帖子</button>
          </div>
        </div>
        
        <!-- 我的评论 -->
        <div v-if="activeTab === 'reviews'" class="tab-content">
          <h2>我的评论</h2>
          <div v-if="userReviews.length > 0" class="reviews-list">
            <div v-for="review in userReviews" :key="review.id" class="review-item">
              <div class="review-game" @click="viewGame(review.gameId)">{{ review.gameName }}</div>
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
              <div class="review-title">{{ review.title }}</div>
              <div class="review-content">{{ review.content }}</div>
              <div class="review-meta">
                <span>{{ formatDate(review.date) }}</span>
                <span>{{ review.helpfulCount }} 有帮助</span>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>还没有发表任何评论</p>
            <button class="btn-primary" @click="browseGames">浏览游戏</button>
          </div>
        </div>
        
        <!-- 账户设置 -->
        <div v-if="activeTab === 'settings'" class="tab-content">
          <h2>账户设置</h2>
          <div class="settings-form">
            <div class="form-group">
              <label for="username">用户名</label>
              <input 
                type="text" 
                id="username" 
                v-model="settingsForm.username" 
                class="form-input"
              >
            </div>
            
            <div class="form-group">
              <label for="email">邮箱</label>
              <input 
                type="email" 
                id="email" 
                v-model="settingsForm.email" 
                class="form-input"
              >
            </div>
            
            <div class="form-group">
              <label for="avatar">头像</label>
              <input 
                type="text" 
                id="avatar" 
                v-model="settingsForm.avatar" 
                class="form-input"
                placeholder="输入emoji作为头像"
              >
              <div class="avatar-preview">{{ settingsForm.avatar || '👤' }}</div>
            </div>
            
            <div class="form-actions">
              <button class="btn-primary" @click="saveSettings">保存设置</button>
              <button class="btn-secondary" @click="resetSettings">重置</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { useGameStore } from '@/stores/gameStore'
import { useForumStore } from '@/stores/forumStore'

export default {
  name: 'ProfilePage',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const gameStore = useGameStore()
    const forumStore = useForumStore()
    const showNotification = inject('showNotification')
    
    const activeTab = ref('favorites')
    
    // 个人中心标签
    const profileTabs = [
      { id: 'favorites', name: '收藏的游戏' },
      { id: 'posts', name: '我的帖子' },
      { id: 'reviews', name: '我的评论' },
      { id: 'settings', name: '账户设置' }
    ]
    
    // 设置表单
    const settingsForm = ref({
      username: '',
      email: '',
      avatar: ''
    })
    
    // 收藏的游戏
    const favoriteGames = computed(() => {
      if (!userStore.user?.favorites) return []
      
      return userStore.user.favorites.map(gameId => {
        return gameStore.getGameById(gameId) || {
          id: gameId,
          name: '未知游戏',
          coverImage: '/placeholder-game.jpg',
          rating: 0,
          price: 0
        }
      })
    })
    
    // 用户的帖子
    const userPosts = ref([])
    
    // 加载用户帖子
    const loadUserPosts = async () => {
      if (!userStore.user?.posts) return
      
      try {
        const posts = []
        
        for (const postId of userStore.user.posts) {
          const post = forumStore.getPostById(postId)
          if (post) {
            // 从gameStore获取游戏信息
            const gameResult = await gameStore.fetchGameById(post.gameId)
            const game = gameResult.success ? gameResult.data : null
            
            posts.push({
              ...post,
              gameTitle: game ? game.title : '未知游戏',
              gameImage: game ? game.image : 'https://picsum.photos/seed/default/100/100.jpg'
            })
          } else {
            posts.push({
              id: postId,
              title: '未知帖子',
              createdAt: new Date(),
              views: 0,
              likes: 0,
              comments: []
            })
          }
        }
        
        userPosts.value = posts
      } catch (error) {
        console.error('加载用户帖子失败:', error)
      }
    }
    
    // 用户的评论
    const userReviews = ref([])
    
    // 加载用户评论
    const loadUserReviews = async () => {
      if (!userStore.user?.reviews) return
      
      try {
        const reviews = []
        
        for (const reviewId of userStore.user.reviews) {
          // 从userStore获取用户评分数据
          const userRatings = userStore.user.gameRatings || {}
          
          // 查找对应的游戏评分
          for (const [gameId, rating] of Object.entries(userRatings)) {
            // 假设评论ID与游戏ID相关联，实际应用中可能需要更复杂的关联逻辑
            if (reviewId.includes(gameId) || reviewId === `review-${gameId}`) {
              // 从gameStore获取游戏信息
              const gameResult = await gameStore.fetchGameById(gameId)
              const game = gameResult.success ? gameResult.data : null
              
              reviews.push({
                id: reviewId,
                gameId: gameId,
                gameName: game ? game.title : '未知游戏',
                gameImage: game ? game.image : 'https://picsum.photos/seed/default/100/100.jpg',
                rating: rating,
                title: `我对《${game ? game.title : '未知游戏'}》的评测`,
                content: `我在${formatDate(new Date().toISOString())}给这款游戏打了${rating}星评价。`,
                date: new Date(),
                helpfulCount: 0
              })
              break
            }
          }
        }
        
        userReviews.value = reviews
      } catch (error) {
        console.error('加载用户评论失败:', error)
      }
    }
    
    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return '未知'
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    }
    
    // 浏览游戏
    const browseGames = () => {
      router.push('/')
    }
    
    // 创建帖子
    const createPost = () => {
      router.push('/community')
    }
    
    // 查看帖子
    const viewPost = (postId) => {
      router.push(`/post/${postId}`)
    }
    
    // 编辑帖子
    const editPost = (postId) => {
      router.push(`/post/${postId}?edit=true`)
    }
    
    // 查看游戏详情
    const viewGame = (gameId) => {
      router.push(`/game/${gameId}`)
    }
    
    // 初始化设置表单
    const initSettingsForm = () => {
      if (userStore.user) {
        settingsForm.value = {
          username: userStore.user.username || '',
          email: userStore.user.email || '',
          avatar: userStore.user.avatar || ''
        }
      }
    }
    
    // 保存设置
    const saveSettings = () => {
      if (!userStore.user) return
      
      userStore.updateUser(settingsForm.value)
      showNotification?.('设置已保存', 'success', 2000)
    }
    
    // 重置设置
    const resetSettings = () => {
      initSettingsForm()
      showNotification?.('设置已重置', 'info', 2000)
    }
    
    onMounted(() => {
      // 检查用户是否登录
      if (!userStore.isLoggedIn) {
        router.push('/auth')
        return
      }
      
      // 初始化设置表单
      initSettingsForm()
      
      // 加载用户帖子
      loadUserPosts()
      
      // 加载用户评论
      loadUserReviews()
    })
    
    return {
      activeTab,
      profileTabs,
      settingsForm,
      favoriteGames,
      userPosts,
      userReviews,
      userStore,
      formatDate,
      browseGames,
      createPost,
      viewPost,
      editPost,
      viewGame,
      saveSettings,
      resetSettings,
      loadUserPosts,
      loadUserReviews
    }
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 20px;
}

.profile-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* 个人信息头部 */
.profile-header {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 30px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  font-size: 80px;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.user-level {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
}

.user-info {
  flex: 1;
}

.username {
  color: white;
  font-size: 28px;
  margin-bottom: 10px;
}

.user-id, .join-date {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.user-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 15px;
}

.badge {
  background: rgba(255, 255, 255, 0.1);
  color: #f0f0f0;
  padding: 5px 10px;
  border-radius: 15px;
  font-size: 12px;
}

.user-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  text-align: center;
  min-width: 80px;
}

.stat-value {
  color: #4a9eff;
  font-size: 24px;
  font-weight: bold;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

/* 个人中心导航 */
.profile-nav {
  display: flex;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 5px;
  margin-bottom: 30px;
  overflow-x: auto;
}

.nav-tab {
  flex: 1;
  padding: 12px 20px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s;
  white-space: nowrap;
}

.nav-tab.active {
  background: rgba(74, 158, 255, 0.2);
  color: white;
}

.nav-tab:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* 个人中心内容 */
.tab-content {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 30px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.tab-content h2 {
  color: white;
  margin-bottom: 20px;
  font-size: 24px;
}

/* 游戏网格 */
.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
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
  height: 120px;
  object-fit: cover;
}

.game-info {
  padding: 15px;
}

.game-info h3 {
  color: white;
  font-size: 16px;
  margin-bottom: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
  color: #4a9eff;
  font-weight: bold;
}

/* 帖子列表 */
.posts-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.post-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.post-title {
  color: white;
  font-size: 18px;
  margin-bottom: 10px;
}

.post-meta {
  display: flex;
  gap: 15px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.post-actions {
  display: flex;
  gap: 10px;
}

/* 评论列表 */
.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
}

.review-game {
  color: #4a9eff;
  font-weight: bold;
  margin-bottom: 10px;
  cursor: pointer;
  transition: color 0.3s;
}

.review-game:hover {
  color: #6bb0ff;
  text-decoration: underline;
}

.review-rating {
  margin-bottom: 10px;
}

.review-title {
  color: white;
  font-size: 18px;
  margin-bottom: 10px;
}

.review-content {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 10px;
}

.review-meta {
  display: flex;
  gap: 15px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

/* 设置表单 */
.settings-form {
  max-width: 500px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  color: white;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 16px;
}

.form-input:focus {
  outline: none;
  border-color: #4a9eff;
}

.avatar-preview {
  margin-top: 10px;
  font-size: 40px;
  text-align: center;
}

.form-actions {
  display: flex;
  gap: 15px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 40px;
  color: rgba(255, 255, 255, 0.7);
}

.empty-state p {
  margin-bottom: 20px;
  font-size: 18px;
}

/* 按钮样式 */
.btn-primary, .btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .user-stats {
    width: 100%;
    justify-content: space-around;
  }
  
  .profile-nav {
    flex-wrap: nowrap;
    overflow-x: auto;
  }
  
  .nav-tab {
    flex: none;
    padding: 10px 15px;
    font-size: 14px;
  }
  
  .post-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .post-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>