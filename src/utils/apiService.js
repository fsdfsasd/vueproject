/**
 * API调用工具函数
 * 提供统一的API请求处理和错误处理机制
 */

// API基础URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// 导入本地数据库
import * as localDB from './localDatabase.js'

/**
 * 通用API请求函数
 * @param {string} endpoint - API端点
 * @param {Object} options - 请求选项
 * @param {string} options.method - HTTP方法 (GET, POST, PUT, DELETE等)
 * @param {Object} options.data - 请求数据
 * @param {Object} options.params - URL参数
 * @param {Object} options.headers - 自定义请求头
 * @returns {Promise} - 返回API响应
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    data = null,
    params = null,
    headers = {}
  } = options

  // 检查是否使用本地数据库
  const useLocalDB = import.meta.env.VITE_USE_LOCAL_DB === 'true' || 
                      !import.meta.env.VITE_API_BASE_URL

  // 如果使用本地数据库，直接调用本地数据库函数
  if (useLocalDB) {
    return handleLocalDBRequest(endpoint, method, data)
  }

  // 构建请求URL
  let url = `${API_BASE_URL}${endpoint}`
  
  // 添加查询参数
  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, value)
      }
    })
    const queryString = searchParams.toString()
    if (queryString) {
      url += `?${queryString}`
    }
  }

  // 获取认证token
  const token = localStorage.getItem('token')
  
  // 构建请求头
  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers
  }
  
  // 添加认证头
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  // 构建请求配置
  const requestConfig = {
    method,
    headers: requestHeaders
  }

  // 添加请求体
  if (data && method !== 'GET') {
    requestConfig.body = JSON.stringify(data)
  }

  try {
    const response = await fetch(url, requestConfig)
    
    // 处理HTTP错误状态
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `请求失败: ${response.status} ${response.statusText}`)
    }

    // 解析响应数据
    const responseData = await response.json()
    return responseData
  } catch (error) {
    console.error('API请求错误:', error)
    
    // 如果是网络错误，尝试使用本地数据库
    if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
      console.log('网络错误，尝试使用本地数据库')
      return handleLocalDBRequest(endpoint, method, data)
    }
    
    throw error
  }
}

/**
 * 处理本地数据库请求
 */
function handleLocalDBRequest(endpoint, method, data) {
  console.log(`使用本地数据库处理请求: ${method} ${endpoint}`)
  
  // 处理认证相关的请求
  if (endpoint === '/auth/login') {
    const result = localDB.validateUserLogin(data.username, data.password)
    return result
  }
  
  if (endpoint === '/auth/register') {
    const result = localDB.createUser(data)
    return result
  }
  
  if (endpoint === '/auth/logout') {
    return { success: true, message: '登出成功' }
  }
  
  if (endpoint === '/auth/verify') {
    // 简单验证token是否存在
    const token = localStorage.getItem('token')
    return { success: !!token }
  }
  
  if (endpoint === '/auth/refresh') {
    // 生成新token
    const newToken = 'token_' + Date.now()
    localStorage.setItem('token', newToken)
    return { success: true, data: { token: newToken } }
  }
  
  // 处理用户相关的请求
  if (endpoint.startsWith('/users/')) {
    const userId = endpoint.split('/')[2]
    
    if (method === 'GET') {
      const user = localDB.findUserById(userId)
      if (user) {
        return { success: true, data: { user: { ...user, password: undefined } } }
      } else {
        return { success: false, message: '用户不存在' }
      }
    }
    
    if (method === 'PUT') {
      return localDB.updateUser(userId, data)
    }
  }
  
  // 处理游戏相关的请求
  if (endpoint === '/games') {
    if (method === 'GET') {
      const games = localDB.getAllGames()
      return { success: true, data: { games } }
    }
    
    if (method === 'POST') {
      return localDB.createGame(data)
    }
  }
  
  // 处理帖子相关的请求
  if (endpoint === '/posts') {
    if (method === 'GET') {
      const posts = localDB.getAllPosts()
      return { success: true, data: { posts } }
    }
    
    if (method === 'POST') {
      return localDB.createPost(data)
    }
  }
  
  // 处理评论相关的请求
  if (endpoint === '/comments') {
    if (method === 'GET') {
      const comments = localDB.getAllComments()
      return { success: true, data: { comments } }
    }
    
    if (method === 'POST') {
      return localDB.createComment(data)
    }
  }
  
  // 默认返回错误
  return { success: false, message: '不支持的请求' }
}

