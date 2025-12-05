/**
 * 路由懒加载和组件缓存优化工具
 */

// 组件缓存配置
export const componentCache = {
  // 缓存大小限制
  maxSize: 10,
  // 当前缓存
  cache: new Map(),
  
  /**
   * 获取缓存组件
   * @param {string} key - 缓存键
   * @returns {Object|null} 缓存的组件或null
   */
  get(key) {
    if (this.cache.has(key)) {
      // 移动到最前面（LRU策略）
      const component = this.cache.get(key)
      this.cache.delete(key)
      this.cache.set(key, component)
      return component
    }
    return null
  },
  
  /**
   * 设置缓存组件
   * @param {string} key - 缓存键
   * @param {Object} component - 组件对象
   */
  set(key, component) {
    // 如果已存在，先删除
    if (this.cache.has(key)) {
      this.cache.delete(key)
    }
    // 如果超过最大缓存，删除最旧的
    else if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }
    
    this.cache.set(key, component)
  },
  
  /**
   * 清除缓存
   */
  clear() {
    this.cache.clear()
  },
  
  /**
   * 获取缓存统计信息
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys())
    }
  }
}

// 预加载管理器
export const preloadManager = {
  // 预加载队列
  preloadQueue: [],
  // 是否正在预加载
  isPreloading: false,
  
  /**
   * 添加预加载任务
   * @param {Function} loadFn - 加载函数
   * @param {string} name - 组件名称
   * @param {number} priority - 优先级（数字越小优先级越高）
   */
  addTask(loadFn, name, priority = 5) {
    this.preloadQueue.push({ loadFn, name, priority })
    // 按优先级排序
    this.preloadQueue.sort((a, b) => a.priority - b.priority)
    
    // 如果当前没有在预加载，开始预加载
    if (!this.isPreloading) {
      this.processQueue()
    }
  },
  
  /**
   * 处理预加载队列
   */
  async processQueue() {
    if (this.preloadQueue.length === 0) {
      this.isPreloading = false
      return
    }
    
    this.isPreloading = true
    
    try {
      const task = this.preloadQueue.shift()
      console.log(`Preloading component: ${task.name}`)
      await task.loadFn()
      console.log(`Preloaded component: ${task.name}`)
    } catch (error) {
      console.error('Preload error:', error)
    }
    
    // 使用requestIdleCallback延迟处理下一个任务
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => this.processQueue())
    } else {
      setTimeout(() => this.processQueue(), 100)
    }
  },
  
  /**
   * 清空预加载队列
   */
  clearQueue() {
    this.preloadQueue = []
  }
}

// 创建增强的懒加载函数
export function createEnhancedLazyLoad(importFn, componentName, options = {}) {
  const {
    useCache = true,
    preload = false,
    preloadPriority = 5,
    timeout = 10000
  } = options
  
  // 生成缓存键
  const cacheKey = `component-${componentName}`
  
  // 如果需要预加载，添加到预加载队列
  if (preload) {
    preloadManager.addTask(
      () => importFn().then(module => {
        if (useCache) {
          componentCache.set(cacheKey, module.default)
        }
        return module
      }),
      componentName,
      preloadPriority
    )
  }
  
  // 返回懒加载函数
  return () => {
    // 先尝试从缓存获取
    if (useCache) {
      const cachedComponent = componentCache.get(cacheKey)
      if (cachedComponent) {
        return Promise.resolve(cachedComponent)
      }
    }
    
    // 创建超时Promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error(`Component ${componentName} loading timeout`)), timeout)
    })
    
    // 加载组件
    const loadPromise = importFn()
      .then(module => {
        const component = module.default
        
        // 缓存组件
        if (useCache) {
          componentCache.set(cacheKey, component)
        }
        
        return component
      })
      .catch(error => {
        console.error(`Failed to load component ${componentName}:`, error)
        
        // 返回错误组件
        return {
          template: `
            <div class="component-error">
              <h3>组件加载失败</h3>
              <p>${componentName} 组件加载出错</p>
              <button @click="$router.go(0)">刷新页面</button>
            </div>
          `
        }
      })
    
    // 使用Promise.race实现超时控制
    return Promise.race([loadPromise, timeoutPromise])
  }
}

