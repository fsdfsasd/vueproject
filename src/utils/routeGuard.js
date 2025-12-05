// 路由守卫配置
import { useUserStore } from '@/stores/userStore'
import { hasPermission, hasRole, isRoleAtLeast } from '@/utils/adminPermission'
import { ROLES } from '@/utils/adminPermission'

// 不需要登录就可以访问的页面
export const WHITE_LIST = [
  '/login',
  '/register',
  '/forgot-password',
  '/404',
  '/403'
]

// 需要管理员权限的路径前缀
export const ADMIN_PREFIX = '/admin'

// 需要特定权限的路径
export const PERMISSION_ROUTES = {
  '/admin/user': ['user:view'],
  '/admin/user/create': ['user:create'],
  '/admin/user/edit': ['user:edit'],
  '/admin/user/delete': ['user:delete'],
  '/admin/content': ['content:view'],
  '/admin/content/create': ['content:create'],
  '/admin/content/edit': ['content:edit'],
  '/admin/content/delete': ['content:delete'],
  '/admin/system': ['system:view'],
  '/admin/system/edit': ['system:edit'],
  '/admin/dashboard': ['data:view'],
  '/admin/data/export': ['data:export']
}

// 需要特定角色的路径
export const ROLE_ROUTES = {
  '/admin/system': [ROLES.SUPER_ADMIN],
  '/admin/system/edit': [ROLES.SUPER_ADMIN],
  '/admin/user/delete': [ROLES.SUPER_ADMIN, ROLES.ADMIN]
}

// 路由守卫函数
export function createRouteGuard(router) {
  router.beforeEach(async (to, from, next) => {
    const userStore = useUserStore()
    
    // 如果在白名单中，直接放行
    if (WHITE_LIST.includes(to.path)) {
      next()
      return
    }
    
    // 检查是否已登录
    if (!userStore.isLoggedIn) {
      // 未登录，重定向到登录页
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
      return
    }
    
    // 检查是否是管理员路径
    if (to.path.startsWith(ADMIN_PREFIX)) {
      // 检查用户是否有管理员角色
      if (!hasRole(ROLES.ADMIN) && !hasRole(ROLES.SUPER_ADMIN)) {
        // 不是管理员，重定向到403页面
        next('/403')
        return
      }
      
      // 检查特定路径的权限要求
      const requiredPermissions = PERMISSION_ROUTES[to.path]
      if (requiredPermissions && !hasPermission(requiredPermissions)) {
        // 没有所需权限，重定向到403页面
        next('/403')
        return
      }
      
      // 检查特定路径的角色要求
      const requiredRoles = ROLE_ROUTES[to.path]
      if (requiredRoles && !hasAnyRole(requiredRoles)) {
        // 没有所需角色，重定向到403页面
        next('/403')
        return
      }
    }
    
    // 所有检查通过，放行
    next()
  })
  
  router.afterEach((to, from) => {
    // 可以在这里添加页面访问日志记录
    console.log(`路由从 ${from.path} 切换到 ${to.path}`)
  })
}

// 检查用户是否有访问特定路由的权限
export function canAccessRoute(route) {
  // 如果在白名单中，所有人都可以访问
  if (WHITE_LIST.includes(route.path)) {
    return true
  }
  
  const userStore = useUserStore()
  
  // 检查是否已登录
  if (!userStore.isLoggedIn) {
    return false
  }
  
  // 检查是否是管理员路径
  if (route.path.startsWith(ADMIN_PREFIX)) {
    // 检查用户是否有管理员角色
    if (!hasRole(ROLES.ADMIN) && !hasRole(ROLES.SUPER_ADMIN)) {
      return false
    }
    
    // 检查特定路径的权限要求
    const requiredPermissions = PERMISSION_ROUTES[route.path]
    if (requiredPermissions && !hasPermission(requiredPermissions)) {
      return false
    }
    
    // 检查特定路径的角色要求
    const requiredRoles = ROLE_ROUTES[route.path]
    if (requiredRoles && !hasAnyRole(requiredRoles)) {
      return false
    }
  }
  
  return true
}

// 根据用户角色过滤路由
export function filterRoutesByRole(routes, userRole) {
  if (!userRole) {
    return routes.filter(route => WHITE_LIST.includes(route.path))
  }
  
  return routes.filter(route => {
    // 如果在白名单中，保留
    if (WHITE_LIST.includes(route.path)) {
      return true
    }
    
    // 如果不是管理员路径，保留
    if (!route.path.startsWith(ADMIN_PREFIX)) {
      return true
    }
    
    // 检查角色要求
    const requiredRoles = ROLE_ROUTES[route.path]
    if (requiredRoles && !requiredRoles.includes(userRole)) {
      return false
    }
    
    // 检查权限要求
    const requiredPermissions = PERMISSION_ROUTES[route.path]
    if (requiredPermissions) {
      const userPermissions = ROLE_PERMISSIONS[userRole] || []
      return requiredPermissions.some(permission => userPermissions.includes(permission))
    }
    
    return true
  })
}

// 获取用户可访问的路由列表
export function getAccessibleRoutes(userRole) {
  // 这里应该从路由配置中获取所有路由，然后过滤
  // 为了简化，这里只返回一个示例
  const allRoutes = [
    { path: '/admin/dashboard', name: 'Dashboard' },
    { path: '/admin/user', name: 'UserManagement' },
    { path: '/admin/user/create', name: 'UserCreate' },
    { path: '/admin/user/edit', name: 'UserEdit' },
    { path: '/admin/user/delete', name: 'UserDelete' },
    { path: '/admin/content', name: 'ContentManagement' },
    { path: '/admin/content/create', name: 'ContentCreate' },
    { path: '/admin/content/edit', name: 'ContentEdit' },
    { path: '/admin/content/delete', name: 'ContentDelete' },
    { path: '/admin/system', name: 'SystemSettings' },
    { path: '/admin/system/edit', name: 'SystemEdit' },
    { path: '/admin/data/export', name: 'DataExport' }
  ]
  
  return filterRoutesByRole(allRoutes, userRole)
}