import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authAPI } from '@/utils/apiService'
import { PERMISSION_LEVELS } from '@/utils/permission.js'
import { userCache } from '@/utils/cache.js'

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref(null)
  const token = ref('')
  const isLoggedIn = computed(() => !!token.value && !!user.value)
  
  // 登录后重定向路径
  const redirectAfterLogin = ref('')
  
  // 初始化用户状态（从本地存储恢复）
  const initializeUser = () => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    
    if (storedToken) {
      token.value = storedToken
      
      // 如果有token但没有用户信息，尝试从localStorage获取
      if (!storedUser) {
        // 尝试从本地数据库获取用户信息
        const tokenParts = storedToken.split('_')
        if (tokenParts.length >= 3) {
          const userId = tokenParts[2]
          // 这里可以添加从本地数据库获取用户信息的逻辑
          console.log('从token解析用户ID:', userId)
        }
        // 设置全局登录状态
        localStorage.setItem('isAuthenticated', 'true')
        return true
      } else {
        try {
          user.value = JSON.parse(storedUser)
          
          // 设置全局登录状态
          localStorage.setItem('isAuthenticated', 'true')
          
          // 验证token有效性（在实际应用中，这里应该调用API验证）
          // 这里简化处理，假设token有效
          return true
        } catch (error) {
          console.error('恢复用户状态失败:', error)
          logout()
          return false
        }
      }
    } else {
      // 确保没有设置登录状态
      localStorage.removeItem('isAuthenticated')
      return false
    }
  }
  
  // 登录
  const login = async (credentials) => {
    try {
      // 使用API服务进行登录
      const response = await authAPI.login(credentials)
      
      if (response.success) {
        token.value = response.data.token
        user.value = response.data.user
        
        // 保存到本地存储
        localStorage.setItem('token', token.value)
        localStorage.setItem('user', JSON.stringify(user.value))
        
        // 设置全局登录状态
        localStorage.setItem('isAuthenticated', 'true')
        
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message || '登录失败' }
      }
    } catch (error) {
      console.error('登录错误:', error)
      
      // 如果是模拟环境或网络错误，尝试使用本地数据库
      if (import.meta.env.DEV || error.message.includes('fetch')) {
        // 导入本地数据库
        const { validateUserLogin } = await import('../utils/localDatabase.js')
        
        // 使用本地数据库验证用户
        const localResponse = validateUserLogin(
          credentials.username || credentials.email, 
          credentials.password
        )
        
        if (localResponse.success) {
          token.value = localResponse.data.token
          user.value = localResponse.data.user
          
          // 保存到本地存储
          localStorage.setItem('token', token.value)
          localStorage.setItem('user', JSON.stringify(user.value))
          
          // 设置全局登录状态
          localStorage.setItem('isAuthenticated', 'true')
          
          return { success: true, data: localResponse.data }
        } else {
          return { success: false, message: localResponse.message || '登录失败' }
        }
      }
      
      return { success: false, message: error.message || '登录过程中发生错误' }
    }
  }
  
  // 注册
  const register = async (userData) => {
    try {
      // 使用API服务进行注册
      const response = await authAPI.register(userData)
      
      if (response.success) {
        // 注册成功后自动登录
        return await login({
          username: userData.username,
          password: userData.password
        })
      } else {
        return { success: false, message: response.message || '注册失败' }
      }
    } catch (error) {
      console.error('注册错误:', error)
      
      // 如果是模拟环境，使用模拟数据
      if (import.meta.env.DEV && error.message.includes('fetch')) {
        // 模拟API响应
        const mockResponse = {
          success: true,
          message: '注册成功'
        }
        
        if (mockResponse.success) {
          // 注册成功后自动登录
          return await login({
            username: userData.username,
            password: userData.password
          })
        } else {
          return { success: false, message: '注册失败' }
        }
      }
      
      return { success: false, message: error.message || '注册过程中发生错误' }
    }
  }
  
  // 登出
  const logout = async () => {
    try {
      // 调用API进行登出
      await authAPI.logout()
    } catch (error) {
      console.error('登出API调用失败:', error)
      // 即使API调用失败，也要清除本地状态
    } finally {
      // 清除本地状态
      user.value = null
      token.value = ''
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('isAuthenticated')
    }
  }
  
  // 检查登录状态有效性
  const checkAuthStatus = async () => {
    if (!token.value) {
      return false
    }
    
    try {
      // 使用API服务验证token
      const response = await authAPI.verifyToken()
      return response.success
    } catch (error) {
      console.error('验证token失败:', error)
      
      // 如果是模拟环境，假设验证成功
      if (import.meta.env.DEV && error.message.includes('fetch')) {
        return true
      }
      
      logout()
      return false
    }
  }
  
  // 刷新token
  const refreshToken = async () => {
    if (!token.value) {
      return false
    }
    
    try {
      // 使用API服务刷新token
      const response = await authAPI.refreshToken()
      
      if (response.success) {
        token.value = response.data.token
        localStorage.setItem('token', token.value)
        return true
      }
      
      return false
    } catch (error) {
      console.error('刷新token失败:', error)
      
      // 如果是模拟环境，模拟刷新成功
      if (import.meta.env.DEV && error.message.includes('fetch')) {
        const newToken = 'refreshed-mock-jwt-token-' + Date.now()
        token.value = newToken
        localStorage.setItem('token', newToken)
        return true
      }
      
      logout()
      return false
    }
  }
  
  // 更新用户信息
  const updateUser = (newUserData) => {
    if (user.value) {
      user.value = { ...user.value, ...newUserData }
      localStorage.setItem('user', JSON.stringify(user.value))
      // 缓存用户信息
      userCache.setUserInfo(user.value)
    }
  }
  
  // Update profile alias for compatibility
  const updateProfile = updateUser

  
  // 添加游戏到收藏
  const addToFavorites = (gameId) => {
    if (user.value && !user.value.favorites.includes(gameId)) {
      user.value.favorites.push(gameId)
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }
  
  // 从收藏中移除游戏
  const removeFromFavorites = (gameId) => {
    if (user.value && user.value.favorites.includes(gameId)) {
      const index = user.value.favorites.indexOf(gameId)
      user.value.favorites.splice(index, 1)
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }
  
  // 检查游戏是否已收藏
  const isGameFavorited = (gameId) => {
    return user.value ? user.value.favorites.includes(gameId) : false
  }
  
  // 添加帖子到用户列表
  const addPost = (postId) => {
    if (user.value && !user.value.posts.includes(postId)) {
      user.value.posts.push(postId)
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }
  
  // 从用户列表中移除帖子
  const removePost = (postId) => {
    if (user.value && user.value.posts.includes(postId)) {
      const index = user.value.posts.indexOf(postId)
      user.value.posts.splice(index, 1)
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }
  
  // 设置登录后重定向路径
  const setRedirectAfterLogin = (path) => {
    redirectAfterLogin.value = path
  }
  
  // 获取登录后重定向路径
  const getRedirectAfterLogin = () => {
    return redirectAfterLogin.value
  }
  
  // 清除登录后重定向路径
  const clearRedirectAfterLogin = () => {
    redirectAfterLogin.value = ''
  }
  
  // 获取用户权限级别
  const getUserPermissionLevel = () => {
    if (!user.value) return PERMISSION_LEVELS.GUEST
    
    // 根据用户角色或等级确定权限级别
    // 这里简化处理，实际应根据业务逻辑确定
    if (user.value.role === 'admin' || user.value.level >= 10) {
      return PERMISSION_LEVELS.ADMIN
    } else if (user.value.role === 'moderator' || user.value.level >= 5) {
      return PERMISSION_LEVELS.MODERATOR
    } else if (user.value.role === 'vip' || user.value.level >= 3) {
      return PERMISSION_LEVELS.VIP
    } else {
      return PERMISSION_LEVELS.USER
    }
  }
  
  // 检查用户是否有特定权限
  const hasPermission = (requiredLevel) => {
    const userLevel = getUserPermissionLevel()
    return userLevel >= requiredLevel
  }
  
  // 检查用户是否可以执行敏感操作
  const canPerformSensitiveAction = (actionType) => {
    // 管理员可以执行所有操作
    if (getUserPermissionLevel() >= PERMISSION_LEVELS.ADMIN) {
      return true
    }
    
    // 普通用户不能执行某些敏感操作
    const restrictedActions = ['delete_account', 'change_role', 'access_admin_panel']
    return !restrictedActions.includes(actionType)
  }
  
  return {
    // 状态
    user,
    token,
    isLoggedIn,
    redirectAfterLogin,
    
    // 方法
    initializeUser,
    login,
    register,
    logout,
    checkAuthStatus,
    refreshToken,
    updateUser,
    updateProfile,
    addToFavorites,
    removeFromFavorites,
    isGameFavorited,
    addPost,
    removePost,
    setRedirectAfterLogin,
    getRedirectAfterLogin,
    clearRedirectAfterLogin,
    
    // 权限相关方法
    getUserPermissionLevel,
    hasPermission,
    canPerformSensitiveAction
  }
})