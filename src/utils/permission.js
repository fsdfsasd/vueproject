/**
 * 权限控制工具类
 * 用于管理用户权限和敏感操作验证
 */
import { computed } from 'vue'

// 敏感操作类型
export const SENSITIVE_ACTIONS = {
  CHANGE_EMAIL: 'change_email',
  CHANGE_PHONE: 'change_phone',
  CHANGE_PASSWORD: 'change_password',
  DELETE_ACCOUNT: 'delete_account',
  CHANGE_PAYMENT_METHOD: 'change_payment_method',
  VIEW_SENSITIVE_INFO: 'view_sensitive_info',
  EXPORT_DATA: 'export_data'
}

// 权限级别
export const PERMISSION_LEVELS = {
  BASIC: 'basic',          // 基础权限
  VERIFIED: 'verified',    // 已验证用户
  PREMIUM: 'premium',      // 高级用户
  ADMIN: 'admin'           // 管理员
}

// 用户角色权限映射
export const ROLE_PERMISSIONS = {
  [PERMISSION_LEVELS.BASIC]: [
    'view_profile',
    'edit_basic_info',
    'view_orders'
  ],
  [PERMISSION_LEVELS.VERIFIED]: [
    'view_profile',
    'edit_basic_info',
    'view_orders',
    'change_email',
    'change_phone',
    'add_payment_method'
  ],
  [PERMISSION_LEVELS.PREMIUM]: [
    'view_profile',
    'edit_basic_info',
    'view_orders',
    'change_email',
    'change_phone',
    'change_password',
    'add_payment_method',
    'change_payment_method',
    'export_data'
  ],
  [PERMISSION_LEVELS.ADMIN]: [
    'view_profile',
    'edit_basic_info',
    'view_orders',
    'change_email',
    'change_phone',
    'change_password',
    'add_payment_method',
    'change_payment_method',
    'view_sensitive_info',
    'export_data',
    'delete_account',
    'manage_users'
  ]
}

/**
 * 检查用户是否有执行特定操作的权限
 * @param {string} action 操作类型
 * @param {Object} user 用户对象
 * @returns {boolean} 是否有权限
 */
export const hasPermission = (action, user) => {
  if (!user || !user.role) {
    return false
  }
  
  const userPermissions = ROLE_PERMISSIONS[user.role] || []
  return userPermissions.includes(action)
}

/**
 * 检查操作是否为敏感操作
 * @param {string} action 操作类型
 * @returns {boolean} 是否为敏感操作
 */
export const isSensitiveAction = (action) => {
  return Object.values(SENSITIVE_ACTIONS).includes(action)
}

/**
 * 获取敏感操作的验证方式
 * @param {string} action 操作类型
 * @param {Object} user 用户对象
 * @returns {Array} 验证方式列表
 */
export const getVerificationMethods = (action, user) => {
  const methods = []
  
  // 所有敏感操作都支持密码验证
  if (user.hasPassword) {
    methods.push('password')
  }
  
  // 如果用户绑定了手机，支持短信验证
  if (user.phone) {
    methods.push('sms')
  }
  
  // 如果用户绑定了邮箱，支持邮箱验证
  if (user.email) {
    methods.push('email')
  }
  
  // 高级用户和管理员支持二次验证应用
  if ([PERMISSION_LEVELS.PREMIUM, PERMISSION_LEVELS.ADMIN].includes(user.role)) {
    methods.push('totp')
  }
  
  return methods
}

/**
 * 验证敏感操作
 * @param {string} action 操作类型
 * @param {string} method 验证方式
 * @param {string} code 验证码
 * @param {Object} user 用户对象
 * @returns {Promise<boolean>} 验证是否成功
 */
export const verifySensitiveAction = async (action, method, code, user) => {
  // 模拟验证过程，实际应用中应该调用API
  return new Promise((resolve) => {
    setTimeout(() => {
      let isValid = false
      
      switch (method) {
        case 'password':
          // 密码验证，实际应用中应该发送到服务器验证
          isValid = code && code.length >= 6
          break
          
        case 'sms':
          // 短信验证码验证
          isValid = code === '123456' // 模拟固定验证码
          break
          
        case 'email':
          // 邮箱验证码验证
          isValid = code === '654321' // 模拟固定验证码
          break
          
        case 'totp':
          // 二次验证应用验证
          isValid = code && code.length === 6 && /^\d{6}$/.test(code)
          break
      }
      
      resolve(isValid)
    }, 1000)
  })
}

/**
 * 记录敏感操作日志
 * @param {string} action 操作类型
 * @param {Object} user 用户对象
 * @param {Object} metadata 额外信息
 * @returns {Promise<boolean>} 记录是否成功
 */
