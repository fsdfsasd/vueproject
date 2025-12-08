/**
 * 简单的本地数据库服务
 * 使用localStorage模拟数据库操作
 */

// 数据库键名
const DB_KEYS = {
  USERS: 'game_forum_users',
  POSTS: 'game_forum_posts',
  COMMENTS: 'game_forum_comments',
  GAMES: 'game_forum_games'
}

/**
 * 初始化数据库
 */
export function initDatabase() {
  // 检查是否已初始化
  if (localStorage.getItem('db_initialized_v2')) {
    return
  }
  
  // 初始化用户数据
  const initialUsers = [
    {
      id: 'user-admin-1',
      username: 'SuperAdmin',
      email: 'super@admin.com',
      password: 'password123',
      role: 'super_admin',
      avatar: '👑',
      level: 99,
      experience: 99999,
      badges: ['超级管理员'],
      favorites: [],
      registrationDate: new Date().toISOString(),
      posts: [],
      reviews: []
    },
    {
      id: 'user-admin-2',
      username: 'Admin',
      email: 'admin@admin.com',
      password: 'password123',
      role: 'admin',
      avatar: '🛡️',
      level: 50,
      experience: 50000,
      badges: ['管理员'],
      favorites: [],
      registrationDate: new Date().toISOString(),
      posts: [],
      reviews: []
    },
    {
      id: 'user-operator-1',
      username: 'Operator',
      email: 'operator@admin.com',
      password: 'password123',
      role: 'operator',
      avatar: '📋',
      level: 30,
      experience: 30000,
      badges: ['普通访客'],
      favorites: [],
      registrationDate: new Date().toISOString(),
      posts: [],
      reviews: []
    },
    {
      id: 'user-1',
      username: '魂系老玩家',
      email: 'souls@example.com',
      password: 'password123',
      role: 'user',
      avatar: '🦴',
      level: 15,
      experience: 2450,
      badges: ['资深玩家', '攻略达人'],
      favorites: ['elden-ring', 'dark-souls-3', 'bloodborne'],
      registrationDate: new Date('2023-05-15T10:30:00').toISOString(),
      posts: [],
      reviews: []
    },
    {
      id: 'user-2',
      username: '游戏小白',
      email: 'newbie@example.com',
      password: 'password123',
      role: 'user',
      avatar: '🐰',
      level: 3,
      experience: 150,
      badges: [],
      favorites: ['elden-ring'],
      registrationDate: new Date('2024-01-10T14:20:00').toISOString(),
      posts: [],
      reviews: []
    },
    {
      id: 'user-3',
      username: '硬核玩家',
      email: 'hardcore@example.com',
      password: 'password123',
      role: 'user',
      avatar: '⚔️',
      level: 20,
      experience: 3800,
      badges: ['资深玩家', '硬核达人'],
      favorites: ['sekiro', 'dark-souls-3', 'bloodborne', 'elden-ring'],
      registrationDate: new Date('2023-03-22T11:45:00').toISOString(),
      posts: [],
      reviews: []
    }
  ]
  
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(initialUsers))
  
  // 初始化帖子数据
  localStorage.setItem(DB_KEYS.POSTS, JSON.stringify([]))
  
  // 初始化评论数据
  localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify([]))
  
  // 初始化游戏数据
  localStorage.setItem(DB_KEYS.GAMES, JSON.stringify([]))
  
  // 标记数据库已初始化
  localStorage.setItem('db_initialized_v2', 'true')
  
  console.log('本地数据库初始化完成')
}

/**
 * 获取所有用户
 */
export function getAllUsers() {
  const users = localStorage.getItem(DB_KEYS.USERS)
  return users ? JSON.parse(users) : []
}

/**
 * 根据用户名或邮箱查找用户
 */
export function findUserByUsernameOrEmail(usernameOrEmail) {
  const users = getAllUsers()
  return users.find(user => 
    user.username === usernameOrEmail || 
    user.email === usernameOrEmail
  )
}

/**
 * 根据ID查找用户
 */
