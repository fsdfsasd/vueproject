// API服务层 - 处理与后端的数据交互

// 模拟API延迟
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟API响应
const mockApiResponse = (data, success = true, error = null) => {
  return delay().then(() => {
    if (success) {
      return { success: true, data }
    } else {
      return { success: false, error }
    }
  })
}

// 模拟用户数据
const mockUsers = [
  {
    id: 'user-1',
    username: '魂系老玩家',
    email: 'souls@example.com',
    password: 'password123', // 实际应用中应该使用加密密码
    avatar: '🦴',
    level: 15,
    exp: 2450,
    badges: ['资深玩家', '攻略达人'],
    favoriteGames: ['elden-ring', 'dark-souls-3', 'bloodborne'],
    createdAt: new Date('2023-05-15T10:30:00'),
    lastLoginAt: new Date('2024-01-20T09:15:00')
  },
  {
    id: 'user-2',
    username: '游戏小白',
    email: 'newbie@example.com',
    password: 'password123',
    avatar: '🐰',
    level: 3,
    exp: 150,
    badges: [],
    favoriteGames: ['elden-ring'],
    createdAt: new Date('2024-01-10T14:20:00'),
    lastLoginAt: new Date('2024-01-19T18:30:00')
  },
  {
    id: 'user-3',
    username: '硬核玩家',
    email: 'hardcore@example.com',
    password: 'password123',
    avatar: '⚔️',
    level: 20,
    exp: 3800,
    badges: ['资深玩家', '硬核达人'],
    favoriteGames: ['sekiro', 'dark-souls-3', 'bloodborne', 'elden-ring'],
    createdAt: new Date('2023-03-22T11:45:00'),
    lastLoginAt: new Date('2024-01-20T07:45:00')
  }
]

// 模拟游戏数据
const mockGames = [
  {
    id: 'elden-ring',
    title: '艾尔登法环',
    developer: 'FromSoftware',
    publisher: 'Bandai Namco Entertainment',
    releaseDate: '2022-02-25',
    genre: ['动作角色扮演', '开放世界'],
    platform: ['PC', 'PS5', 'PS4', 'Xbox Series X/S', 'Xbox One'],
    description: '《艾尔登法环》是由FromSoftware开发、宫崎英高监督的一款动作角色扮演游戏。游戏设定在广阔的开放世界"交界地"中，玩家将扮演"褪色者"，探索充满危险与奇迹的世界，收集力量，成为艾尔登之王。',
    image: 'https://picsum.photos/seed/elden-ring/600/400.jpg',
    rating: 4.8,
    ratingCount: 1250,
    tags: ['魂系列', '高难度', '开放世界', '奇幻'],
    featured: true,
    screenshots: [
      'https://picsum.photos/seed/elden-ring-1/1920/1080.jpg',
      'https://picsum.photos/seed/elden-ring-2/1920/1080.jpg',
      'https://picsum.photos/seed/elden-ring-3/1920/1080.jpg'
    ]
  },
  {
    id: 'cyberpunk-2077',
    title: '赛博朋克2077',
    developer: 'CD Projekt Red',
    publisher: 'CD Projekt Red',
    releaseDate: '2020-12-10',
    genre: ['动作角色扮演', '开放世界'],
    platform: ['PC', 'PS5', 'PS4', 'Xbox Series X/S', 'Xbox One'],
    description: '《赛博朋克2077》是一款开放世界动作冒险RPG，故事发生在夜之城，一个痴迷于权力、魅力和身体改造的大都会。你扮演V，一个雇佣兵亡命之徒，追寻一种独一无二的植入体——这是获得永生的关键。',
    image: 'https://picsum.photos/seed/cyberpunk-2077/600/400.jpg',
    rating: 4.2,
    ratingCount: 2100,
    tags: ['科幻', '开放世界', 'RPG', '赛博朋克'],
    featured: true,
    screenshots: [
      'https://picsum.photos/seed/cyberpunk-2077-1/1920/1080.jpg',
      'https://picsum.photos/seed/cyberpunk-2077-2/1920/1080.jpg',
      'https://picsum.photos/seed/cyberpunk-2077-3/1920/1080.jpg'
    ]
  },
  {
    id: 'genshin-impact',
    title: '原神',
    developer: 'miHoYo',
    publisher: 'miHoYo',
    releaseDate: '2020-09-28',
    genre: ['动作角色扮演', '开放世界'],
    platform: ['PC', 'PS5', 'PS4', 'iOS', 'Android'],
    description: '《原神》是一款开放世界冒险游戏。在七种元素交汇的幻想世界「提瓦特」，每个人都可以成为神。你从世界之外漂流而来，降临大地。在这广阔的世界中，你将自由旅行、结识同伴、寻找掌控尘世元素的七神，直到与分离的血亲重聚。',
    image: 'https://picsum.photos/seed/genshin-impact/600/400.jpg',
    rating: 4.5,
    ratingCount: 3200,
    tags: ['动漫风格', '开放世界', '动作', '免费游戏'],
    featured: true,
    screenshots: [
      'https://picsum.photos/seed/genshin-impact-1/1920/1080.jpg',
      'https://picsum.photos/seed/genshin-impact-2/1920/1080.jpg',
      'https://picsum.photos/seed/genshin-impact-3/1920/1080.jpg'
    ]
  },
  {
    id: 'stardew-valley',
    title: '星露谷物语',
    developer: 'ConcernedApe',
    publisher: 'ConcernedApe',
    releaseDate: '2016-02-26',
    genre: ['模拟经营', '角色扮演'],
    platform: ['PC', 'PS4', 'Xbox One', 'Nintendo Switch', 'iOS', 'Android'],
    description: '你继承了爷爷在星露谷留下的一座老旧农场。带着爷爷留下的旧工具和几枚硬币，你开始了新生活。你能适应这里的小镇生活吗？你会成为星露谷的居民吗？',
    image: 'https://picsum.photos/seed/stardew-valley/600/400.jpg',
    rating: 4.7,
    ratingCount: 1800,
    tags: ['模拟经营', '休闲', '像素艺术', '农场'],
    featured: false,
    screenshots: [
      'https://picsum.photos/seed/stardew-valley-1/1920/1080.jpg',
      'https://picsum.photos/seed/stardew-valley-2/1920/1080.jpg',
      'https://picsum.photos/seed/stardew-valley-3/1920/1080.jpg'
    ]
  },
  {
    id: 'sekiro',
    title: '只狼：影逝二度',
    developer: 'FromSoftware',
    publisher: 'Activision',
    releaseDate: '2019-03-22',
    genre: ['动作冒险'],
    platform: ['PC', 'PS4', 'Xbox One'],
    description: '在《只狼：影逝二度》中，你是"独臂之狼"，一个名誉不再、伤痕累累的武士。从死亡的边缘拯救你的主人，并向复仇的日本武士发起挑战。探索混乱的15世纪末日本，将生死悬于一线，为了复仇而战斗。',
    image: 'https://picsum.photos/seed/sekiro/600/400.jpg',
    rating: 4.6,
    ratingCount: 980,
    tags: ['魂系列', '高难度', '忍者', '日本战国'],
    featured: false,
    screenshots: [
      'https://picsum.photos/seed/sekiro-1/1920/1080.jpg',
      'https://picsum.photos/seed/sekiro-2/1920/1080.jpg',
      'https://picsum.photos/seed/sekiro-3/1920/1080.jpg'
    ]
  }
]

