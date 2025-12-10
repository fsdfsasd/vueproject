import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import adminRoutes from './admin'
import { setupAdminGuards } from './admin'
import { createEnhancedLazyLoad, routePreloader, performanceMonitor } from '@/utils/routeOptimization'

// === 懒加载配置函数 ===
/**
 * 创建带错误处理的懒加载函数
 * @param {Function} importer - 动态导入函数
 * @param {string} componentName - 组件名称，用于错误日志
 * @param {Object} options - 懒加载选项
 */
const lazyLoad = (importer, componentName, options = {}) => {
  return createEnhancedLazyLoad(importer, componentName, {
    useCache: true,
    preload: options.preload || false,
    preloadPriority: options.preloadPriority || 5,
    timeout: options.timeout || 10000
  })
}

const TestPage = lazyLoad(() => import('../views/TestPage.vue'), 'TestPage')

const NewsPage = lazyLoad(() => import('../views/NewsPage.vue'), 'NewsPage', { preload: true, preloadPriority: 3 })
const GuidesPage = lazyLoad(() => import('../views/GuidesPage.vue'), 'GuidesPage', { preload: true, preloadPriority: 3 })
const ReviewsPage = lazyLoad(() => import('../views/ReviewsPage.vue'), 'ReviewsPage', { preload: true, preloadPriority: 3 })
const BlogHomePage = lazyLoad(() => import('../views/BlogHomePage.vue'), 'BlogHomePage', { preload: true, preloadPriority: 1 })
const ChatView = lazyLoad(() => import('../views/ChatView.vue'), 'ChatView', { preload: true, preloadPriority: 1 })
const RecommendedGamesPage = lazyLoad(() => import('../views/RecommendedGamesPage.vue'), 'RecommendedGamesPage', { preload: true, preloadPriority: 1 })
const ProfileCenter = lazyLoad(() => import('../views/ProfileCenter.vue'), 'ProfileCenter', { preload: true, preloadPriority: 2 })
const GameDetail = lazyLoad(() => import('../views/GameDetail.vue'), 'GameDetail', { preload: false, preloadPriority: 4 })
const AuthView = lazyLoad(() => import('../views/AuthView.vue'), 'AuthView', { preload: true, preloadPriority: 1 })
const PostDetail = lazyLoad(() => import('../views/PostDetail.vue'), 'PostDetail', { preload: false, preloadPriority: 4 })
const PostDetailView = lazyLoad(() => import('../views/PostDetailView.vue'), 'PostDetailView', { preload: false, preloadPriority: 4 })
const SearchPage = lazyLoad(() => import('../views/SearchPage.vue'), 'SearchPage', { preload: false, preloadPriority: 3 })
const CreatorCenter = lazyLoad(() => import('../views/CreatorCenter.vue'), 'CreatorCenter', { preload: true, preloadPriority: 2 })
const CommunityPage = lazyLoad(() => import('../views/CommunityPage.vue'), 'CommunityPage', { preload: true, preloadPriority: 2 })