export function findUserById(userId) {
  const users = getAllUsers()
  return users.find(user => user.id === userId)
}

/**
 * 创建新用户
 */
export function createUser(userData) {
  const users = getAllUsers()
  
  // 检查用户名或邮箱是否已存在
  if (findUserByUsernameOrEmail(userData.username)) {
    return { success: false, message: '用户名已存在' }
  }
  
  if (findUserByUsernameOrEmail(userData.email)) {
    return { success: false, message: '邮箱已被注册' }
  }
  
  // 创建新用户
  const newUser = {
    id: 'user_' + Date.now(),
    username: userData.username,
    email: userData.email,
    phone: userData.phone,
    password: userData.password, // 实际应用中应该加密
    avatar: userData.avatar || '👤',
    registrationDate: new Date().toISOString(),
    level: 1,
    experience: 0,
    badges: [],
    favorites: [],
    posts: [],
    reviews: []
  }
  
  // 添加到用户列表
  users.push(newUser)
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users))
  
  return { 
    success: true, 
    message: '注册成功',
    data: { user: newUser }
  }
}

/**
 * 验证用户登录
 */
export function validateUserLogin(username, password) {
  const user = findUserByUsernameOrEmail(username)
  
  if (!user) {
    return { success: false, message: '用户名或密码错误' }
  }
  
  if (user.password !== password) {
    return { success: false, message: '用户名或密码错误' }
  }
  
  // 生成模拟token
  const token = 'token_' + Date.now() + '_' + user.id
  
  return { 
    success: true, 
    message: '登录成功',
    data: { 
      user: { ...user, password: undefined }, // 不返回密码
      token 
    }
  }
}

/**
 * 更新用户信息
 */
export function updateUser(userId, updateData) {
  const users = getAllUsers()
  const userIndex = users.findIndex(user => user.id === userId)
  
  if (userIndex === -1) {
    return { success: false, message: '用户不存在' }
  }
  
  // 更新用户信息
  users[userIndex] = { ...users[userIndex], ...updateData }
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users))
  
  return { 
    success: true, 
    message: '更新成功',
    data: { user: { ...users[userIndex], password: undefined } }
  }
}

/**
 * 获取所有游戏
 */
export function getAllGames() {
  const games = localStorage.getItem(DB_KEYS.GAMES)
  return games ? JSON.parse(games) : []
}

/**
 * 创建游戏
 */
export function createGame(gameData) {
  const games = getAllGames()
  
  const newGame = {
    id: 'game_' + Date.now(),
    ...gameData,
    createdAt: new Date().toISOString()
  }
  
  games.push(newGame)
  localStorage.setItem(DB_KEYS.GAMES, JSON.stringify(games))
  
  return { 
    success: true, 
    message: '游戏创建成功',
    data: { game: newGame }
  }
}

/**
 * 获取所有帖子
 */
export function getAllPosts() {
  const posts = localStorage.getItem(DB_KEYS.POSTS)
  return posts ? JSON.parse(posts) : []
}

/**
 * 创建帖子
 */
export function createPost(postData) {
  const posts = getAllPosts()
  
  const newPost = {
    id: 'post_' + Date.now(),
    ...postData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  
  posts.push(newPost)
  localStorage.setItem(DB_KEYS.POSTS, JSON.stringify(posts))
  
  return { 
    success: true, 
    message: '帖子创建成功',
    data: { post: newPost }
  }
}

/**
 * 获取所有评论
 */
export function getAllComments() {
  const comments = localStorage.getItem(DB_KEYS.COMMENTS)
  return comments ? JSON.parse(comments) : []
}

/**
 * 创建评论
 */
export function createComment(commentData) {
  const comments = getAllComments()
  
  const newComment = {
    id: 'comment_' + Date.now(),
    ...commentData,
    createdAt: new Date().toISOString()
  }
  
  comments.push(newComment)
  localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(comments))
  
  return { 
    success: true, 
    message: '评论创建成功',
    data: { comment: newComment }
  }
}

// 初始化数据库
initDatabase()