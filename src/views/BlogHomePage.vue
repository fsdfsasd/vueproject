<template>
  <div class="heixiaobox-homepage">
    <div class="main-content-wrapper">
      <!-- 顶部导航栏 -->
      <header class="main-header">
        <div class="header-content">
          <div class="logo-section">
            <img src="/favicon.ico" alt="小黑盒" class="logo-img">
            <span class="logo-text">小黑盒</span>
          </div>
          
          <div class="search-section">
            <div class="search-input-wrapper">
              <input type="text" placeholder="冷美人头发如石" class="search-input">
              <button class="search-btn">
                <svg class="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6.5 11.5C9.09 11.5 11 9.59 11 7C11 4.41 9.09 2.5 6.5 2.5C3.91 2.5 2 4.41 2 7C2 9.59 3.91 11.5 6.5 11.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M13.5 13.5L12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
          
          <div class="user-section">
            <button class="login-btn">登录</button>
          </div>
        </div>
      </header>
      
      <!-- 主体内容区域 -->
      <div class="main-content">
        <!-- 左侧导航 -->
        <aside class="left-sidebar">
          <nav class="sidebar-nav">
            <div class="nav-group">
              <NavItem 
                v-for="item in navItems" 
                :key="item.text"
                :icon="item.icon"
                :text="item.text"
                :is-active="item.isActive"
                @click="handleNavClick(item.text)"
              />
            </div>
            
            <div class="nav-group">
              <NavItem 
                icon="+"
                text="发布内容"
                :is-special="true"
                @click="handleCreatePost"
              />
            </div>
          </nav>
        </aside>
        
        <!-- 中间内容 -->
        <main class="center-content">
          <!-- 游戏分类横向滚动 -->
          <div class="game-categories-scroll">
            <CategoryItem 
              v-for="category in gameCategories" 
              :key="category.id"
              :icon="category.icon"
              :name="category.name"
              :background-color="category.color"
              @click="handleCategoryClick(category)"
            />
            <CategoryItem 
              icon="›"
              :is-more="true"
              @click="handleMoreCategories"
            />
          </div>
          
          <!-- 内容区域 -->
          <div class="content-area">
            <PostCard 
              v-for="post in posts" 
              :key="post.id"
              :post="post"
            />
          </div>
        </main>
        
        <!-- 右侧热门社区 -->
        <aside class="right-sidebar">
          <div class="hot-communities">
            <h3 class="section-title">热门社区</h3>
            <div class="community-list">
              <CommunityItem 
                v-for="community in communities" 
                :key="community.name"
                :icon="community.icon"
                :name="community.name"
                :background-color="community.color"
                @community-click="handleCommunityClick(community)"
                @view-click="handleViewCommunity(community)"
              />
            </div>
            <a href="#" class="view-all">查看全部 ›</a>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script>
import PostCard from '../components/PostCard.vue'
import NavItem from '../components/NavItem.vue'
import CategoryItem from '../components/CategoryItem.vue'
import CommunityItem from '../components/CommunityItem.vue'