/**
 * 用户认证相关API
 */
export const authAPI = {
  /**
   * 用户登录
   * @param {Object} credentials - 登录凭据
   * @param {string} credentials.username - 用户名或手机号
   * @param {string} credentials.password - 密码
   * @param {boolean} credentials.remember - 是否记住登录状态
   * @param {string} credentials.captcha - 验证码(可选)
   * @returns {Promise} - 登录结果
   */
  async login(credentials) {
    return apiRequest('/auth/login', {
      method: 'POST',
      data: credentials
    })
  },

  /**
   * 用户注册
   * @param {Object} userData - 用户数据
   * @param {string} userData.username - 用户名
   * @param {string} userData.email - 邮箱
   * @param {string} userData.password - 密码
   * @returns {Promise} - 注册结果
   */
  async register(userData) {
    return apiRequest('/auth/register', {
      method: 'POST',
      data: userData
    })
  },

  /**
   * 用户登出
   * @returns {Promise} - 登出结果
   */
  async logout() {
    return apiRequest('/auth/logout', {
      method: 'POST'
    })
  },

  /**
   * 刷新token
   * @returns {Promise} - 新token
   */
  async refreshToken() {
    return apiRequest('/auth/refresh', {
      method: 'POST'
    })
  },

  /**
   * 验证token有效性
   * @returns {Promise} - 验证结果
   */
  async verifyToken() {
    return apiRequest('/auth/verify', {
      method: 'GET'
    })
  },

  /**
   * 忘记密码
   * @param {Object} data - 请求数据
   * @param {string} data.email - 邮箱
   * @returns {Promise} - 请求结果
   */
  async forgotPassword(data) {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      data
    })
  },

  /**
   * 重置密码
   * @param {Object} data - 请求数据
   * @param {string} data.token - 重置token
   * @param {string} data.password - 新密码
   * @returns {Promise} - 重置结果
   */
  async resetPassword(data) {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      data
    })
  },

  /**
   * 获取验证码
   * @param {string} type - 验证码类型 (login, register, reset_password)
   * @returns {Promise} - 验证码数据
   */
  async getCaptcha(type = 'login') {
    return apiRequest('/auth/captcha', {
      method: 'GET',
      params: { type }
    })
  }
}

/**
 * 用户相关API
 */
