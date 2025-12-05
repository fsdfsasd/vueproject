/**
 * 数据缓存工具类
 * 使用 localStorage 实现客户端数据缓存，减少重复请求
 */

// 缓存键前缀
const CACHE_PREFIX = 'game_forum_'

// 默认缓存时间（毫秒）
const DEFAULT_EXPIRE_TIME = 24 * 60 * 60 * 1000 // 24小时

/**
 * 设置缓存
 * @param {string} key 缓存键
 * @param {any} data 缓存数据
 * @param {number} expireTime 过期时间（毫秒），默认24小时
 */
export const setCache = (key, data, expireTime = DEFAULT_EXPIRE_TIME) => {
  try {
    const cacheData = {
      data,
      timestamp: Date.now(),
      expireTime
    }
    
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(cacheData))
    return true
  } catch (error) {
    console.error('设置缓存失败:', error)
    return false
  }
}

/**
 * 获取缓存
 * @param {string} key 缓存键
 * @returns {any} 缓存数据，如果不存在或已过期则返回 null
 */
export const getCache = (key) => {
  try {
    const cacheStr = localStorage.getItem(`${CACHE_PREFIX}${key}`)
    
    if (!cacheStr) {
      return null
    }
    
    const cacheData = JSON.parse(cacheStr)
    
    // 检查是否过期
    if (Date.now() - cacheData.timestamp > cacheData.expireTime) {
      removeCache(key)
      return null
    }
    
    return cacheData.data
  } catch (error) {
    console.error('获取缓存失败:', error)
    return null
  }
}

/**
 * 删除缓存
 * @param {string} key 缓存键
 */
export const removeCache = (key) => {
  try {
    localStorage.removeItem(`${CACHE_PREFIX}${key}`)
    return true
  } catch (error) {
    console.error('删除缓存失败:', error)
    return false
  }
}

/**
 * 清除所有缓存
 */
export const clearAllCache = () => {
  try {
    const keys = Object.keys(localStorage)
    
    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(key)
      }
    })
    
    return true
  } catch (error) {
    console.error('清除缓存失败:', error)
    return false
  }
}

/**
 * 获取缓存大小（近似值，KB）
 * @returns {number} 缓存大小
 */
export const getCacheSize = () => {
  try {
    let totalSize = 0
    const keys = Object.keys(localStorage)
    
    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        const value = localStorage.getItem(key)
        totalSize += value.length
      }
    })
    
    return Math.round(totalSize / 1024) // 转换为KB
  } catch (error) {
    console.error('获取缓存大小失败:', error)
    return 0
  }
}

/**
 * 获取所有缓存键
 * @returns {Array} 缓存键列表
 */
export const getAllCacheKeys = () => {
  try {
    const keys = Object.keys(localStorage)
    return keys
      .filter(key => key.startsWith(CACHE_PREFIX))
      .map(key => key.substring(CACHE_PREFIX.length))
  } catch (error) {
    console.error('获取缓存键失败:', error)
    return []
  }
}

/**
 * 检查缓存是否存在且未过期
 * @param {string} key 缓存键
 * @returns {boolean} 是否存在有效缓存
 */
export const hasValidCache = (key) => {
  return getCache(key) !== null
}

/**
 * 获取缓存剩余时间（毫秒）
 * @param {string} key 缓存键
 * @returns {number} 剩余时间，如果不存在或已过期则返回 0
 */
export const getCacheRemainingTime = (key) => {
  try {
    const cacheStr = localStorage.getItem(`${CACHE_PREFIX}${key}`)
    
    if (!cacheStr) {
      return 0
    }
    
    const cacheData = JSON.parse(cacheStr)
    const elapsed = Date.now() - cacheData.timestamp
    const remaining = cacheData.expireTime - elapsed
    
    return Math.max(0, remaining)
  } catch (error) {
    console.error('获取缓存剩余时间失败:', error)
    return 0
  }
}

/**
 * 缓存装饰器函数
 * 用于装饰异步函数，自动缓存其结果
 * @param {string} key 缓存键
 * @param {number} expireTime 过期时间
 * @returns {Function} 装饰后的函数
 */