export const logSensitiveAction = async (action, user, metadata = {}) => {
  // 模拟记录日志，实际应用中应该发送到服务器
  console.log('敏感操作日志:', {
    action,
    userId: user.id,
    username: user.username,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    ip: metadata.ip || 'unknown',
    ...metadata
  })
  
  return true
}

/**
 * 检查用户是否需要完成额外验证
 * @param {Object} user 用户对象
 * @returns {boolean} 是否需要额外验证
 */
export const requiresAdditionalVerification = (user) => {
  // 如果用户最近更改过密码或敏感信息，需要额外验证
  const lastPasswordChange = new Date(user.lastPasswordChange || 0)
  const lastSensitiveChange = new Date(user.lastSensitiveChange || 0)
  const now = new Date()
  
  // 如果密码更改时间在7天内，需要额外验证
  const daysSincePasswordChange = (now - lastPasswordChange) / (1000 * 60 * 60 * 24)
  if (daysSincePasswordChange < 7) {
    return true
  }
  
  // 如果敏感信息更改时间在24小时内，需要额外验证
  const hoursSinceSensitiveChange = (now - lastSensitiveChange) / (1000 * 60 * 60)
  if (hoursSinceSensitiveChange < 24) {
    return true
  }
  
  return false
}

/**
 * 获取用户权限级别
 * @param {Object} user 用户对象
 * @returns {string} 权限级别
 */
export const getUserPermissionLevel = (user) => {
  if (!user) {
    return null
  }
  
  // 检查用户角色
  if (user.role && Object.values(PERMISSION_LEVELS).includes(user.role)) {
    return user.role
  }
  
  // 根据用户属性推断权限级别
  if (user.isAdmin) {
    return PERMISSION_LEVELS.ADMIN
  }
  
  if (user.isPremium) {
    return PERMISSION_LEVELS.PREMIUM
  }
  
  if (user.isVerified) {
    return PERMISSION_LEVELS.VERIFIED
  }
  
  return PERMISSION_LEVELS.BASIC
}

/**
 * 权限控制装饰器
 * 用于装饰需要权限控制的函数
 * @param {string} action 操作类型
 * @param {Object} options 选项
 * @returns {Function} 装饰后的函数
 */
export const withPermissionCheck = (action, options = {}) => {
  return (target, propertyKey, descriptor) => {
    const originalMethod = descriptor.value
    
    descriptor.value = async function(...args) {
      const user = this.user || options.user
      
      // 检查权限
      if (!hasPermission(action, user)) {
        throw new Error(`没有权限执行操作: ${action}`)
      }
      
      // 如果是敏感操作，进行验证
      if (isSensitiveAction(action)) {
        const { method, code } = options.verification || {}
        
        if (!method || !code) {
          throw new Error(`敏感操作需要验证: ${action}`)
        }
        
        const isValid = await verifySensitiveAction(action, method, code, user)
        if (!isValid) {
          throw new Error(`验证失败: ${action}`)
        }
        
        // 记录敏感操作
        await logSensitiveAction(action, user, options.metadata)
      }
      
      // 执行原方法
      return originalMethod.apply(this, args)
    }
    
    return descriptor
  }
}

/**
 * 创建权限控制组合式API
 * @param {Object} user 用户对象
 * @returns {Object} 权限控制API
 */
export const usePermissionControl = (user) => {
  const permissionLevel = computed(() => getUserPermissionLevel(user.value))
  const permissions = computed(() => ROLE_PERMISSIONS[permissionLevel.value] || [])
  
  const can = (action) => {
    return hasPermission(action, user.value)
  }
  
  const cannot = (action) => {
    return !can(action)
  }
  
  const isSensitive = (action) => {
    return isSensitiveAction(action)
  }
  
  const getVerificationOptions = (action) => {
    if (!isSensitive(action)) {
      return []
    }
    return getVerificationMethods(action, user.value)
  }
  
  const verify = async (action, method, code) => {
    if (!isSensitive(action)) {
      return true
    }
    
    const isValid = await verifySensitiveAction(action, method, code, user.value)
    if (isValid) {
      await logSensitiveAction(action, user.value)
    }
    
    return isValid
  }
  
  return {
    permissionLevel,
    permissions,
    can,
    cannot,
    isSensitive,
    getVerificationOptions,
    verify
  }
}

export default {
  SENSITIVE_ACTIONS,
  PERMISSION_LEVELS,
  ROLE_PERMISSIONS,
  hasPermission,
  isSensitiveAction,
  getVerificationMethods,
  verifySensitiveAction,
  logSensitiveAction,
  requiresAdditionalVerification,
  getUserPermissionLevel,
  withPermissionCheck,
  usePermissionControl
}