export default {
  name: 'BlogHomePage',
  components: {
    PostCard,
    NavItem,
    CategoryItem,
    CommunityItem
  },
  data() {
    return {
      gameCategories: [
        { id: 1, name: '所有游戏', icon: '🎮', color: '#3b82f6' },
        { id: 2, name: '三角洲行动', icon: '🔫', color: '#10b981' },
        { id: 3, name: 'CS2', icon: '🎯', color: '#ef4444' },
        { id: 4, name: '赛博朋克2077', icon: '🤖', color: '#8b5cf6' },
        { id: 5, name: '明日方舟', icon: '🐏', color: '#f59e0b' },
        { id: 6, name: '英雄联盟', icon: '⚔️', color: '#6366f1' },
      ],
      navItems: [
        { icon: '🏠', text: '社区内容', isActive: true },
        { icon: '🎨', text: '创作者中心', isActive: false },
        { icon: '💻', text: '开发者中心', isActive: false }
      ],
      posts: [
        {
          id: 1,
          user: {
            avatar: '🐱',
            username: '流浪小宗宗',
            badge: '游戏达人',
            avatarBg: '#f9a8d4'
          },
          content: {
            text: '这个最好看，',
            image: {
              height: 400,
              bgColor: '#f3f4f6',
              icon: '📸',
              iconColor: '#9ca3af'
            }
          },
          stats: {
            likes: 128,
            comments: 36
          }
        },
        {
          id: 2,
          user: {
            avatar: '🐶',
            username: '游戏解说小王',
            badge: '人气主播',
            avatarBg: '#93c5fd'
          },
          content: {
            text: '今天给大家带来三角洲行动的最新攻略，教你如何快速提升战斗力！',
            image: {
              height: 350,
              bgColor: '#dbeafe',
              icon: '🎮',
              iconColor: '#60a5fa'
            }
          },
          stats: {
            likes: 256,
            comments: 78
          }
        },
        {
          id: 3,
          user: {
            avatar: '🐰',
            username: '数码爱好者',
            badge: '硬件达人',
            avatarBg: '#a7f3d0'
          },
          content: {
            text: '最新显卡性能测试结果出炉，RTX 4080 Ti表现惊人，游戏帧率提升30%！',
            image: {
              height: 300,
              bgColor: '#d1fae5',
              icon: '💻',
              iconColor: '#10b981'
            }
          },
          stats: {
            likes: 189,
            comments: 52
          }
        },
        {
          id: 4,
          user: {
            avatar: '🐵',
            username: '游戏测评师',
            badge: '专业评测',
            avatarBg: '#fcd34d'
          },
          content: {
            text: '《赛博朋克2077》最新DLC值得购买吗？详细评测带你了解全部内容！',
            image: {
              height: 380,
              bgColor: '#fef3c7',
              icon: '🤖',
              iconColor: '#f59e0b'
            }
          },
          stats: {
            likes: 324,
            comments: 95
          }
        },
        {
          id: 5,
          user: {
            avatar: '🦊',
            username: '二次元玩家',
            badge: '明日方舟',
            avatarBg: '#c4b5fd'
          },
          content: {
            text: '明日方舟新干员强度分析，这个六星值得抽吗？',
            image: {
              height: 320,
              bgColor: '#ede9fe',
              icon: '🐏',
              iconColor: '#8b5cf6'
            }
          },
          stats: {
            likes: 215,
            comments: 67
          }
        }
      ],
      communities: [
        { name: 'Steam', icon: '🔥', color: '#1b2838' },
        { name: '三角洲行动', icon: '🔵', color: '#4a9eff' },
        { name: 'PC游戏', icon: '🎮', color: '#8b5cf6' },
        { name: 'CS2', icon: '🔫', color: '#ff6b6b' },
        { name: '英雄联盟', icon: '⚔️', color: '#597da3' }
      ]
    }
  },
  methods: {
    handleNavClick(text) {
      // 处理导航点击事件
      console.log('导航点击:', text)
    },
    handleCreatePost() {
      // 处理发布内容点击事件
      console.log('发布内容')
    },
    handleCategoryClick(category) {
      // 处理分类点击事件
      console.log('分类点击:', category.name)
    },
    handleMoreCategories() {
      // 处理更多分类点击事件
      console.log('更多分类')
    },
    handleCommunityClick(community) {
      // 处理社区点击事件
      console.log('社区点击:', community.name)
    },
    handleViewCommunity(community) {
      // 处理查看社区按钮点击事件
      console.log('查看社区:', community.name)
    }
  }
}
</script>

<style scoped>
.heixiaobox-homepage {
  width: 100%;
  min-height: 100vh;
  background-color: #ffffff;
}

.main-content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  background-color: #ffffff;
}

/* 顶部导航栏 */
.main-header {
  background-color: #ffffff;
  border-bottom: 1px solid #e1e5e9;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-img {
  width: 32px;
  height: 32px;
  border-radius: 4px;
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
  color: #111827;
}

/* 搜索框 */
.search-section {
  flex: 1;
  max-width: 500px;
  margin: 0 40px;
}

.search-input-wrapper {
  position: relative;
  width: 100%;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.search-input {
  width: 100%;
  padding: 8px 40px 8px 16px;
  border: none;
  background-color: #ffffff;
  color: #333333;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.search-input::placeholder {
  color: #9ca3af;
  opacity: 1;
}

.search-input:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(74, 158, 255, 0.1);
}