export const withCache = (key, expireTime = DEFAULT_EXPIRE_TIME) => {
  return (target, propertyKey, descriptor) => {
    const originalMethod = descriptor.value
    
    descriptor.value = async function(...args) {
      const cacheKey = `${key}_${JSON.stringify(args)}`
      
      // 尝试从缓存获取
      const cachedResult = getCache(cacheKey)
      if (cachedResult !== null) {
        return cachedResult
      }
      
      // 执行原方法
      const result = await originalMethod.apply(this, args)
      
      // 缓存结果
      setCache(cacheKey, result, expireTime)
      
      return result
    }
    
    return descriptor
  }
}

/**
 * 用户信息缓存管理
 */
export const userCache = {
  /**
   * 缓存用户基本信息
   * @param {Object} userInfo 用户信息
   */
  setUserInfo: (userInfo) => {
    return setCache('user_info', userInfo, DEFAULT_EXPIRE_TIME)
  },
  
  /**
   * 获取用户基本信息
   * @returns {Object|null} 用户信息
   */
  getUserInfo: () => {
    return getCache('user_info')
  },
  
  /**
   * 清除用户信息缓存
   */
  clearUserInfo: () => {
    return removeCache('user_info')
  }
}

/**
 * 订单数据缓存管理
 */
export const orderCache = {
  /**
   * 缓存订单列表
   * @param {Array} orderList 订单列表
   * @param {Object} filters 筛选条件
   */
  setOrderList: (orderList, filters = {}) => {
    const key = `order_list_${JSON.stringify(filters)}`
    return setCache(key, orderList, 30 * 60 * 1000) // 30分钟过期
  },
  
  /**
   * 获取订单列表
   * @param {Object} filters 筛选条件
   * @returns {Array|null} 订单列表
   */
  getOrderList: (filters = {}) => {
    const key = `order_list_${JSON.stringify(filters)}`
    return getCache(key)
  },
  
  /**
   * 清除订单列表缓存
   */
  clearOrderList: () => {
    const keys = getAllCacheKeys()
    keys.forEach(key => {
      if (key.startsWith('order_list_')) {
        removeCache(key)
      }
    })
  }
}

/**
 * 游戏数据缓存管理
 */
export const gameCache = {
  /**
   * 缓存游戏列表
   * @param {Array} gameList 游戏列表
   */
  setGameList: (gameList) => {
    return setCache('game_list', gameList, 2 * 60 * 60 * 1000) // 2小时过期
  },
  
  /**
   * 获取游戏列表
   * @returns {Array|null} 游戏列表
   */
  getGameList: () => {
    return getCache('game_list')
  },
  
  /**
   * 缓存游戏详情
   * @param {string} gameId 游戏ID
   * @param {Object} gameDetail 游戏详情
   */
  setGameDetail: (gameId, gameDetail) => {
    return setCache(`game_detail_${gameId}`, gameDetail, 60 * 60 * 1000) // 1小时过期
  },
  
  /**
   * 获取游戏详情
   * @param {string} gameId 游戏ID
   * @returns {Object|null} 游戏详情
   */
  getGameDetail: (gameId) => {
    return getCache(`game_detail_${gameId}`)
  }
}

/**
 * 论坛数据缓存管理
 */
export const forumCache = {
  /**
   * 缓存帖子列表
   * @param {Array} postList 帖子列表
   * @param {Object} filters 筛选条件
   */
  setPostList: (postList, filters = {}) => {
    const key = `post_list_${JSON.stringify(filters)}`
    return setCache(key, postList, 15 * 60 * 1000) // 15分钟过期
  },
  
  /**
   * 获取帖子列表
   * @param {Object} filters 筛选条件
   * @returns {Array|null} 帖子列表
   */
  getPostList: (filters = {}) => {
    const key = `post_list_${JSON.stringify(filters)}`
    return getCache(key)
  },
  
  /**
   * 缓存帖子详情
   * @param {string} postId 帖子ID
   * @param {Object} postDetail 帖子详情
   */
  setPostDetail: (postId, postDetail) => {
    return setCache(`post_detail_${postId}`, postDetail, 30 * 60 * 1000) // 30分钟过期
  },
  
  /**
   * 获取帖子详情
   * @param {string} postId 帖子ID
   * @returns {Object|null} 帖子详情
   */
  getPostDetail: (postId) => {
    return getCache(`post_detail_${postId}`)
  }
}

export default {
  setCache,
  getCache,
  removeCache,
  clearAllCache,
  getCacheSize,
  getAllCacheKeys,
  hasValidCache,
  getCacheRemainingTime,
  withCache,
  userCache,
  orderCache,
  gameCache,
  forumCache
}