// === 游戏页面组件（内联定义） ===
// SpaceWar - 太空战争游戏
const SpaceWarPage = {
  template: `
    <div class="spacewar-game">
      <div class="game-container">
        <h2>🚀 太空战争</h2>
        <div class="game-controls">
          <button @click="startGame" :disabled="gameStarted">开始游戏</button>
          <button @click="pauseGame" :disabled="!gameStarted">暂停</button>
          <button @click="resetGame">重置</button>
        </div>
        <div class="game-score">
          <p>得分: {{ score }}</p>
          <p>等级: {{ level }}</p>
        </div>
        <div class="game-field">
          <div v-for="(ship, index) in ships" :key="index" 
               class="ship" 
               :style="{ left: ship.x + 'px', top: ship.y + 'px' }">
            🚀
          </div>
          <div v-for="(enemy, index) in enemies" :key="'enemy-' + index" 
               class="enemy" 
               :style="{ left: enemy.x + 'px', top: enemy.y + 'px' }">
            👾
          </div>
        </div>
        <div v-if="gameOver" class="game-over">
          <h3>游戏结束!</h3>
          <p>最终得分: {{ score }}</p>
          <button @click="resetGame">再玩一次</button>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      gameStarted: false,
      gameOver: false,
      score: 0,
      level: 1,
      ships: [{ x: 250, y: 400 }],
      enemies: [],
      gameInterval: null,
      enemyInterval: null
    }
  },
  methods: {
    startGame() {
      this.gameStarted = true
      this.gameOver = false
      this.gameInterval = setInterval(() => {
        this.moveShips()
        this.checkCollisions()
        this.score += 10
      }, 100)
      this.enemyInterval = setInterval(() => {
        this.addEnemy()
      }, 2000)
    },
    pauseGame() {
      clearInterval(this.gameInterval)
      clearInterval(this.enemyInterval)
      this.gameStarted = false
    },
    resetGame() {
      this.pauseGame()
      this.score = 0
      this.level = 1
      this.ships = [{ x: 250, y: 400 }]
      this.enemies = []
      this.gameOver = false
    },
    moveShips() {
      // 简单的飞船移动逻辑
      this.ships.forEach(ship => {
        if (Math.random() < 0.1) {
          ship.x = Math.max(0, Math.min(500, ship.x + (Math.random() - 0.5) * 20))
        }
      })
    },
    addEnemy() {
      if (this.enemies.length < 5) {
        this.enemies.push({
          x: Math.random() * 500,
          y: 0
        })
      }
    },
    checkCollisions() {
      // 简单的碰撞检测
      this.enemies = this.enemies.filter(enemy => {
        const collision = this.ships.some(ship => {
          return Math.abs(ship.x - enemy.x) < 30 && Math.abs(ship.y - enemy.y) < 30
        })
        if (collision) {
          this.score += 50
          return false
        }
        return enemy.y < 450
      })
    }
  },
  beforeUnmount() {
    this.pauseGame()
  }
}

// MagicWorld - 魔法世界游戏
const MagicWorldPage = {
  template: `
    <div class="magicworld-game">
      <div class="game-container">
        <h2>🧙‍♀️ 魔法世界</h2>
        <div class="game-stats">
          <div class="mana">魔法值: {{ mana }}/{{ maxMana }}</div>
          <div class="health">生命值: {{ health }}/{{ maxHealth }}</div>
          <div class="level">等级: {{ level }}</div>
        </div>
        <div class="spells">
          <button @click="castSpell('fire')" :disabled="mana < 10">🔥 火球术</button>
          <button @click="castSpell('ice')" :disabled="mana < 15">❄️ 冰冻术</button>
          <button @click="castSpell('lightning')" :disabled="mana < 20">⚡ 闪电术</button>
          <button @click="meditate">🧘 冥想</button>
        </div>
        <div class="battle-field">
          <div class="player">
            <div class="character">🧙‍♀️</div>
            <div class="hp-bar">
              <div class="hp-fill" :style="{ width: (health/maxHealth*100) + '%' }"></div>
            </div>
          </div>
          <div v-for="(enemy, index) in enemies" :key="index" class="enemy">
            <div class="character">{{ enemy.emoji }}</div>
            <div class="hp-bar">
              <div class="hp-fill enemy-hp" :style="{ width: (enemy.health/enemy.maxHealth*100) + '%' }"></div>
            </div>
          </div>
        </div>
        <div v-if="battleWon" class="victory">
          <h3>胜利!</h3>
          <p>获得经验: {{ expGained }}</p>
          <button @click="nextBattle">下一关</button>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      mana: 50,
      maxMana: 100,
      health: 100,
      maxHealth: 100,
      level: 1,
      exp: 0,
      enemies: [],
      currentEnemy: null,
      battleWon: false,
      expGained: 0
    }
  },
  methods: {
    castSpell(spell) {
      if (!this.currentEnemy) return
      
      const spells = {
        fire: { damage: 20, mana: 10, emoji: '🔥' },
        ice: { damage: 15, mana: 15, emoji: '❄️' },
        lightning: { damage: 30, mana: 20, emoji: '⚡' }
      }
      
      const spellData = spells[spell]
      if (this.mana >= spellData.mana) {
        this.mana -= spellData.mana
        this.currentEnemy.health -= spellData.damage
        this.checkBattleStatus()
      }
    },
    meditate() {
      this.mana = Math.min(this.maxMana, this.mana + 20)
    },
    checkBattleStatus() {
      if (this.currentEnemy.health <= 0) {
        this.battleWon = true
        this.expGained = this.currentEnemy.expReward
        this.exp += this.expGained
        if (this.exp >= this.level * 100) {
          this.level++
          this.maxHealth += 10
          this.health = this.maxHealth
        }
      } else if (this.health <= 0) {
        this.health = this.maxHealth
        this.mana = this.maxMana
      }
    },
    nextBattle() {
      this.generateEnemy()
      this.battleWon = false
    },
    generateEnemy() {
      const enemyTypes = [
        { name: '史莱姆', health: 30, maxHealth: 30, expReward: 20, emoji: '🟢' },
        { name: '骷髅', health: 50, maxHealth: 50, expReward: 35, emoji: '💀' },
        { name: '哥布林', health: 70, maxHealth: 70, expReward: 50, emoji: '👹' }
      ]
      this.currentEnemy = { ...enemyTypes[Math.floor(Math.random() * enemyTypes.length)] }
      this.enemies = [this.currentEnemy]
    }
  },
  mounted() {
    this.generateEnemy()
  }
}

