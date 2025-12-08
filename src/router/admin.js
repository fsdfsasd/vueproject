import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { hasPermission, hasRole, hasAnyRole, hasAnyPermission, ROLES } from '@/utils/adminPermission'
import { createRouteGuard } from '@/utils/routeGuard'
import { createEnhancedLazyLoad, routePreloader, performanceMonitor } from '@/utils/routeOptimization'

// 后台管理组件懒加载（使用增强的懒加载）
const AdminLayout = createEnhancedLazyLoad(
  () => import('@/views/admin/AdminLayout.vue'), 
  'AdminLayout',
  { useCache: true, preload: true, preloadPriority: 1 }
)

const Dashboard = createEnhancedLazyLoad(
  () => import('@/views/admin/Dashboard.vue'), 
  'Dashboard',
  { useCache: true, preload: true, preloadPriority: 1 }
)

const UserManagement = createEnhancedLazyLoad(
  () => import('@/views/admin/UserManagement.vue'), 
  'UserManagement',
  { useCache: true, preload: true, preloadPriority: 2 }
)

const GameManagement = createEnhancedLazyLoad(
  () => import('@/views/admin/GameManagement.vue'), 
  'GameManagement',
  { useCache: true, preload: false, preloadPriority: 3 }
)

const PostManagement = createEnhancedLazyLoad(
  () => import('@/views/admin/PostManagement.vue'), 
  'PostManagement',
  { useCache: true, preload: false, preloadPriority: 3 }
)

const CommentManagement = createEnhancedLazyLoad(
  () => import('@/views/admin/CommentManagement.vue'), 
  'CommentManagement',
  { useCache: true, preload: false, preloadPriority: 3 }
)

const SystemSettings = createEnhancedLazyLoad(
  () => import('@/views/admin/SystemSettings.vue'), 
  'SystemSettings',
  { useCache: true, preload: false, preloadPriority: 4 }
)

const PermissionManagement = createEnhancedLazyLoad(
  () => import('@/views/admin/PermissionManagement.vue'), 
  'PermissionManagement',
  { useCache: true, preload: false, preloadPriority: 4 }
)

const DataAnalytics = createEnhancedLazyLoad(
  () => import('@/views/admin/DataAnalytics.vue'), 
  'DataAnalytics',
  { useCache: true, preload: false, preloadPriority: 2 }
)

const SystemLogs = createEnhancedLazyLoad(
  () => import('@/views/admin/SystemLogs.vue'), 
  'SystemLogs',
  { useCache: true, preload: false, preloadPriority: 4 }
)

// 后台管理路由配置
const adminRoutes = [
  {
    path: '/admin',
    component: AdminLayout,
    meta: {
      requiresAuth: true,
      requiresAdmin: true,
      title: '后台管理系统'
    },
    children: [
      // 仪表盘
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: Dashboard,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '仪表盘',
          permissions: ['data:view']
        }
      },
      // 用户管理
      {
        path: 'users',
        name: 'admin-users',
        component: UserManagement,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '用户管理',
          permissions: ['user:view']
        }
      },
      // 游戏管理
      {
        path: 'games',
        name: 'admin-games',
        component: GameManagement,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '游戏管理',
          permissions: ['game:view']
        }
      },
      // 帖子管理
      {
        path: 'posts',
        name: 'admin-posts',
        component: PostManagement,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '帖子管理',
          permissions: ['content:view']
        }
      },
      // 评论管理
      {
        path: 'comments',
        name: 'admin-comments',
        component: CommentManagement,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '评论管理',
          permissions: ['content:view']
        }
      },
      // 系统设置
      {
        path: 'settings',
        name: 'admin-settings',
        component: SystemSettings,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '系统设置',
          permissions: ['system:view'],
          roles: ['super_admin']
        }
      },
      // 权限管理
      {
        path: 'permissions',
        name: 'admin-permissions',
        component: PermissionManagement,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '权限管理',
          permissions: ['system:view'],
          roles: ['super_admin']
        }
      },
      // 数据分析
      {
        path: 'analytics',
        name: 'admin-analytics',
        component: DataAnalytics,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '数据分析',
          permissions: ['data:view']
        }
      },
      // 系统日志
      {
        path: 'logs',
        name: 'admin-logs',
        component: SystemLogs,
        meta: {
          requiresAuth: true,
          requiresAdmin: true,
          title: '系统日志',
          permissions: ['system:view'],
          roles: ['super_admin']
        }
      },
      // 404页面
      {
        path: ':pathMatch(.*)*',
        name: 'admin-not-found',
        component: () => import('@/views/admin/NotFound.vue'),
        meta: {
          title: '页面未找到'
        }
      }
    ]
  }
]

// 创建路由守卫
const setupAdminGuards = (router) => {
  router.beforeEach(async (to, from, next) => {
    // 记录路由开始
    performanceMonitor.recordRouteStart(to.path)
    
    // 检查是否需要认证
    if (to.matched.some(record => record.meta.requiresAuth)) {
      const userStore = useUserStore()
      
      if (!userStore.isLoggedIn) {
        return next({ path: '/auth', query: { redirect: to.fullPath } })
      }
      
      // 检查是否需要管理员权限 (允许 admin, super_admin, operator)
      if (to.matched.some(record => record.meta.requiresAdmin)) {
        if (!hasAnyRole([ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.OPERATOR])) {
          return next({ path: '/' })
        }
      }
      
      // 检查特定权限
      if (to.meta.permissions && to.meta.permissions.length > 0) {
        // 检查用户是否有任一所需权限
        if (!hasAnyPermission(to.meta.permissions)) {
          return next({ path: '/admin/dashboard' })
        }
      }
      
      // 检查特定角色
      if (to.meta.roles && to.meta.roles.length > 0) {
        if (!hasAnyRole(to.meta.roles)) {
          return next({ path: '/admin/dashboard' })
        }
      }
    }
    
    // 预加载高优先级路由
    if (to.meta.preloadRoutes && Array.isArray(to.meta.preloadRoutes)) {
      to.meta.preloadRoutes.forEach(routePath => {
        routePreloader.preloadRoute(routePath, 'high')
      })
    }
    
    next()
  })
  
  router.afterEach((to, from) => {
    // 记录路由结束
    performanceMonitor.recordRouteEnd(to.path)
    
    // 设置页面标题
    if (to.meta.title) {
      document.title = `${to.meta.title} - 后台管理系统`
    }
    
    // 从仪表盘预加载常用页面
    if (to.name === 'admin-dashboard') {
      setTimeout(() => {
        routePreloader.preloadRoute('/admin/users', 'medium')
        routePreloader.preloadRoute('/admin/games', 'medium')
        routePreloader.preloadRoute('/admin/posts', 'medium')
      }, 500)
    }
  })
}

export default adminRoutes
export { setupAdminGuards }