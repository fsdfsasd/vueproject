// 真实API服务层 - 处理与若依后端的数据交互
import axios from 'axios'

// 创建axios实例
const api = axios.create({
  baseURL: '/api', // 使用Vite代理
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器 - 添加token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  response => {
    const res = response.data
    // 若依后端返回格式为 { code: 200, msg: "success", data: {...} }
    if (res.code === 200) {
      return { success: true, data: res.data }
    } else {
      return { success: false, error: res.msg }
    }
  },
  error => {
    console.error('API Error:', error)
    return { success: false, error: error.message || '网络请求失败' }
  }
)

// 真实API服务对象
const realApiService = {
  // 用户认证相关
  auth: {
    // 用户登录
    login: async (username, password) => {
      try {
        const response = await api.post('/login', {
          username,
          password
        })
        return response
      } catch (error) {
        return { success: false, error: error.message || '登录失败' }
      }
    },
    
    // 用户注册
    register: async (userData) => {
      try {
        const response = await api.post('/register', userData)
        return response
      } catch (error) {
        return { success: false, error: error.message || '注册失败' }
      }
    },
    
    // 获取用户信息
    getUserInfo: async () => {
      try {
        const response = await api.get('/getInfo')
        return response
      } catch (error) {
        return { success: false, error: error.message || '获取用户信息失败' }
      }
    },
    
    // 退出登录
    logout: async () => {
      try {
        const response = await api.post('/logout')
        return response
      } catch (error) {
        return { success: false, error: error.message || '退出登录失败' }
      }
    }
  },
  
  // 用户管理相关
  users: {
    // 获取用户列表
    getList: async (params) => {
      try {
        const response = await api.get('/system/user/list', { params })
        return response
      } catch (error) {
        return { success: false, error: error.message || '获取用户列表失败' }
      }
    },
    
    // 获取用户详情
    getById: async (id) => {
      try {
        const response = await api.get(`/system/user/${id}`)
        return response
      } catch (error) {
        return { success: false, error: error.message || '获取用户详情失败' }
      }
    },
    
    // 创建用户
    create: async (userData) => {
      try {
        const response = await api.post('/system/user', userData)
        return response
      } catch (error) {
        return { success: false, error: error.message || '创建用户失败' }
      }
    },
    
    // 更新用户
    update: async (id, userData) => {
      try {
        const response = await api.put(`/system/user/${id}`, userData)
        return response
      } catch (error) {
        return { success: false, error: error.message || '更新用户失败' }
      }
    },
    
    // 删除用户
    delete: async (id) => {
      try {
        const response = await api.delete(`/system/user/${id}`)
        return response
      } catch (error) {
        return { success: false, error: error.message || '删除用户失败' }
      }
    }
  },
  
  // 游戏数据相关 - 需要根据若依框架扩展
  games: {
    // 获取游戏列表
    getList: async (params) => {
      try {
        // 注意：若依默认不包含游戏管理，需要自定义接口
        // 这里假设已经添加了游戏管理模块
        const response = await api.get('/game/list', { params })
        return response
      } catch (error) {
        return { success: false, error: error.message || '获取游戏列表失败' }
      }
    },
    
    // 获取游戏详情
    getById: async (id) => {
      try {
        const response = await api.get(`/game/${id}`)
        return response
      } catch (error) {
        return { success: false, error: error.message || '获取游戏详情失败' }
      }
    },
    
    // 创建游戏
    create: async (gameData) => {
      try {
        const response = await api.post('/game', gameData)
        return response
      } catch (error) {
        return { success: false, error: error.message || '创建游戏失败' }
      }
    },
    
    // 更新游戏
    update: async (id, gameData) => {
      try {
        const response = await api.put(`/game/${id}`, gameData)
        return response
      } catch (error) {
        return { success: false, error: error.message || '更新游戏失败' }
      }
    },
    
    // 删除游戏
    delete: async (id) => {
      try {
        const response = await api.delete(`/game/${id}`)
        return response
      } catch (error) {
        return { success: false, error: error.message || '删除游戏失败' }
      }
    }
  },
  
  // 文件上传
  upload: {
    // 上传文件
    uploadFile: async (file) => {
      try {
        const formData = new FormData()
        formData.append('file', file)
        
        const response = await api.post('/common/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        return response
      } catch (error) {
        return { success: false, error: error.message || '文件上传失败' }
      }
    }
  }
}

export default realApiService