// Racing - 竞速游戏
const RacingPage = {
  template: `
    <div class="racing-game">
      <div class="game-container">
        <h2>🏁 极速竞速</h2>
        <div class="race-info">
          <div class="lap">第 {{ currentLap }} 圈 / 共 {{ totalLaps }} 圈</div>
          <div class="speed">速度: {{ speed }} km/h</div>
          <div class="position">排名: {{ position }}/{{ totalRacers }}</div>
        </div>
        <div class="race-track">
          <div class="player-car" :style="{ top: playerY + 'px', left: playerX + 'px' }">🏎️</div>
          <div v-for="(racer, index) in aiRacers" :key="index" 
               class="ai-car" 
               :style="{ top: racer.y + 'px', left: racer.x + 'px' }">
            🚗
          </div>
          <div class="checkpoint" v-for="checkpoint in checkpoints" :key="checkpoint.id"
               :style="{ top: checkpoint.y + 'px', left: checkpoint.x + 'px' }">
            🏁
          </div>
        </div>
        <div class="controls">
          <div class="control-buttons">
            <button @keydown="accelerate" @keyup="stopAccelerate" 
                    @mousedown="accelerate" @mouseup="stopAccelerate"
                    @touchstart="accelerate" @touchend="stopAccelerate">
              加速 ↑
            </button>
            <div class="direction-controls">
              <button @keydown="turnLeft" @keyup="stopTurn" 
                      @mousedown="turnLeft" @mouseup="stopTurn">←</button>
              <button @keydown="turnRight" @keyup="stopTurn" 
                      @mousedown="turnRight" @mouseup="stopTurn">→</button>
            </div>
          </div>
        </div>
        <div v-if="raceFinished" class="race-results">
          <h3>比赛结束!</h3>
          <p>最终排名: {{ position }}/{{ totalRacers }}</p>
          <p>完成时间: {{ finishTime }}秒</p>
          <button @click="restartRace">重新开始</button>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      playerX: 250,
      playerY: 300,
      speed: 0,
      maxSpeed: 15,
      currentLap: 1,
      totalLaps: 3,
      position: 1,
      totalRacers: 5,
      aiRacers: [],
      checkpoints: [
        { id: 1, x: 200, y: 50 },
        { id: 2, x: 400, y: 150 },
        { id: 3, x: 100, y: 250 },
        { id: 4, x: 300, y: 350 }
      ],
      nextCheckpoint: 0,
      raceFinished: false,
      finishTime: 0,
      raceStartTime: null,
      gameInterval: null
    }
  },
  methods: {
    accelerate() {
      this.speed = Math.min(this.maxSpeed, this.speed + 1)
    },
    stopAccelerate() {
      this.speed = Math.max(0, this.speed - 0.5)
    },
    turnLeft() {
      this.playerX = Math.max(0, this.playerX - 3)
    },
    turnRight() {
      this.playerX = Math.min(500, this.playerX + 3)
    },
    stopTurn() {
      // 停止转向
    },
    updateRace() {
      // 更新AI赛车
      this.aiRacers.forEach((racer, index) => {
        racer.x += (Math.random() - 0.5) * 4
        racer.y += racer.speed * 0.5
        racer.x = Math.max(0, Math.min(500, racer.x))
        racer.y = Math.max(0, Math.min(400, racer.y))
      })
      
      // 检查检查点
      const checkpoint = this.checkpoints[this.nextCheckpoint]
      if (Math.abs(this.playerX - checkpoint.x) < 30 && Math.abs(this.playerY - checkpoint.y) < 30) {
        this.nextCheckpoint++
        if (this.nextCheckpoint >= this.checkpoints.length) {
          this.nextCheckpoint = 0
          this.currentLap++
          if (this.currentLap > this.totalLaps) {
            this.finishRace()
          }
        }
      }
      
      // 简单的AI移动
      this.aiRacers.forEach(racer => {
        if (!racer.speed) racer.speed = 3 + Math.random() * 2
        if (Math.random() < 0.1) {
          racer.x += (Math.random() - 0.5) * 6
        }
      })
    },
    finishRace() {
      this.raceFinished = true
      this.finishTime = Math.floor((Date.now() - this.raceStartTime) / 1000)
    },
    restartRace() {
      this.playerX = 250
      this.playerY = 300
      this.speed = 0
      this.currentLap = 1
      this.nextCheckpoint = 0
      this.raceFinished = false
      this.finishTime = 0
      this.raceStartTime = Date.now()
      this.initAIRacers()
    },
    initAIRacers() {
      this.aiRacers = Array.from({ length: this.totalRacers - 1 }, (_, i) => ({
        x: 50 + i * 50,
        y: 350,
        speed: 3 + Math.random() * 2
      }))
    }
  },
  mounted() {
    this.initAIRacers()
    this.raceStartTime = Date.now()
    this.gameInterval = setInterval(() => {
      this.updateRace()
    }, 100)
  },
  beforeUnmount() {
    if (this.gameInterval) {
      clearInterval(this.gameInterval)
    }
  }
}

// === 内容页面组件（内联定义） ===
// 注意：NewsPage、GuidesPage和ReviewsPage已移至独立组件文件

// === 预加载配置 ===
/**
 * 预加载关键路由的策略
 */
let preloadStrategy = {
  // 关键页面预加载（首页访问后立即预加载）
  critical: ['/recommended-games', '/chat-demo'],
  // 用户可能访问的页面（鼠标悬停预加载）
  likely: ['/spacewar', '/magicworld', '/racing', '/news'],
  // 后台预加载（在空闲时间预加载）
  idle: ['/guides', '/reviews', '/profile']
}

// === 路由配置 ===
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  
  // === 路由表定义 ===
  routes: [
    // === 首页路由 ===
    {
      path: '/',
      name: 'home',
      component: BlogHomePage,
      meta: { 
        requiresAuth: false, 
        title: '游戏博客首页',
        preload: true,
        priority: 'critical'
      }
    },
    
    // === 核心功能路由 ===
    {
      path: '/recommended-games',
      name: 'recommended-games',
      component: RecommendedGamesPage,
      meta: { 
        requiresAuth: false, 
        title: '推荐游戏',
        preload: true,
        priority: 'critical'
      }
    },
    {
      path: '/chat-demo',
      name: 'chat-demo',
      component: ChatView,
      meta: { 
        requiresAuth: false, 
        title: '聊天演示',
        preload: true,
        priority: 'critical'
      }
    },
    
    // === 用户相关路由 ===
    {
      path: '/login',
      redirect: '/auth'
    },
    {
      path: '/register',
      redirect: '/auth'
    },
    {
      path: '/profile',
      redirect: '/profile-center',
      meta: { 
        requiresAuth: true, 
        title: '用户资料',
        preload: true,
        priority: 'idle'
      }
    },
    {
      path: '/profile-center',
      name: 'profile-center',
      component: ProfileCenter,
      meta: { 
        requiresAuth: true, 
        title: '个人中心',
        preload: true,
        priority: 'idle'
      },
      children: [
        {
          path: '',
          redirect: '/profile-center/overview'
        },
        {
          path: 'overview',
          name: 'profile-overview',
          component: () => import('@/components/UserProfile.vue'),
          meta: { title: '个人资料' }
        },
        {
          path: 'edit',
          name: 'profile-edit',
          component: () => import('@/components/ProfileEditor.vue'),
          meta: { title: '编辑资料' }
        },
        {
           path: 'orders',
           name: 'profile-orders',
           component: () => import('@/components/OrderList.vue'),
           meta: { title: '订单记录' }
         },
         {
           path: 'favorites',
           name: 'profile-favorites',
           component: () => import('@/components/profile/UserFavorites.vue'),
           meta: { title: '收藏游戏' }
         },
         {
           path: 'posts',
           name: 'profile-posts',
           component: () => import('@/components/profile/UserPosts.vue'),
           meta: { title: '我的帖子' }
         },
         {
           path: 'reviews',
           name: 'profile-reviews',
           component: () => import('@/components/profile/UserReviews.vue'),
           meta: { title: '我的评论' }
         },
         {
           path: 'settings',
           name: 'profile-settings',
           component: () => import('@/components/profile/UserSettings.vue'),
           meta: { title: '账户设置' }
         }
       ]
    },
    {
      path: '/auth',
      name: 'auth',
      component: AuthView,
      meta: { 
        requiresAuth: false, 
        title: '用户认证',
        preload: false,
        priority: 'idle'
      }
    },
    
    // === 游戏相关路由 ===
    {
      path: '/game/:id',
      name: 'game-detail',
      component: GameDetail,
      meta: { 
        requiresAuth: false, 
        title: '游戏详情',
        preload: false,
        priority: 'likely'
      }
    },
    
    // === 游戏页面路由 ===
    {
      path: '/spacewar',
      name: 'spacewar',
      component: SpaceWarPage,
      meta: { 
        requiresAuth: false, 
        title: '星际战争',
        preload: true,
        priority: 'likely'
      }
    },
    {
      path: '/magicworld',
      name: 'magicworld',
      component: MagicWorldPage,
      meta: { 
        requiresAuth: false, 
        title: '魔法世界',
        preload: true,
        priority: 'likely'
      }
    },
    {
      path: '/racing',
      name: 'racing',
      component: RacingPage,
      meta: { 
        requiresAuth: false, 
        title: '赛车传奇',
        preload: true,
        priority: 'likely'
      }
    },
    
    // === 社区与创作路由 ===
    {
      path: '/creator-center',
      name: 'creator-center',
      component: CreatorCenter,
      meta: { 
        requiresAuth: true, 
        title: '创作者中心',
        preload: true,
        priority: 'high'
      }
    },
    {
      path: '/community/:name',
      name: 'community',
      component: CommunityPage,
      meta: { 
        requiresAuth: false, 
        title: '社区详情',
        preload: true,
        priority: 'medium'
      }
    },

    // === 内容页面路由 ===
    {
      path: '/post/:id',
      name: 'post-detail',
      component: PostDetail,
      meta: { 
        requiresAuth: false, 
        title: '文章详情',
        preload: false,
        priority: 'idle'
      }
    },
    {
      path: '/post-detail/:id',
      name: 'post-detail-view',
      component: PostDetailView,
      meta: { 
        requiresAuth: false, 
        title: '文章详情',
        preload: false,
        priority: 'idle'
      }
    },
    {
      path: '/search',
      name: 'search',
      component: SearchPage,
      meta: { 
        requiresAuth: false, 
        title: '搜索',
        preload: true,
        priority: 'idle'
      }
    },
    
    // === 测试路由 ===
    {
      path: '/test',
      name: 'test',
      component: TestPage,
      meta: { 
        requiresAuth: false, 
        title: '测试页面',
        preload: false,
        priority: 'idle'
      }
    },
    
    // === 内容分类路由 ===
    {
      path: '/news',
      name: 'news',
      component: NewsPage,
      meta: { 
        requiresAuth: false, 
        title: '游戏资讯',
        preload: true,
        priority: 'idle'
      }
    },
    {
      path: '/guides',
      name: 'guides',
      component: GuidesPage,
      meta: { 
        requiresAuth: false, 
        title: '游戏攻略',
        preload: true,
        priority: 'idle'
      }
    },
    {
      path: '/reviews',
      name: 'reviews',
      component: ReviewsPage,
      meta: { 
        requiresAuth: false, 
        title: '游戏评测',
        preload: true,
        priority: 'idle'
      }
    },
    {
      path: '/membership',
      name: 'membership',
      component: () => import('@/views/MembershipPage.vue'),
      meta: {
        requiresAuth: true,
        title: 'Membership Center'
      }
    },
    
    // === 后台管理路由 ===
    ...adminRoutes,
    
    // === 重定向路由 ===
    {
      path: '/game/:id/overview',
      redirect: to => `/game/${to.params.id}`
    },
    {
      path: '/game/:id/reviews',
      redirect: to => `/game/${to.params.id}`
    },
    {
      path: '/game/:id/guides',
      redirect: to => `/game/${to.params.id}`
    },
    
    // === 404 页面路由 ===
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: {
        template: `
          <div class="not-found-page">
            <div class="not-found-container">
              <div class="not-found-illustration">🎮</div>
              <h1>404 - 页面未找到</h1>
              <p class="not-found-message">
                抱歉，您访问的页面不存在或已被移动
              </p>
              <div class="suggestions">
                <h3>您可以尝试：</h3>
                <ul>
                  <li>🔍 检查网址是否正确</li>
                  <li>🏠 <router-link to="/">返回首页</router-link></li>
                  <li>🎯 浏览我们的游戏推荐</li>
                  <li>💬 访问聊天页面</li>
                </ul>
              </div>
              <div class="navigation-help">
                <router-link to="/" class="home-link">返回首页</router-link>
                <router-link to="/recommended-games" class="games-link">游戏推荐</router-link>
              </div>
            </div>
          </div>
        `
      },
      meta: { 
        requiresAuth: false, 
        title: '页面未找到',
        preload: false,
        priority: 'critical'
      }
    }
  ],
  
  // === 滚动行为优化 ===
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      // 支持锚点定位和平滑滚动
      if (to.hash) {
        return {
          el: to.hash,
          behavior: 'smooth'
        }
      }
      // 默认返回顶部
      return { top: 0 }
    }
  }
})

// === 路由预加载函数 ===
const preloadRoutes = (routePaths) => {
  routePaths.forEach(path => {
    // 检查路由是否存在
    const route = router.getRoutes().find(r => r.path === path)
    if (route && route.components) {
      // 预加载异步组件
      Object.values(route.components).forEach(component => {
        if (typeof component === 'function' && component.__esModule) {
          // 触发动态导入
          component()
        }
      })
    }
  })
}

// === 鼠标悬停预加载 ===
const setupHoverPreload = () => {
  const links = document.querySelectorAll('a[href]')
  links.forEach(link => {
    link.addEventListener('mouseenter', () => {
      const href = link.getAttribute('href')
      if (href.startsWith('/')) {
        // 简单的预加载策略
        const route = router.getRoutes().find(r => r.path === href)
        if (route && route.meta && route.meta.preload) {
          preloadRoutes([href])
        }
      }
    }, { passive: true })
  })
}

// === 路由守卫系统 ===
/**
 * 全局路由前置守卫
 * 处理认证检查、权限验证和路由重定向
 */
router.beforeEach(async (to, from, next) => {
  try {
    // 记录路由跳转性能
    to.__navigationStart = performance.now()
    performanceMonitor.recordRouteStart(to.path)
    
    // 获取认证状态 - 使用userStore进行统一管理
    const userStore = useUserStore()
    
    // 初始化用户状态（如果尚未初始化）
    if (!userStore.isLoggedIn && localStorage.getItem('token')) {
      await userStore.initializeUser()
    }
    
    // 检查认证状态有效性
    const isAuthenticated = userStore.isLoggedIn
    const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
    const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)
    
    // === 认证检查 ===
    if (requiresAuth && !isAuthenticated) {
      // 需要认证但未认证，重定向到登录页
      // 保存重定向路径到userStore
      userStore.setRedirectAfterLogin(to.fullPath)
      
      next({
        path: '/auth',
        query: { 
          redirect: to.fullPath,
          reason: 'auth_required'
        }
      })
      return
    }
    
    // === 管理员权限检查 ===
    if (requiresAdmin && isAuthenticated) {
      // 动态导入权限检查函数
      try {
        const { hasRole } = await import('@/utils/adminPermission')
        if (!hasRole('admin') && !hasRole('super_admin')) {
          next('/')
          return
        }
      } catch (error) {
        console.error('Failed to load admin permission check:', error)
        next('/')
        return
      }
    }
    
    // === 特殊路由处理 ===
    // 如果用户已登录且访问认证页面，重定向到首页或指定页面
    if (isAuthenticated && to.path === '/auth') {
      const redirectPath = to.query.redirect || '/'
      next(redirectPath)
      return
    }
    
    // === 页面标题设置 ===
    if (to.meta.title) {
      document.title = `${to.meta.title} - 游戏博客`
    }
    
    // === 预加载策略触发 ===
    if (to.meta.preload) {
      const priority = to.meta.priority || 'idle'
      
      // 根据优先级执行预加载
      switch (priority) {
        case 'critical':
          // 立即预加载关键页面
          setTimeout(() => preloadRoutes([to.path]), 0)
          break
        case 'likely':
          // 用户可能访问的页面，延迟预加载
          setTimeout(() => preloadRoutes([to.path]), 100)
          break
        case 'idle':
          // 空闲时间预加载
          if ('requestIdleCallback' in window) {
            window.requestIdleCallback(() => preloadRoutes([to.path]))
          } else {
            setTimeout(() => preloadRoutes([to.path]), 2000)
          }
          break
      }
    }
    
    // 预加载高优先级路由
    if (to.meta.preloadRoutes && Array.isArray(to.meta.preloadRoutes)) {
      to.meta.preloadRoutes.forEach(routePath => {
        routePreloader.preloadRoute(routePath, 'high')
      })
    }
    
    next()
    
  } catch (error) {
    console.error('Router guard error:', error)
    // 路由守卫出错时跳转到首页
    next('/')
  }
})

/**
 * 全局路由后置守卫
 * 处理页面加载完成后的优化操作
 */
router.afterEach(async (to, from) => {
  try {
    // === 性能监控 ===
    const navigationEnd = performance.now()
    const routeLoadTime = navigationEnd - (router.__navigationStart || 0)
    
    // 记录路由加载时间（用于分析性能）
    if (routeLoadTime > 0) {
      console.log(`Route ${to.path} loaded in ${routeLoadTime.toFixed(2)}ms`)
    }
    
    // === 设置鼠标悬停预加载 ===
    if (to.name === 'home') {
      // 在首页设置鼠标悬停预加载
      setTimeout(() => {
        if (typeof setupHoverPreload === 'function') {
          setupHoverPreload()
        }
      }, 1000)
    }
    
    // === 清理相关操作 ===
    if (from.name === 'chat-demo') {
      // 离开聊天页面时清理聊天连接
      // 这里可以添加聊天相关的清理逻辑
    }
    
  } catch (error) {
    console.error('Router afterEach error:', error)
  }
})

/**
 * 全局路由解析错误处理
 */
router.onError((error) => {
  console.error('Router error:', error)
  
  // 网络错误时的处理
  if (error.message.includes('Loading chunk')) {
    console.error('Failed to load chunk, probably due to network error')
    // 可以在这里添加重新加载或提示用户重试的逻辑
  }
})

// === 路由系统初始化 ===
/**
 * 初始化路由预加载和性能优化
 */
const initializeRouterOptimization = () => {
  // === 启动预加载策略 ===
  
  // 1. 立即预加载关键路由
  preloadRoutes(preloadStrategy.critical)
  
  // 2. 设置空闲时间预加载
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      preloadRoutes(preloadStrategy.idle)
    })
  } else {
    setTimeout(() => {
      preloadRoutes(preloadStrategy.idle)
    }, 3000)
  }
  
  // 3. 监听用户行为预加载
  let hoverTimeout
  document.addEventListener('mousemove', (e) => {
    clearTimeout(hoverTimeout)
    hoverTimeout = setTimeout(() => {
      // 在鼠标空闲时预加载用户可能访问的页面
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => {
          preloadRoutes(preloadStrategy.likely)
        })
      }
    }, 500)
  }, { passive: true })
  
  // 4. 页面可见性变化时预加载
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      // 页面重新可见时预加载
      setTimeout(() => {
        preloadRoutes(preloadStrategy.likely)
      }, 1000)
    }
  })
  
  console.log('Router optimization initialized')
}

// === 初始化预加载策略 ===
// 应用启动后预加载关键页面
setTimeout(() => {
  // 预加载用户可能访问的页面
  routePreloader.preloadRoute('/news', 'idle')
  routePreloader.preloadRoute('/guides', 'idle')
  routePreloader.preloadRoute('/reviews', 'idle')
}, 2000)

// 监听鼠标悬停事件进行预加载
document.addEventListener('mouseover', (event) => {
  const link = event.target.closest('a[href]')
  if (link && link.href.includes(window.location.origin)) {
    const path = new URL(link.href).pathname
    routePreloader.preloadRoute(path, 'likely')
  }
}, { passive: true })

// === 导出路由实例和工具函数 ===
export { preloadRoutes, setupHoverPreload, initializeRouterOptimization, NewsPage, GuidesPage, ReviewsPage }
export default router
export { routePreloader, performanceMonitor }

// === 初始化路由优化功能 ===
// 设置路由守卫
setupAdminGuards(router)