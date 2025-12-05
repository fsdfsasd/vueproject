/**
 * 防抖函数工具
 * 用于优化输入框实时验证，减少不必要的API调用和计算
 */

/**
 * 基础防抖函数
 * @param {Function} func - 需要防抖的函数
 * @param {number} delay - 延迟时间（毫秒）
 * @param {boolean} immediate - 是否立即执行
 * @returns {Function} - 防抖处理后的函数
 */
export function debounce(func, delay, immediate = false) {
  let timeoutId = null
  
  return function(...args) {
    const callNow = immediate && !timeoutId
    
    // 清除之前的定时器
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    
    // 设置新的定时器
    timeoutId = setTimeout(() => {
      timeoutId = null
      if (!immediate) {
        func.apply(this, args)
      }
    }, delay)
    
    // 如果需要立即执行
    if (callNow) {
      func.apply(this, args)
    }
  }
}

/**
 * 异步防抖函数
 * 适用于异步操作，如API调用
 * @param {Function} asyncFunc - 异步函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Function} - 防抖处理后的函数
 */
export function debounceAsync(asyncFunc, delay) {
  let timeoutId = null
  let lastCallTime = 0
  
  return function(...args) {
    return new Promise((resolve, reject) => {
      const now = Date.now()
      const timeSinceLastCall = now - lastCallTime
      
      // 清除之前的定时器
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      
      // 设置新的定时器
      timeoutId = setTimeout(async () => {
        try {
          const result = await asyncFunc.apply(this, args)
          resolve(result)
        } catch (error) {
          reject(error)
        }
        lastCallTime = Date.now()
      }, delay)
    })
  }
}

/**
 * 带取消功能的防抖函数
 * @param {Function} func - 需要防抖的函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Object} - 包含防抖函数和取消方法的对象
 */
export function debounceWithCancel(func, delay) {
  let timeoutId = null
  
  const debounced = function(...args) {
    return new Promise((resolve, reject) => {
      // 清除之前的定时器
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
      
      // 设置新的定时器
      timeoutId = setTimeout(async () => {
        try {
          const result = await func.apply(this, args)
          resolve(result)
        } catch (error) {
          reject(error)
        }
      }, delay)
    })
  }
  
  // 取消方法
  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }
  
  return { debounced, cancel }
}

/**
 * 带状态追踪的防抖函数
 * @param {Function} func - 需要防抖的函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Object} - 包含防抖函数和状态的对象
 */
export function debounceWithState(func, delay) {
  let timeoutId = null
  let isPending = false
  let lastArgs = null
  
  const debounced = function(...args) {
    lastArgs = args
    isPending = true
    
    // 清除之前的定时器
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    
    // 设置新的定时器
    timeoutId = setTimeout(async () => {
      isPending = false
      try {
        await func.apply(this, args)
      } catch (error) {
        console.error('Debounced function error:', error)
      }
    }, delay)
  }
  
  // 获取状态
  const getStatus = () => ({
    isPending,
    lastArgs
  })
  
  // 立即执行
  const flush = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
      isPending = false
      return func.apply(this, lastArgs)
    }
  }
  
  // 取消
  const cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
      isPending = false
    }
  }
  
  return { debounced, getStatus, flush, cancel }
}

/**
 * 表单验证防抖函数
 * 专门用于表单验证场景
 * @param {Function} validator - 验证函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Object} - 包含验证函数和状态的对象
 */
export function debounceValidator(validator, delay = 300) {
  const { debounced, getStatus, cancel, flush } = debounceWithState(validator, delay)
  
  // 验证状态
  let validationState = {
    isValid: true,
    errors: [],
    isDirty: false
  }
  
  const validate = async (value, ...args) => {
    validationState.isDirty = true
    try {
      const result = await debounced(value, ...args)
      validationState.isValid = true
      validationState.errors = []
      return { isValid: true, errors: [] }
    } catch (error) {
      validationState.isValid = false
      validationState.errors = Array.isArray(error) ? error : [error.message || error]
      return { isValid: false, errors: validationState.errors }
    }
  }
  
  // 获取验证状态
  const getValidationState = () => ({
    ...validationState,
    ...getStatus()
  })
  
  // 重置验证状态
  const reset = () => {
    validationState = {
      isValid: true,
      errors: [],
      isDirty: false
    }
    cancel()
  }
  
  return {
    validate,
    getValidationState,
    reset,
    flush,
    cancel
  }
}

/**
 * 搜索防抖函数
 * 专门用于搜索场景
 * @param {Function} searchFunc - 搜索函数
 * @param {number} delay - 延迟时间（毫秒）
 * @param {number} minQueryLength - 最小查询长度
 * @returns {Object} - 包含搜索函数和状态的对象
 */
export function debounceSearch(searchFunc, delay = 300, minQueryLength = 2) {
  const { debounced, getStatus, cancel, flush } = debounceWithState(searchFunc, delay)
  
  // 搜索状态
  let searchState = {
    query: '',
    results: [],
    isSearching: false,
    hasSearched: false
  }
  
  const search = async (query, ...args) => {
    searchState.query = query
    
    // 如果查询长度不足，直接返回空结果
    if (query.length < minQueryLength) {
      searchState.results = []
      searchState.hasSearched = false
      return { results: [], query }
    }
    
    searchState.isSearching = true
    
    try {
      const results = await debounced(query, ...args)
      searchState.results = results
      searchState.hasSearched = true
      return { results, query }
    } catch (error) {
      console.error('Search error:', error)
      searchState.results = []
      searchState.hasSearched = true
      return { results: [], query, error }
    } finally {
      searchState.isSearching = false
    }
  }
  
  // 获取搜索状态
  const getSearchState = () => ({
    ...searchState,
    ...getStatus()
  })
  
  // 重置搜索状态
  const reset = () => {
    searchState = {
      query: '',
      results: [],
      isSearching: false,
      hasSearched: false
    }
    cancel()
  }
  
  return {
    search,
    getSearchState,
    reset,
    flush,
    cancel
  }
}

/**
 * Vue组合式API防抖钩子
 * @param {Function} func - 需要防抖的函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Function} - 防抖处理后的函数
 */
export function useDebounce(func, delay) {
  const debouncedFunc = debounce(func, delay)
  
  // 在组件卸载时清理定时器
  onUnmounted(() => {
    debouncedFunc.cancel && debouncedFunc.cancel()
  })
  
  return debouncedFunc
}

// 导出所有防抖函数
export default {
  debounce,
  debounceAsync,
  debounceWithCancel,
  debounceWithState,
  debounceValidator,
  debounceSearch,
  useDebounce
}