// API服务对象
const apiService = {
  // 用户认证相关
  auth: {
    // 用户登录
    login: async (email, password) => {
      try {
        await delay(800) // 模拟网络延迟
        
        const user = mockUsers.find(u => u.email === email && u.password === password)
        
        if (user) {
          // 更新最后登录时间
          user.lastLoginAt = new Date()
          
          // 返回用户信息（不包含密码）
          const { password, ...userWithoutPassword } = user
          
          return {
            success: true,
            data: {
              user: userWithoutPassword,
              token: 'mock-jwt-token-' + Date.now() // 模拟JWT令牌
            }
          }
        } else {
          return {
            success: false,
            error: '邮箱或密码错误'
          }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '登录失败'
        }
      }
    },
    
    // 用户注册
    register: async (userData) => {
      try {
        await delay(1000) // 模拟网络延迟
        
        // 检查邮箱是否已存在
        const existingUser = mockUsers.find(u => u.email === userData.email)
        if (existingUser) {
          return {
            success: false,
            error: '该邮箱已被注册'
          }
        }
        
        // 创建新用户
        const newUser = {
          id: 'user-' + Date.now(),
          username: userData.username,
          email: userData.email,
          password: userData.password, // 实际应用中应该使用加密密码
          avatar: userData.avatar || '👤',
          level: 1,
          exp: 0,
          badges: [],
          favoriteGames: [],
          createdAt: new Date(),
          lastLoginAt: new Date()
        }
        
        mockUsers.push(newUser)
        
        // 返回用户信息（不包含密码）
        const { password, ...userWithoutPassword } = newUser
        
        return {
          success: true,
          data: {
            user: userWithoutPassword,
            token: 'mock-jwt-token-' + Date.now() // 模拟JWT令牌
          }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '注册失败'
        }
      }
    },
    
    // 用户登出
    logout: async () => {
      try {
        await delay(300) // 模拟网络延迟
        
        return {
          success: true,
          data: { message: '登出成功' }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '登出失败'
        }
      }
    },
    
    // 获取当前用户信息
    getCurrentUser: async (userId) => {
      try {
        await delay(500) // 模拟网络延迟
        
        const user = mockUsers.find(u => u.id === userId)
        
        if (user) {
          // 返回用户信息（不包含密码）
          const { password, ...userWithoutPassword } = user
          
          return {
            success: true,
            data: userWithoutPassword
          }
        } else {
          return {
            success: false,
            error: '用户不存在'
          }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '获取用户信息失败'
        }
      }
    },
    
    // 更新用户信息
    updateProfile: async (userId, userData) => {
      try {
        await delay(700) // 模拟网络延迟
        
        const userIndex = mockUsers.findIndex(u => u.id === userId)
        
        if (userIndex !== -1) {
          // 更新用户信息
          const updatedUser = { ...mockUsers[userIndex], ...userData }
          mockUsers[userIndex] = updatedUser
          
          // 返回用户信息（不包含密码）
          const { password, ...userWithoutPassword } = updatedUser
          
          return {
            success: true,
            data: userWithoutPassword
          }
        } else {
          return {
            success: false,
            error: '用户不存在'
          }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '更新用户信息失败'
        }
      }
    }
  },
  
  // 游戏相关
  games: {
    // 获取游戏列表
    getGames: async () => {
      try {
        await delay(600) // 模拟网络延迟
        
        return {
          success: true,
          data: mockGames
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '获取游戏列表失败'
        }
      }
    },
    
    // 获取游戏详情
    getGameById: async (gameId) => {
      try {
        await delay(400) // 模拟网络延迟
        
        const game = mockGames.find(g => g.id === gameId)
        
        if (game) {
          return {
            success: true,
            data: game
          }
        } else {
          return {
            success: false,
            error: '游戏不存在'
          }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '获取游戏详情失败'
        }
      }
    },
    
    // 获取精选游戏
    getFeaturedGames: async () => {
      try {
        await delay(500) // 模拟网络延迟
        
        const featuredGames = mockGames.filter(g => g.featured)
        
        return {
          success: true,
          data: featuredGames
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '获取精选游戏失败'
        }
      }
    },
    
    // 搜索游戏
    searchGames: async (query) => {
      try {
        await delay(600) // 模拟网络延迟
        
        const searchResults = mockGames.filter(game => 
          game.title.toLowerCase().includes(query.toLowerCase()) ||
          game.developer.toLowerCase().includes(query.toLowerCase()) ||
          game.genre.some(g => g.toLowerCase().includes(query.toLowerCase())) ||
          game.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
        )
        
        return {
          success: true,
          data: searchResults
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '搜索游戏失败'
        }
      }
    },
    
    // 评分游戏
    rateGame: async (gameId, userId, rating) => {
      try {
        await delay(500) // 模拟网络延迟
        
        const game = mockGames.find(g => g.id === gameId)
        
        if (game) {
          // 在实际应用中，这里应该检查用户是否已经评分过
          // 并更新评分数据
          
          return {
            success: true,
            data: { message: '评分成功' }
          }
        } else {
          return {
            success: false,
            error: '游戏不存在'
          }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '评分失败'
        }
      }
    }
  },
  
  // 论坛相关
  forum: {
    // 获取帖子列表
    getPosts: async () => {
      try {
        await delay(600) // 模拟网络延迟
        
        // 这里应该返回实际的帖子数据
        // 在实际应用中，这将从后端API获取
        
        return {
          success: true,
          data: [] // 空数组，因为帖子数据已经在forumStore中模拟
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '获取帖子列表失败'
        }
      }
    },
    
    // 获取帖子详情
    getPostById: async (postId) => {
      try {
        await delay(400) // 模拟网络延迟
        
        // 这里应该返回实际的帖子数据
        // 在实际应用中，这将从后端API获取
        
        return {
          success: true,
          data: null // null，因为帖子数据已经在forumStore中模拟
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '获取帖子详情失败'
        }
      }
    },
    
    // 创建帖子
    createPost: async (postData) => {
      try {
        await delay(800) // 模拟网络延迟
        
        // 这里应该创建实际的帖子
        // 在实际应用中，这将发送到后端API
        
        return {
          success: true,
          data: { message: '创建帖子成功' }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '创建帖子失败'
        }
      }
    },
    
    // 点赞/取消点赞帖子
    togglePostLike: async (postId, userId) => {
      try {
        await delay(300) // 模拟网络延迟
        
        // 这里应该处理实际的点赞操作
        // 在实际应用中，这将发送到后端API
        
        return {
          success: true,
          data: { message: '点赞操作成功' }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '点赞操作失败'
        }
      }
    },
    
    // 添加评论
    addComment: async (postId, commentData) => {
      try {
        await delay(500) // 模拟网络延迟
        
        // 这里应该添加实际的评论
        // 在实际应用中，这将发送到后端API
        
        return {
          success: true,
          data: { message: '添加评论成功' }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '添加评论失败'
        }
      }
    },
    
    // 点赞/取消点赞评论
    toggleCommentLike: async (postId, commentId, userId) => {
      try {
        await delay(300) // 模拟网络延迟
        
        // 这里应该处理实际的评论点赞操作
        // 在实际应用中，这将发送到后端API
        
        return {
          success: true,
          data: { message: '点赞评论成功' }
        }
      } catch (error) {
        return {
          success: false,
          error: error.message || '点赞评论失败'
        }
      }
    }
  }
}

export default apiService