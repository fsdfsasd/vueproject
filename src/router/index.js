import { createRouter, createWebHistory } from 'vue-router'
import DeltaForcePage from '../views/DeltaForcePage.vue'
import ProfilePage from '../views/ProfilePage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'deltaforce',
      component: DeltaForcePage
    },
    {
      path: '/deltaforce',
      name: 'deltaforce-page',
      component: DeltaForcePage
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfilePage,
      meta: {
        requiresAuth: true
      }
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
