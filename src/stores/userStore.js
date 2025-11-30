import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')
  const isLoggedIn = computed(() => !!token.value && !!user.value)
  
  // 登录
  const login = async (credentials) => {
    try {
      // 这里应该是实际的API调用
      // const response = await apiService.login(credentials)
      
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
        
        return { success: true }
      } else {
        return { success: false, message: '登录失败' }
      }
    } catch (error) {
      console.error('登录错误:', error)
      return { success: false, message: '登录过程中发生错误' }
    }
  }
  
  // 注册
  const register = async (userData) => {
    try {
      // 这里应该是实际的API调用
      // const response = await apiService.register(userData)
      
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
    } catch (error) {
      console.error('注册错误:', error)
      return { success: false, message: '注册过程中发生错误' }
    }
  }
  
  // 登出
  const logout = () => {
    user.value = null
    token.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
  
  // 初始化用户状态（从本地存储恢复）
  const initializeUser = () => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    
    if (savedToken && savedUser) {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser)
      } catch (error) {
        console.error('恢复用户状态失败:', error)
        logout()
      }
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
  
  // 添加评论到用户列表
  const addReview = (reviewId) => {
    if (user.value && !user.value.reviews.includes(reviewId)) {
      user.value.reviews.push(reviewId)
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }
  
  // 添加游戏评分
  const addGameRating = (gameId, rating) => {
    if (!user.value.gameRatings) {
      user.value.gameRatings = {}
    }
    
    user.value.gameRatings[gameId] = rating
    localStorage.setItem('user', JSON.stringify(user.value))
  }
  
  // 获取游戏评分
  const getGameRating = (gameId) => {
    if (!user.value.gameRatings) {
      return 0
    }
    return user.value.gameRatings[gameId] || 0
  }
  
  // 检查用户是否已评分游戏
  const hasRatedGame = (gameId) => {
    if (!user.value.gameRatings) {
      return false
    }
    return user.value.gameRatings.hasOwnProperty(gameId)
  }
  
  // 增加用户经验值
  const addExperience = (amount) => {
    if (user.value) {
      user.value.experience += amount
      
      // 计算等级（每100经验升一级）
      const newLevel = Math.floor(user.value.experience / 100) + 1
      if (newLevel > user.value.level) {
        user.value.level = newLevel
        
        // 可以在这里添加升级奖励逻辑
        if (newLevel % 5 === 0) {
          // 每5级获得一个新徽章
          user.value.badges.push(`等级${newLevel}`)
        }
      }
      
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }
  
  // 设置登录后重定向路径
  const redirectAfterLogin = ref('')
  
  const setRedirectAfterLogin = (path) => {
    redirectAfterLogin.value = path
  }
  
  const getRedirectAfterLogin = () => {
    return redirectAfterLogin.value
  }
  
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
    login,
    register,
    logout,
    initializeUser,
    updateUser,
    addToFavorites,
    removeFromFavorites,
    isGameFavorited,
    addPost,
    addReview,
    addGameRating,
    getGameRating,
    hasRatedGame,
    addExperience,
    setRedirectAfterLogin,
    getRedirectAfterLogin,
    clearRedirectAfterLogin
  }
})