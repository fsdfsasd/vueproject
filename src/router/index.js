import { createRouter, createWebHistory } from 'vue-router'

// 使用懒加载导入组件，减少初始加载时间
const BlogHomePage = () => import('../views/BlogHomePage.vue')
const ChatView = () => import('../views/ChatView.vue')
const RecommendedGamesPage = () => import('../views/RecommendedGamesPage.vue')
const ProfilePage = () => import('../views/ProfilePage.vue')
const GameDetail = () => import('../views/GameDetail.vue')
const AuthView = () => import('../views/AuthView.vue')
const PostDetail = () => import('../views/PostDetail.vue')
const PostDetailView = () => import('../views/PostDetailView.vue')
const SearchPage = () => import('../views/SearchPage.vue')

// 为新游戏创建简单的页面组件
const SpaceWarPage = {
  template: `
    <div class="game-page">
      <h1>🚀 星际战争</h1>
      <p>太空战略对决 - 指挥你的星际舰队，征服星系，建立你的太空帝国！</p>
      <router-link to="/" class="back-link">返回首页</router-link>
    </div>
  `
}

const MagicWorldPage = {
  template: `
    <div class="game-page">
      <h1>🧙‍♂️ 魔法世界</h1>
      <p>奇幻冒险之旅 - 掌握强大魔法，探索神秘世界，成为传奇魔法师！</p>
      <router-link to="/" class="back-link">返回首页</router-link>
    </div>
  `
}

const RacingPage = {
  template: `
    <div class="game-page">
      <h1>🏎️ 赛车传奇</h1>
      <p>竞速游戏 - 体验真实驾驶和激烈竞争！</p>
      <router-link to="/" class="back-link">返回首页</router-link>
    </div>
  `
}

// 资讯页面
const NewsPage = {
  template: `
    <div class="news-page">
      <h1>游戏资讯</h1>
      <p>最新游戏新闻和更新公告</p>
      <router-link to="/" class="back-link">返回首页</router-link>
    </div>
  `
}

// 攻略页面
const GuidesPage = {
  template: `
    <div class="guides-page">
      <h1>游戏攻略</h1>
      <p>各种游戏的详细攻略和技巧</p>
      <router-link to="/" class="back-link">返回首页</router-link>
    </div>
  `
}

// 评测页面
const ReviewsPage = {
  template: `
    <div class="reviews-page">
      <h1>游戏评测</h1>
      <p>深度游戏评测和体验报告</p>
      <router-link to="/" class="back-link">返回首页</router-link>
    </div>
  `
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: BlogHomePage
    },
    {
      path: '/game/:id',
      name: 'gameDetail',
      component: GameDetail
    },

    {
      path: '/spacewar',
      name: 'spacewar',
      component: SpaceWarPage
    },
    {
      path: '/magicworld',
      name: 'magicworld',
      component: MagicWorldPage
    },
    {
      path: '/racing',
      name: 'racing',
      component: RacingPage
    },
    {
      path: '/news',
      name: 'news',
      component: NewsPage
    },
    {
      path: '/guides',
      name: 'guides',
      component: GuidesPage
    },
    {
      path: '/reviews',
      name: 'reviews',
      component: ReviewsPage
    },
    {
      path: '/recommended-games',
      name: 'recommendedGames',
      component: RecommendedGamesPage
    },
    {
      path: '/chat-demo',
      name: 'chatDemo',
      component: ChatView
    },
    {
      path: '/auth',
      name: 'auth',
      component: AuthView
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfilePage,
      meta: {
        requiresAuth: true
      }
    },
    {
      path: '/post/:id',
      name: 'postDetail',
      component: PostDetail
    },
    {
      path: '/post-detail/:id',
      name: 'postDetailView',
      component: PostDetailView
    },
    {
      path: '/search',
      name: 'search',
      component: SearchPage
    },
    // 404页面
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      redirect: '/'
    }
  ]
})

// 路由守卫，检查是否需要认证
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const user = localStorage.getItem('deltaForceUser')
    if (user) {
      next()
    } else {
      // 如果没有登录，重定向到主页
      next('/')
    }
  } else {
    next()
  }
})

export default router
