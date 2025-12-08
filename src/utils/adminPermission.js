// 后台管理系统权限管理工具
import { useUserStore } from '@/stores/userStore'

// 定义角色权限
export const ROLES = {
  SUPER_ADMIN: 'super_admin', // 超级管理员
  ADMIN: 'admin',             // 普通管理员
  OPERATOR: 'operator',       // 普通访客
  USER: 'user'                // 普通用户
}

// 定义页面权限
export const PERMISSIONS = {
  // 用户管理
  USER_VIEW: 'user:view',
  USER_CREATE: 'user:create',
  USER_EDIT: 'user:edit',
  USER_DELETE: 'user:delete',
  
  // 订单管理
  ORDER_VIEW: 'order:view',
  ORDER_EDIT: 'order:edit',

  // 游戏管理
  GAME_VIEW: 'game:view',
  GAME_CREATE: 'game:create',
  GAME_EDIT: 'game:edit',
  GAME_DELETE: 'game:delete',
  
  // 内容管理
  CONTENT_VIEW: 'content:view',
  CONTENT_CREATE: 'content:create',
  CONTENT_EDIT: 'content:edit',
  CONTENT_DELETE: 'content:delete',
  
  // 系统设置
  SYSTEM_VIEW: 'system:view',
  SYSTEM_EDIT: 'system:edit',
  
  // 数据分析
  DATA_VIEW: 'data:view',
  DATA_EXPORT: 'data:export'
}

// 角色权限映射
export const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: [
    // 超级管理员拥有所有权限
    PERMISSIONS.USER_VIEW,
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_EDIT,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.ORDER_VIEW,
    PERMISSIONS.ORDER_EDIT,
    PERMISSIONS.GAME_VIEW,
    PERMISSIONS.GAME_CREATE,
    PERMISSIONS.GAME_EDIT,
    PERMISSIONS.GAME_DELETE,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_EDIT,
    PERMISSIONS.CONTENT_DELETE,
    PERMISSIONS.SYSTEM_VIEW,
    PERMISSIONS.SYSTEM_EDIT,
    PERMISSIONS.DATA_VIEW,
    PERMISSIONS.DATA_EXPORT
  ],
  [ROLES.ADMIN]: [
    // 普通管理员拥有大部分权限，但不能修改系统设置
    PERMISSIONS.USER_VIEW,
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_EDIT,
    PERMISSIONS.ORDER_VIEW,
    PERMISSIONS.ORDER_EDIT,
    PERMISSIONS.GAME_VIEW,
    PERMISSIONS.GAME_CREATE,
    PERMISSIONS.GAME_EDIT,
    PERMISSIONS.GAME_DELETE,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_EDIT,
    PERMISSIONS.CONTENT_DELETE,
    PERMISSIONS.DATA_VIEW,
    PERMISSIONS.DATA_EXPORT
  ],
  [ROLES.OPERATOR]: [
    // 运营人员主要负责内容管理和数据查看
    PERMISSIONS.GAME_VIEW,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_EDIT,
    PERMISSIONS.CONTENT_DELETE,
    PERMISSIONS.DATA_VIEW
  ],
  [ROLES.USER]: [
    // 普通用户只有查看权限
    PERMISSIONS.USER_VIEW,
    PERMISSIONS.CONTENT_VIEW
  ]
}

// 检查用户是否有特定权限
export function hasPermission(permission) {
  const userStore = useUserStore()
  if (!userStore.isLoggedIn) {
    return false
  }
  
  const userRole = userStore.user?.role || ROLES.USER
  const userPermissions = ROLE_PERMISSIONS[userRole] || []
  
  return userPermissions.includes(permission)
}

// 检查用户是否有任一权限
export function hasAnyPermission(permissions) {
  if (!Array.isArray(permissions)) {
    return hasPermission(permissions)
  }
  
  return permissions.some(permission => hasPermission(permission))
}

// 检查用户是否有所有权限
export function hasAllPermissions(permissions) {
  if (!Array.isArray(permissions)) {
    return hasPermission(permissions)
  }
  
  return permissions.every(permission => hasPermission(permission))
}

// 检查用户是否有特定角色
export function hasRole(role) {
  const userStore = useUserStore()
  if (!userStore.isLoggedIn) {
    return false
  }
  
  const userRole = userStore.user?.role || ROLES.USER
  return userRole === role
}

// 检查用户是否有任一角色
export function hasAnyRole(roles) {
  if (!Array.isArray(roles)) {
    return hasRole(roles)
  }
  
  return roles.some(role => hasRole(role))
}

// 获取用户角色等级（数字越大，权限越高）
export function getRoleLevel(role) {
  const roleLevels = {
    [ROLES.SUPER_ADMIN]: 4,
    [ROLES.ADMIN]: 3,
    [ROLES.OPERATOR]: 2,
    [ROLES.USER]: 1
  }
  
  return roleLevels[role] || 0
}

// 检查用户角色是否高于或等于指定角色
export function isRoleAtLeast(minRole) {
  const userStore = useUserStore()
  if (!userStore.isLoggedIn) {
    return false
  }
  
  const userRole = userStore.user?.role || ROLES.USER
  return getRoleLevel(userRole) >= getRoleLevel(minRole)
}