.search-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-icon {
  color: #6b7280;
}

.search-btn:hover {
  color: #4a9eff;
}

/* 用户区域 */
.user-section .login-btn {
  padding: 8px 16px;
  background-color: #4a9eff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.user-section .login-btn:hover {
  background-color: #3584e4;
}

/* 主体内容 */
.main-content {
  width: 100%;
  padding: 20px;
  display: flex;
  gap: 20px;
  background-color: #ffffff;
}

/* 左侧导航 */
.left-sidebar {
  width: 200px;
  flex-shrink: 0;
}

.sidebar-nav {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: none;
  border: 1px solid #e5e7eb;
}

.nav-group {
  margin-bottom: 20px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  background-color: #4a9eff;
}

.nav-item:hover {
  background-color: #3584e4;
}

.nav-item.active {
  background-color: #ffffff;
  color: #4a9eff;
}

.nav-item.special {
  background-color: #2563eb;
  color: white;
  margin-top: 12px;
}

.nav-item.special:hover {
  background-color: #1d4ed8;
}

.nav-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
  color: #ffffff;
}

/* 中间内容 */
.center-content {
  flex: 1;
  min-width: 0;
}

/* 游戏分类横向滚动 */
.game-categories-scroll {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: none;
  border: 1px solid #e5e7eb;
  overflow-x: auto;
  white-space: nowrap;
  display: flex;
  gap: 20px;
  scrollbar-width: none;
}

.game-categories-scroll::-webkit-scrollbar {
  display: none;
}

.category-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.2s;
  padding: 0 4px;
}

.category-item:hover {
  transform: translateY(-2px);
}

.category-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
  background-color: #4a9eff;
}

.category-name {
  font-size: 12px;
  color: #374151;
  font-weight: 500;
}

.category-item.more .category-icon {
  background-color: #f3f4f6;
  color: #6b7280;
}

/* 内容区域 */
.content-area {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: none;
  border: 1px solid #e5e7eb;
}

.post-card {
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 20px;
}

.post-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: white;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.username {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.user-badge {
  font-size: 12px;
  color: #4a9eff;
  background-color: #eff6ff;
  padding: 2px 6px;
  border-radius: 4px;
}

.more-btn {
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
}

.more-btn:hover {
  color: #6b7280;
}

/* 帖子内容 */
.post-content {
  margin-bottom: 16px;
}

.post-text {
  font-size: 14px;
  line-height: 1.5;
  color: #374151;
  margin-bottom: 12px;
}

.post-image {
  border-radius: 8px;
  overflow: hidden;
}

.content-image {
  width: 100%;
  height: auto;
  display: block;
}

/* 帖子操作栏 */
.post-footer {
  margin-top: 12px;
}

.post-actions-bar {
  display: flex;
  gap: 24px;
  padding-top: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #6b7280;
  font-size: 14px;
  cursor: pointer;
  padding: 6px 0;
  transition: color 0.2s;
}

.action-btn:hover {
  color: #4a9eff;
}

.action-icon {
  font-size: 16px;
}

/* 右侧热门社区 */
.right-sidebar {
  width: 280px;
  flex-shrink: 0;
}

.hot-communities {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: none;
  border: 1px solid #e5e7eb;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

.community-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.community-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
}

.community-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.community-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
  background-color: #4a9eff;
}

.community-name {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
}

.view-btn {
  padding: 4px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background-color: white;
  color: #6b7280;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.view-btn:hover {
  border-color: #4a9eff;
  color: #4a9eff;
}

.view-all {
  display: block;
  text-align: center;
  color: #4a9eff;
  font-size: 14px;
  text-decoration: none;
  padding: 8px;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.view-all:hover {
  background-color: #eff6ff;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .right-sidebar {
    display: none;
  }
  
  .left-sidebar {
    width: 180px;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .search-section {
    margin: 0;
    order: 3;
    width: 100%;
  }
  
  .main-content {
    flex-direction: column;
  }
  
  .left-sidebar {
    width: 100%;
  }
  
  .sidebar-nav {
    display: flex;
    justify-content: space-around;
    padding: 12px;
  }
  
  .nav-group {
    margin-bottom: 0;
  }
  
  .nav-item {
    padding: 8px 12px;
  }
}
</style>