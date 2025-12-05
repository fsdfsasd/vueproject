<template>
  <div class="profile-center">
    <div class="profile-container">
      <!-- 个人信息头部 -->
      <div class="profile-header">
        <!-- 调试信息 -->
        <div class="debug-info" style="background: rgba(255,0,0,0.1); padding: 10px; margin-bottom: 20px; border-radius: 5px;">
          <p>调试信息:</p>
          <p>userStore.user存在: {{ userStore?.user ? 'true' : 'false' }}</p>
          <p>userData存在: {{ !!userData }}</p>
          <p>userData.username: {{ userData.username || '未定义' }}</p>
          <p>userData.level: {{ userData.level || '未定义' }}</p>
          <p>userStore.isLoggedIn: {{ userStore?.isLoggedIn || 'false' }}</p>
        </div>
        
        <div class="avatar-section">
          <div class="user-avatar">{{ userData.avatar || '👤' }}</div>
          <div class="user-level">Lv.{{ userData.level || 1 }}</div>
        </div>
        
        <div class="user-info">
          <h1 class="username">{{ userData.username || userStore.user?.username || '未登录用户' }}</h1>
          <p class="user-id">ID: {{ userData.id || userStore.user?.id || '未知' }}</p>
          <p class="join-date">加入时间: {{ formatDate(userData.registrationDate || userStore.user?.registrationDate) }}</p>
          
          <div class="user-badges" v-if="(userData.badges || userStore.user?.badges) && (userData.badges?.length > 0 || userStore.user?.badges?.length > 0)">
            <span v-for="badge in (userData.badges || userStore.user?.badges)" :key="badge" class="badge">{{ badge }}</span>
          </div>
        </div>
        
        <div class="user-stats">
          <div class="stat-item">
            <div class="stat-value">{{ userData.experience || userStore.user?.experience || 0 }}</div>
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
        
        <div class="user-actions">
          <button class="btn primary">编辑资料</button>
          <button class="btn secondary">账号设置</button>
          <button class="btn danger" @click="logout">退出登录</button>
          <button class="btn warning" @click="resetAndLogin">重置并模拟登录</button>
          <button class="btn info" @click="loadUserData">重新加载数据</button>
        </div>
      </div>
      
      <!-- 个人中心导航 -->
      <div class="profile-nav">
        <button 
          v-for="tab in profileTabs" 
          :key="tab.id"
          class="nav-tab"
          :class="{ active: activeTab === tab.id }"
          @click="switchTab(tab.id)"
        >
          {{ tab.name }}
        </button>
      </div>
      
      <div class="profile-content">
        <!-- 个人资料标签页 -->
        <div v-if="activeTab === 'profile'" class="tab-content">
          <UserProfile 
            @change-password="handleChangePassword"
            @verify-phone="handleVerifyPhone"
            @verify-email="handleVerifyEmail"
          />
        </div>
        
        <!-- 编辑资料标签页 -->
        <div v-if="activeTab === 'edit'" class="tab-content">
          <ProfileEditor />
        </div>
        
        <!-- 订单记录标签页 -->
        <div v-if="activeTab === 'orders'" class="tab-content">
          <OrderList />
        </div>
        
        <!-- 收藏游戏标签页 -->
        <div v-if="activeTab === 'favorites'" class="tab-content">
          <div class="favorites-container">
            <h2>收藏的游戏</h2>
            <div v-if="isLoading" class="loading-container">
              <div class="loading-spinner"></div>
              <p>加载收藏游戏中...</p>
            </div>
            <div v-else-if="favoriteGames.length === 0" class="empty-state">
              <div class="empty-icon">🎮</div>
              <h3>还没有收藏任何游戏</h3>
              <p>快去游戏商城发现您喜欢的游戏吧！</p>
              <button class="btn-primary" @click="goToGameStore">前往游戏商城</button>
            </div>
            <div v-else class="games-grid">
              <div 
                v-for="game in favoriteGames" 
                :key="game.id" 
                class="game-card"
                @click="viewGameDetail(game.id)"
              >
                <div class="game-image">
                  <img :src="game.image || 'https://picsum.photos/seed/game/300/200.jpg'" :alt="game.name" />
                </div>
                <div class="game-info">
                  <h3 class="game-title">{{ game.name }}</h3>
                  <div class="game-meta">
                    <span class="game-genre">{{ game.genre }}</span>
                    <div class="game-rating">
                      <span class="rating-stars">★★★★★</span>
                      <span class="rating-value">{{ game.rating }}</span>
                    </div>
                  </div>
                  <div class="game-price">¥{{ game.price }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 我的帖子标签页 -->
        <div v-if="activeTab === 'posts'" class="tab-content">
          <div class="posts-container">
            <h2>我的帖子</h2>
            <div class="posts-actions">
              <button class="btn-primary" @click="createPost">发新帖</button>
            </div>
            <div v-if="isLoading" class="loading-container">
              <div class="loading-spinner"></div>
              <p>加载帖子中...</p>
            </div>
            <div v-else-if="userPosts.length === 0" class="empty-state">
              <div class="empty-icon">📝</div>
              <h3>还没有发布任何帖子</h3>
              <p>分享您的游戏心得，与其他玩家交流吧！</p>
              <button class="btn-primary" @click="createPost">发布第一篇帖子</button>
            </div>
            <div v-else class="posts-list">
              <div 
                v-for="post in userPosts" 
                :key="post.id" 
                class="post-item"
                @click="viewPost(post.id)"
              >
                <div class="post-header">
                  <h3 class="post-title">{{ post.title }}</h3>
                  <div class="post-date">{{ formatDate(post.createdAt) }}</div>
                </div>
                <div class="post-content">{{ post.content.substring(0, 150) }}...</div>
                <div class="post-stats">
                  <span class="stat-item">👁️ {{ post.views }}</span>
                  <span class="stat-item">💬 {{ post.comments }}</span>
                  <span class="stat-item">👍 {{ post.likes }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 我的评论标签页 -->
        <div v-if="activeTab === 'reviews'" class="tab-content">
          <div class="reviews-container">
            <h2>我的评论</h2>
            <div v-if="isLoading" class="loading-container">
              <div class="loading-spinner"></div>
              <p>加载评论中...</p>
            </div>
            <div v-else-if="userReviews.length === 0" class="empty-state">
              <div class="empty-icon">💬</div>
              <h3>还没有发表任何评论</h3>
              <p>参与游戏讨论，分享您的观点吧！</p>
            </div>
            <div v-else class="reviews-list">
              <div 
                v-for="review in userReviews" 
                :key="review.id" 
                class="review-item"
              >
                <div class="review-header">
                  <div class="review-target">
                    <span v-if="review.type === 'game'">游戏: </span>
                    <span v-else-if="review.type === 'post'">帖子: </span>
                    <span class="target-title">{{ review.targetTitle }}</span>
                  </div>
                  <div class="review-date">{{ formatDate(review.createdAt) }}</div>
                </div>
                <div class="review-content">{{ review.content }}</div>
                <div class="review-stats">
                  <span class="stat-item">👍 {{ review.likes }}</span>
                  <span class="stat-item">💬 {{ review.replies }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 账户设置标签页 -->
        <div v-if="activeTab === 'settings'" class="tab-content">
          <div class="settings-container">
            <h2>账户设置</h2>
            
            <div class="settings-section">
              <h3>隐私设置</h3>
              <div class="setting-item">
                <div class="setting-info">
                  <h4>个人资料可见性</h4>
                  <p>控制其他用户是否可以查看您的个人资料</p>
                </div>
                <select v-model="privacySettings.profileVisibility">
                  <option value="public">公开</option>
                  <option value="friends">仅好友</option>
                  <option value="private">私密</option>
                </select>
              </div>
              
              <div class="setting-item">
                <div class="setting-info">
                  <h4>游戏活动可见性</h4>
                  <p>控制其他用户是否可以查看您的游戏活动</p>
                </div>
                <select v-model="privacySettings.activityVisibility">
                  <option value="public">公开</option>
                  <option value="friends">仅好友</option>
                  <option value="private">私密</option>
                </select>
              </div>
            </div>
            
            <div class="settings-section">
              <h3>通知设置</h3>
              <div class="setting-item">
                <div class="setting-info">
                  <h4>邮件通知</h4>
                  <p>接收重要更新和活动的邮件通知</p>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" v-model="notificationSettings.email" />
                  <span class="toggle-slider"></span>
                </label>
              </div>
              
              <div class="setting-item">
                <div class="setting-info">
                  <h4>推送通知</h4>
                  <p>在浏览器中接收推送通知</p>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" v-model="notificationSettings.push" />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
            
            <div class="settings-section">
              <h3>账户安全</h3>
              <div class="setting-item">
                <div class="setting-info">
                  <h4>修改密码</h4>
                  <p>定期更改密码有助于保护账户安全</p>
                </div>
                <button class="btn-secondary" @click="handleChangePassword">修改密码</button>
              </div>
              
              <div class="setting-item">
                <div class="setting-info">
                  <h4>两步验证</h4>
                  <p>启用两步验证增强账户安全性</p>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" v-model="securitySettings.twoFactorAuth" />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
            
            <div class="settings-actions">
              <button class="btn-primary" @click="saveSettings" :disabled="isSaving">
                {{ isSaving ? '保存中...' : '保存设置' }}
              </button>
              <button class="btn-secondary" @click="resetSettings">重置</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useGameStore } from '@/stores/gameStore'
import { useForumStore } from '@/stores/forumStore'
import UserProfile from '@/components/UserProfile.vue'
import ProfileEditor from '@/components/ProfileEditor.vue'
import OrderList from '@/components/OrderList.vue'

export default {
  name: 'ProfileCenter',
  components: {
    UserProfile,
    ProfileEditor,
    OrderList
  },
  setup() {
    const userStore = useUserStore()
    const gameStore = useGameStore()
    const forumStore = useForumStore()
    
    // 当前活动标签
    const activeTab = ref('profile')
    
    // 个人中心标签页配置
    const profileTabs = ref([
      { id: 'profile', name: '个人资料' },
      { id: 'edit', name: '编辑资料' },
      { id: 'orders', name: '订单记录' },
      { id: 'favorites', name: '收藏游戏' },
      { id: 'posts', name: '我的帖子' },
      { id: 'reviews', name: '我的评论' },
      { id: 'settings', name: '账户设置' }
    ])
    
    // 加载状态
    const isLoading = ref(true)
    const isSaving = ref(false)
    
    // 用户数据
    const favoriteGames = ref([])
    const userPosts = ref([])
    const userReviews = ref([])
    const userData = ref({})
    const userActivity = ref({})
    
    // 设置数据
    const privacySettings = reactive({
      profileVisibility: 'public',
      activityVisibility: 'public'
    })
    
    const notificationSettings = reactive({
      email: true,
      push: false
    })
    
    const securitySettings = reactive({
      twoFactorAuth: false
    })
    
    // 切换标签
    const switchTab = (tab) => {
      activeTab.value = tab
      
      // 根据标签加载相应数据
      if (tab === 'favorites' && favoriteGames.value.length === 0) {
        loadFavoriteGames()
      } else if (tab === 'posts' && userPosts.value.length === 0) {
        loadUserPosts()
      } else if (tab === 'reviews' && userReviews.value.length === 0) {
        loadUserReviews()
      }
    }
    
    // 加载收藏游戏
    const loadFavoriteGames = async () => {
      try {
        console.log('开始加载用户收藏游戏...')
        console.log('用户收藏的游戏ID:', userStore.user?.favorites)
        
        // 确保游戏数据已加载
        if (gameStore.games.length === 0) {
          await gameStore.fetchGames()
        }
        
        // 从用户数据中获取收藏的游戏ID
        const userFavorites = userStore.user?.favorites || []
        console.log('用户收藏的游戏ID列表:', userFavorites)
        
        if (userFavorites.length === 0) {
          favoriteGames.value = []
          console.log('用户没有收藏任何游戏')
          return
        }
        
        // 尝试通过ID匹配，如果失败则尝试通过标题匹配
        let matchedGames = []
        
        // 首先尝试直接ID匹配
        matchedGames = gameStore.games.filter(game => 
          userFavorites.includes(game.id)
        )
        
        console.log('直接ID匹配结果:', matchedGames.length, '个游戏')
        
        // 如果直接ID匹配失败，尝试通过标题匹配
        if (matchedGames.length === 0) {
          console.log('直接ID匹配失败，尝试通过标题匹配...')
          matchedGames = gameStore.games.filter(game => {
            // 将游戏标题转换为适合匹配的格式
            const gameTitleForMatch = game.title.toLowerCase()
              .replace(/[^a-z0-9\s]/g, '') // 移除特殊字符
              .replace(/\s+/g, '-') // 空格替换为连字符
            
            console.log('游戏标题匹配格式:', gameTitleForMatch)
            
            return userFavorites.some(favId => {
              console.log('比较:', favId, '与', gameTitleForMatch)
              return favId === gameTitleForMatch
            })
          })
          
          console.log('标题匹配结果:', matchedGames.length, '个游戏')
        }
        
        // 如果还是匹配失败，尝试模糊匹配
        if (matchedGames.length === 0) {
          console.log('标题匹配失败，尝试模糊匹配...')
          matchedGames = gameStore.games.filter(game => {
            const gameTitle = game.title.toLowerCase()
            return userFavorites.some(favId => {
              const favIdForMatch = favId.replace(/-/g, ' ')
              console.log('模糊匹配比较:', favIdForMatch, '与', gameTitle)
              return gameTitle.includes(favIdForMatch) || favIdForMatch.includes(gameTitle)
            })
          })
          
          console.log('模糊匹配结果:', matchedGames.length, '个游戏')
        }
        
        // 特殊处理一些常见的游戏
        if (matchedGames.length === 0 && userFavorites.includes('elden-ring')) {
          const eldenRing = gameStore.games.find(game => 
            game.title.includes('艾尔登法环') || game.title.toLowerCase().includes('elden')
          )
          if (eldenRing) {
            matchedGames.push(eldenRing)
            console.log('通过特殊处理找到艾尔登法环')
          }
        }
        
        if (matchedGames.length === 0 && userFavorites.includes('dark-souls-3')) {
          const darkSouls = gameStore.games.find(game => 
            game.title.includes('黑暗之魂') || game.title.toLowerCase().includes('dark souls')
          )
          if (darkSouls) {
            matchedGames.push(darkSouls)
            console.log('通过特殊处理找到黑暗之魂')
          }
        }
        
        if (matchedGames.length === 0 && userFavorites.includes('bloodborne')) {
          const bloodborne = gameStore.games.find(game => 
            game.title.includes('血源') || game.title.toLowerCase().includes('bloodborne')
          )
          if (bloodborne) {
            matchedGames.push(bloodborne)
            console.log('通过特殊处理找到血源')
          }
        }
        
        favoriteGames.value = matchedGames
        console.log('最终加载的收藏游戏:', favoriteGames.value)
      } catch (error) {
        console.error('加载收藏游戏失败:', error)
        favoriteGames.value = []
      }
    }
    
    // 加载用户帖子
    const loadUserPosts = async () => {
      try {
        console.log('开始加载用户发布的帖子...')
        
        // 检查用户ID是否存在
        if (!userStore.user?.id) {
          console.log('用户ID不存在，无法加载帖子')
          userPosts.value = []
          return
        }
        
        isLoading.value = true
        const userId = userStore.user.id
        console.log('当前用户ID:', userId)
        
        // 确保论坛数据已加载
        if (forumStore.posts.length === 0) {
          await forumStore.fetchPosts()
        }
        
        // 从论坛store获取所有帖子，然后筛选出用户发布的
        const allPosts = forumStore.posts || []
        console.log('所有帖子数量:', allPosts.length)
        
        // 筛选出当前用户发布的帖子
        userPosts.value = allPosts.filter(post => {
          const isUserPost = post.author && post.author.id === userId
          if (isUserPost) {
            console.log('找到用户帖子:', post.title)
          }
          return isUserPost
        })
        
        console.log('筛选后的用户帖子数量:', userPosts.value.length)
      } catch (error) {
        console.error('加载用户帖子失败:', error)
        userPosts.value = []
      } finally {
        isLoading.value = false
      }
    }
    
    // 加载用户评论
    const loadUserReviews = async () => {
      try {
        console.log('开始加载用户评论...')
        
        // 检查用户ID是否存在
        if (!userStore.user?.id) {
          console.log('用户ID不存在，无法加载评论')
          userReviews.value = []
          return
        }
        
        isLoading.value = true
        const userId = userStore.user.id
        console.log('当前用户ID:', userId)
        
        // 确保论坛数据已加载
        if (forumStore.posts.length === 0) {
          await forumStore.fetchPosts()
        }
        
        // 从论坛store获取所有帖子，然后筛选出用户评论的
        const allPosts = forumStore.posts || []
        console.log('所有帖子数量:', allPosts.length)
        
        // 收集用户的所有评论
        const userComments = []
        allPosts.forEach(post => {
          if (post.comments && post.comments.length > 0) {
            const commentsByUser = post.comments.filter(comment => {
              const isUserComment = comment.author && comment.author.id === userId
              if (isUserComment) {
                console.log('找到用户评论:', comment.content.substring(0, 50) + '...')
              }
              return isUserComment
            })
            commentsByUser.forEach(comment => {
              userComments.push({
                ...comment,
                postId: post.id,
                postTitle: post.title
              })
            })
          }
        })
        
        userReviews.value = userComments
        console.log('筛选后的用户评论数量:', userReviews.value.length)
      } catch (error) {
        console.error('加载用户评论失败:', error)
        userReviews.value = []
      } finally {
        isLoading.value = false
      }
    }
    
    // 加载用户数据
    const loadUserData = async () => {
      try {
        console.log('开始加载用户数据...')
        console.log('当前用户状态:', userStore.user)
        
        // 确保用户已登录
        if (!userStore.isLoggedIn || !userStore.user) {
          console.log('用户未登录，无法加载数据')
          return
        }
        
        // 从用户store获取用户数据并确保响应式
        userData.value = { ...userStore.user }
        
        // 检查用户数据中是否有必要的字段
        if (!userData.value.favorites) {
          userData.value.favorites = []
          console.log('用户数据中没有favorites字段，已初始化为空数组')
        }
        
        if (!userData.value.posts) {
          userData.value.posts = []
          console.log('用户数据中没有posts字段，已初始化为空数组')
        }
        
        if (!userData.value.reviews) {
          userData.value.reviews = []
          console.log('用户数据中没有reviews字段，已初始化为空数组')
        }
        
        // 确保用户ID存在
        if (!userData.value.id) {
          userData.value.id = userStore.user?.id || 'user_' + Date.now()
          console.log('用户ID不存在，已生成临时ID:', userData.value.id)
        }
        
        console.log('用户数据加载完成:', userData.value)
        
        // 使用nextTick确保响应式更新完成
        await nextTick()
        
        // 不在这里调用loadUserActivity，而是在onMounted中单独调用
      } catch (error) {
        console.error('加载用户数据失败:', error)
      }
    }
    
    // 加载用户活动数据
    const loadUserActivity = async () => {
      try {
        console.log('开始加载用户活动数据...')
        
        // 检查用户是否已登录
        if (!userStore.isLoggedIn || !userStore.user) {
          console.log('用户未登录，跳过加载活动数据')
          userActivity.value = {
            favoriteGames: [],
            posts: [],
            reviews: []
          }
          return
        }
        
        // 并行加载用户活动数据以提高性能
        // 注意：这里不使用isLoading状态，因为它与单个加载方法的状态冲突
        const [gamesResult, postsResult, reviewsResult] = await Promise.allSettled([
          loadFavoriteGames(),
          loadUserPosts(),
          loadUserReviews()
        ])
        
        // 记录各个加载结果
        if (gamesResult.status === 'rejected') {
          console.error('加载收藏游戏失败:', gamesResult.reason)
        }
        if (postsResult.status === 'rejected') {
          console.error('加载用户帖子失败:', postsResult.reason)
        }
        if (reviewsResult.status === 'rejected') {
          console.error('加载用户评论失败:', reviewsResult.reason)
        }
        
        // 整合用户活动数据，即使部分加载失败也使用现有数据
        userActivity.value = {
          favoriteGames: favoriteGames.value || [],
          posts: userPosts.value || [],
          reviews: userReviews.value || []
        }
        
        console.log('用户活动数据加载完成:', userActivity.value)
        console.log('收藏游戏数量:', userActivity.value.favoriteGames.length)
        console.log('帖子数量:', userActivity.value.posts.length)
        console.log('评论数量:', userActivity.value.reviews.length)
      } catch (error) {
        console.error('加载用户活动数据失败:', error)
        // 确保在出错时也有默认的空数据
        userActivity.value = {
          favoriteGames: [],
          posts: [],
          reviews: []
        }
      }
    }
    
    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    }
    
    // 查看游戏详情
    const viewGameDetail = (gameId) => {
      // 实际应用中应该跳转到游戏详情页
      console.log('查看游戏详情:', gameId)
    }
    
    // 前往游戏商城
    const goToGameStore = () => {
      // 实际应用中应该跳转到游戏商城
      console.log('前往游戏商城')
    }
    
    // 创建帖子
    const createPost = () => {
      // 实际应用中应该跳转到发帖页面
      console.log('创建帖子')
    }
    
    // 查看帖子
    const viewPost = (postId) => {
      // 实际应用中应该跳转到帖子详情页
      console.log('查看帖子:', postId)
    }
    
    // 处理修改密码
    const handleChangePassword = () => {
      // 实际应用中应该打开修改密码弹窗或跳转到修改密码页面
      console.log('修改密码')
    }
    
    // 处理手机验证
    const handleVerifyPhone = () => {
      // 实际应用中应该打开手机验证弹窗
      console.log('手机验证')
    }
    
    // 处理邮箱验证
    const handleVerifyEmail = () => {
      // 实际应用中应该打开邮箱验证弹窗
      console.log('邮箱验证')
    }
    
    // 保存设置
    const saveSettings = async () => {
      try {
        isSaving.value = true
        
        // 实际应用中应该调用API保存设置
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 缓存设置到localStorage
        localStorage.setItem('userSettings', JSON.stringify({
          privacy: privacySettings,
          notification: notificationSettings,
          security: securitySettings
        }))
        
        alert('设置保存成功')
      } catch (error) {
        console.error('保存设置失败:', error)
        alert('保存设置失败，请重试')
      } finally {
        isSaving.value = false
      }
    }
    
    // 重置设置
    const resetSettings = () => {
      // 重置为默认值
      privacySettings.profileVisibility = 'public'
      privacySettings.activityVisibility = 'public'
      notificationSettings.email = true
      notificationSettings.push = false
      securitySettings.twoFactorAuth = false
      
      alert('设置已重置')
    }
    
    // 重置并模拟登录
    const resetAndLogin = async () => {
      try {
        // 清除localStorage
        localStorage.clear()
        
        // 重置用户状态
        userStore.$reset()
        
        // 重新初始化
        userStore.initializeUser()
        
        // 模拟登录
        const result = await userStore.login('souls@example.com', 'password123')
        if (result.success) {
          alert('重置并模拟登录成功')
          // 重新加载页面数据
          window.location.reload()
        } else {
          alert('模拟登录失败: ' + result.message)
        }
      } catch (error) {
        console.error('重置并登录出错:', error)
        alert('重置并登录失败: ' + error.message)
      }
    }
    
    // 退出登录
    const logout = async () => {
      try {
        await userStore.logout()
        // 退出登录后跳转到首页
        window.location.href = '/'
      } catch (error) {
        console.error('退出登录失败:', error)
        alert('退出登录失败: ' + error.message)
      }
    }
    
    // 组件挂载时初始化
    // 页面加载时检查用户状态
    onMounted(async () => {
      // 从localStorage加载设置
      const cachedSettings = localStorage.getItem('userSettings')
      if (cachedSettings) {
        const settings = JSON.parse(cachedSettings)
        
        if (settings.privacy) {
          Object.assign(privacySettings, settings.privacy)
        }
        
        if (settings.notification) {
          Object.assign(notificationSettings, settings.notification)
        }
        
        if (settings.security) {
          Object.assign(securitySettings, settings.security)
        }
      }
      
      // 初始化用户状态
      const userInitialized = userStore.initializeUser()
      console.log('用户初始化结果:', userInitialized)
      
      // 调试信息
      console.log('ProfileCenter mounted, userStore state:', {
        user: userStore.user,
        isLoggedIn: userStore.isLoggedIn,
        token: !!userStore.token
      })
      
      console.log('ProfileCenter mounted, userData state:', userData.value)
      
      // 如果用户未登录，尝试模拟登录
      if (!userStore.isLoggedIn) {
        console.log('用户未登录，尝试模拟登录...')
        try {
          // 使用模拟用户登录
          const result = await userStore.login('souls@example.com', 'password123')
          if (result.success) {
            console.log('模拟登录成功:', result.data.user)
            // 等待用户状态更新后再加载数据
            await nextTick()
            // 加载用户数据
            await loadUserData()
            console.log('登录后userData状态:', userData.value)
            // 加载用户活动
            await loadUserActivity()
          } else {
            console.error('模拟登录失败:', result.message)
          }
        } catch (error) {
          console.error('模拟登录出错:', error)
        }
      } else {
        // 用户已登录，直接加载数据
        console.log('用户已登录，直接加载数据')
        // 等待用户状态更新后再加载数据
        await nextTick()
        // 加载用户数据
        await loadUserData()
        console.log('已登录用户userData状态:', userData.value)
        // 加载用户活动
        await loadUserActivity()
      }
      
      // 初始加载完成
      isLoading.value = false
    })
    
    return {
      activeTab,
      profileTabs,
      isLoading,
      isSaving,
      favoriteGames,
      userPosts,
      userReviews,
      userData,
      userActivity,
      userStore,
      privacySettings,
      notificationSettings,
      securitySettings,
      switchTab,
      formatDate,
      viewGameDetail,
      goToGameStore,
      createPost,
      viewPost,
      handleChangePassword,
      handleVerifyPhone,
      handleVerifyEmail,
      saveSettings,
      resetSettings,
      resetAndLogin,
      logout
    }
  }
}
</script>

<style scoped>
.profile-center {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 20px;
}

.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-header {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 30px;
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

.user-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.user-actions .btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
  font-size: 14px;
}

.user-actions .btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.user-actions .btn.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.user-actions .btn.danger {
  background: #e74c3c;
  color: white;
}

.user-actions .btn.warning {
  background: #f39c12;
  color: white;
}

.user-actions .btn:hover {
  opacity: 0.9;
  transform: translateY(-2px);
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

.profile-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 15px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-tab {
  padding: 10px 20px;
  border-radius: 8px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 500;
}

.nav-tab:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
}

.nav-tab.active {
  background: rgba(74, 158, 255, 0.2);
  color: #4a9eff;
}

.profile-content {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 30px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.tab-content {
  width: 100%;
}

/* 收藏游戏样式 */
.favorites-container h2,
.posts-container h2,
.reviews-container h2,
.settings-container h2 {
  color: white;
  margin-top: 0;
  margin-bottom: 20px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  color: rgba(255, 255, 255, 0.7);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top: 4px solid #4a9eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  margin-bottom: 10px;
  color: white;
}

.empty-state p {
  margin-bottom: 20px;
  max-width: 400px;
}

.btn-primary, .btn-secondary {
  padding: 10px 20px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.game-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
}

.game-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.game-image {
  height: 150px;
  overflow: hidden;
}

.game-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.3s;
}

.game-card:hover .game-image img {
  transform: scale(1.05);
}

.game-info {
  padding: 15px;
}

.game-title {
  color: white;
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.game-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.game-genre {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.game-rating {
  display: flex;
  align-items: center;
  gap: 5px;
}

.rating-stars {
  color: #ffc107;
  font-size: 14px;
}

.rating-value {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.game-price {
  color: #4a9eff;
  font-weight: bold;
  font-size: 18px;
}

/* 帖子样式 */
.posts-actions {
  margin-bottom: 20px;
}

.posts-list,
.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.post-item,
.review-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
}

.post-item:hover,
.review-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.post-header,
.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.post-title {
  color: white;
  margin: 0;
  font-size: 18px;
}

.post-date,
.review-date {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.post-content,
.review-content {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 15px;
  line-height: 1.5;
}

.post-stats,
.review-stats {
  display: flex;
  gap: 15px;
}

.stat-item {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.review-target {
  color: white;
  font-weight: 500;
}

.target-title {
  color: #4a9eff;
}

/* 设置样式 */
.settings-section {
  margin-bottom: 30px;
}

.settings-section h3 {
  color: white;
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 18px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.setting-info h4 {
  color: white;
  margin: 0 0 5px 0;
  font-size: 16px;
}

.setting-info p {
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  font-size: 14px;
}

.setting-item select {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  min-width: 120px;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.2);
  transition: 0.3s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

input:checked + .toggle-slider {
  background-color: #4a9eff;
}

input:checked + .toggle-slider:before {
  transform: translateX(26px);
}

.settings-actions {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

@media (max-width: 768px) {
  .profile-container {
    flex-direction: column;
  }
  
  .profile-sidebar {
    width: 100%;
    position: static;
  }
  
  .games-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
  
  .post-header,
  .review-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>