export const userAPI = {
  /**
   * 获取用户信息
   * @param {string} userId - 用户ID
   * @returns {Promise} - 用户信息
   */
  async getUserInfo(userId) {
    return apiRequest(`/users/${userId}`, {
      method: 'GET'
    })
  },

  /**
   * 更新用户信息
   * @param {string} userId - 用户ID
   * @param {Object} userData - 更新的用户数据
   * @returns {Promise} - 更新结果
   */
  async updateUser(userId, userData) {
    return apiRequest(`/users/${userId}`, {
      method: 'PUT',
      data: userData
    })
  },

  /**
   * 更改密码
   * @param {Object} data - 请求数据
   * @param {string} data.currentPassword - 当前密码
   * @param {string} data.newPassword - 新密码
   * @returns {Promise} - 更改结果
   */
  async changePassword(data) {
    return apiRequest('/users/change-password', {
      method: 'POST',
      data
    })
  },

  /**
   * 上传头像
   * @param {FormData} formData - 包含头像文件的表单数据
   * @returns {Promise} - 上传结果
   */
  async uploadAvatar(formData) {
    const token = localStorage.getItem('token')
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/avatar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
          // 不设置Content-Type，让浏览器自动设置multipart/form-data边界
        },
        body: formData
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `上传失败: ${response.status} ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('头像上传错误:', error)
      throw error
    }
  }
}

/**
 * 游戏相关API
 */
export const gameAPI = {
  /**
   * 获取游戏列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 游戏列表
   */
  async getGames(params = {}) {
    return apiRequest('/games', {
      method: 'GET',
      params
    })
  },

  /**
   * 获取游戏详情
   * @param {string} gameId - 游戏ID
   * @returns {Promise} - 游戏详情
   */
  async getGameDetail(gameId) {
    return apiRequest(`/games/${gameId}`, {
      method: 'GET'
    })
  },

  /**
   * 获取游戏评论
   * @param {string} gameId - 游戏ID
   * @param {Object} params - 查询参数
   * @returns {Promise} - 游戏评论列表
   */
  async getGameReviews(gameId, params = {}) {
    return apiRequest(`/games/${gameId}/reviews`, {
      method: 'GET',
      params
    })
  },

  /**
   * 添加游戏评论
   * @param {string} gameId - 游戏ID
   * @param {Object} reviewData - 评论数据
   * @returns {Promise} - 添加结果
   */
  async addGameReview(gameId, reviewData) {
    return apiRequest(`/games/${gameId}/reviews`, {
      method: 'POST',
      data: reviewData
    })
  },

  /**
   * 收藏游戏
   * @param {string} gameId - 游戏ID
   * @returns {Promise} - 收藏结果
   */
  async favoriteGame(gameId) {
    return apiRequest(`/games/${gameId}/favorite`, {
      method: 'POST'
    })
  },

  /**
   * 取消收藏游戏
   * @param {string} gameId - 游戏ID
   * @returns {Promise} - 取消收藏结果
   */
  async unfavoriteGame(gameId) {
    return apiRequest(`/games/${gameId}/favorite`, {
      method: 'DELETE'
    })
  }
}

/**
 * 内容相关API
 */
export const contentAPI = {
  /**
   * 获取文章列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 文章列表
   */
  async getPosts(params = {}) {
    return apiRequest('/posts', {
      method: 'GET',
      params
    })
  },

  /**
   * 获取文章详情
   * @param {string} postId - 文章ID
   * @returns {Promise} - 文章详情
   */
  async getPostDetail(postId) {
    return apiRequest(`/posts/${postId}`, {
      method: 'GET'
    })
  },

  /**
   * 创建文章
   * @param {Object} postData - 文章数据
   * @returns {Promise} - 创建结果
   */
  async createPost(postData) {
    return apiRequest('/posts', {
      method: 'POST',
      data: postData
    })
  },

  /**
   * 更新文章
   * @param {string} postId - 文章ID
   * @param {Object} postData - 更新的文章数据
   * @returns {Promise} - 更新结果
   */
  async updatePost(postId, postData) {
    return apiRequest(`/posts/${postId}`, {
      method: 'PUT',
      data: postData
    })
  },

  /**
   * 删除文章
   * @param {string} postId - 文章ID
   * @returns {Promise} - 删除结果
   */
  async deletePost(postId) {
    return apiRequest(`/posts/${postId}`, {
      method: 'DELETE'
    })
  },

  /**
   * 点赞文章
   * @param {string} postId - 文章ID
   * @returns {Promise} - 点赞结果
   */
  async likePost(postId) {
    return apiRequest(`/posts/${postId}/like`, {
      method: 'POST'
    })
  },

  /**
   * 取消点赞文章
   * @param {string} postId - 文章ID
   * @returns {Promise} - 取消点赞结果
   */
  async unlikePost(postId) {
    return apiRequest(`/posts/${postId}/like`, {
      method: 'DELETE'
    })
  }
}

/**
 * 搜索API
 */
export const searchAPI = {
  /**
   * 搜索内容
   * @param {Object} params - 搜索参数
   * @param {string} params.q - 搜索关键词
   * @param {string} params.type - 搜索类型 (all, games, posts, users)
   * @param {number} params.page - 页码
   * @param {number} params.limit - 每页数量
   * @returns {Promise} - 搜索结果
   */
  async search(params) {
    return apiRequest('/search', {
      method: 'GET',
      params
    })
  },

  /**
   * 获取搜索建议
   * @param {string} query - 搜索查询
   * @returns {Promise} - 搜索建议
   */
  async getSuggestions(query) {
    return apiRequest('/search/suggestions', {
      method: 'GET',
      params: { q: query }
    })
  }
}