// 路由预加载策略
export const routePreloadStrategies = {
  // 关键路由 - 立即预加载
  critical: {
    priority: 1,
    delay: 0
  },
  // 高优先级路由 - 短延迟预加载
  high: {
    priority: 2,
    delay: 100
  },
  // 中等优先级路由 - 中等延迟预加载
  medium: {
    priority: 3,
    delay: 500
  },
  // 低优先级路由 - 空闲时预加载
  low: {
    priority: 4,
    delay: 2000
  }
}

// 路由预加载管理器
export const routePreloader = {
  // 预加载的路由
  preloadedRoutes: new Set(),
  
  /**
   * 预加载路由组件
   * @param {Object} route - 路由对象
   * @param {string} strategy - 预加载策略
   */
  preloadRoute(route, strategy = 'medium') {
    if (this.preloadedRoutes.has(route.path)) {
      return // 已经预加载过
    }
    
    const config = routePreloadStrategies[strategy] || routePreloadStrategies.medium
    
    const preloadFn = () => {
      if (route.components) {
        // 预加载所有组件
        const componentPromises = Object.values(route.components).map(component => {
          if (typeof component === 'function') {
            return component()
          }
          return Promise.resolve()
        })
        
        return Promise.all(componentPromises)
      }
      return Promise.resolve()
    }
    
    // 延迟执行预加载
    setTimeout(() => {
      preloadFn().then(() => {
        this.preloadedRoutes.add(route.path)
        console.log(`Preloaded route: ${route.path}`)
      }).catch(error => {
        console.error(`Failed to preload route ${route.path}:`, error)
      })
    }, config.delay)
  },
  
  /**
   * 批量预加载路由
   * @param {Array} routes - 路由数组
   * @param {string} strategy - 预加载策略
   */
  preloadRoutes(routes, strategy = 'medium') {
    routes.forEach(route => {
      this.preloadRoute(route, strategy)
    })
  },
  
  /**
   * 清除预加载记录
   */
  clearPreloadedRoutes() {
    this.preloadedRoutes.clear()
  }
}

// 性能监控
export const performanceMonitor = {
  // 路由加载时间记录
  routeLoadTimes: {},
  
  /**
   * 记录路由开始加载
   * @param {string} routePath - 路由路径
   */
  recordRouteStart(routePath) {
    this.routeLoadTimes[routePath] = {
      startTime: performance.now(),
      endTime: null,
      duration: null
    }
  },
  
  /**
   * 记录路由加载完成
   * @param {string} routePath - 路由路径
   */
  recordRouteEnd(routePath) {
    if (this.routeLoadTimes[routePath]) {
      const endTime = performance.now()
      this.routeLoadTimes[routePath].endTime = endTime
      this.routeLoadTimes[routePath].duration = endTime - this.routeLoadTimes[routePath].startTime
      
      console.log(`Route ${routePath} loaded in ${this.routeLoadTimes[routePath].duration.toFixed(2)}ms`)
    }
  },
  
  /**
   * 获取路由加载统计
   * @returns {Object} 统计信息
   */
  getRouteStats() {
    const stats = {
      totalRoutes: Object.keys(this.routeLoadTimes).length,
      averageLoadTime: 0,
      slowestRoute: null,
      fastestRoute: null
    }
    
    if (stats.totalRoutes === 0) {
      return stats
    }
    
    const durations = Object.values(this.routeLoadTimes)
      .filter(record => record.duration !== null)
      .map(record => record.duration)
    
    if (durations.length === 0) {
      return stats
    }
    
    stats.averageLoadTime = durations.reduce((sum, duration) => sum + duration, 0) / durations.length
    
    const routeEntries = Object.entries(this.routeLoadTimes)
      .filter(([path, record]) => record.duration !== null)
    
    if (routeEntries.length > 0) {
      stats.slowestRoute = routeEntries.reduce((slowest, [path, record]) => 
        !slowest || record.duration > slowest.duration ? { path, duration: record.duration } : slowest, 
        null
      )
      
      stats.fastestRoute = routeEntries.reduce((fastest, [path, record]) => 
        !fastest || record.duration < fastest.duration ? { path, duration: record.duration } : fastest, 
        null
      )
    }
    
    return stats
  },
  
  /**
   * 清除性能记录
   */
  clearStats() {
    this.routeLoadTimes = {}
  }
}

// 导出所有工具
export default {
  componentCache,
  preloadManager,
  createEnhancedLazyLoad,
  routePreloadStrategies,
  routePreloader,
  performanceMonitor
}