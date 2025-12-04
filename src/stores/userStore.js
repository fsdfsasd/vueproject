import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authAPI } from '@/utils/apiService'

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref(null)
  const token = ref('')
  const isLoggedIn = computed(() => !!token.value && !!user.value)
  
  // 登录后重定向路径
  const redirectAfterLogin = ref('')
  
  // 初始化用户状态（从本地存储恢复）
  const initializeUser = () => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    
    if (savedToken && savedUser) {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser)
        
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
        
        return { success: true }
      } else {
        return { success: false, message: response.message || '登录失败' }
      }
    } catch (error) {
      console.error('登录错误:', error)
      
      // 如果是模拟环境，使用模拟数据
      if (import.meta.env.DEV && error.message.includes('fetch')) {
        // 模拟API响应
        const mockResponse = {
          success: true,
          data: {
            token: 'mock-jwt-token-' + Date.now(),
            user: {
              id: 'user-' + Date.now(),
              username: credentials.username,
              avatar: '👤',
              email: credentials.email || `${credentials.username}@example.com`,
              registrationDate: new Date().toISOString(),
              level: 1,
              experience: 0,
              badges: [],
              favorites: [],
              posts: [],
              reviews: []
            }
          }
        }
        
        if (mockResponse.success) {
          token.value = mockResponse.data.token
          user.value = mockResponse.data.user
          
          // 保存到本地存储
          localStorage.setItem('token', token.value)
          localStorage.setItem('user', JSON.stringify(user.value))
          
          // 设置全局登录状态
          localStorage.setItem('isAuthenticated', 'true')
          
          return { success: true }
        } else {
          return { success: false, message: '登录失败' }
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
    }
  }
  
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
    addToFavorites,
    removeFromFavorites,
    isGameFavorited,
    addPost,
    removePost,
    setRedirectAfterLogin,
    getRedirectAfterLogin,
    clearRedirectAfterLogin
  }
})