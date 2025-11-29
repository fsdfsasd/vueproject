<template>
  <div class="ciyuanhuilang-homepage">
    <div class="main-content-wrapper">
      <!-- 顶部导航栏 -->
      <header class="main-header">
        <div class="header-content">
          <button class="mobile-menu-btn" @click="toggleMobileMenu" aria-label="菜单">
            <svg class="menu-icon" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 12H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M3 6H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M3 18H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          
          <div class="logo-section">
            <img src="/favicon.ico" alt="次元回廊" class="logo-img">
            <span class="logo-text">次元回廊</span>
          </div>
          
          <div class="search-section">
            <div class="search-input-wrapper">
              <input type="text" placeholder="冷美人头发如石" class="search-input" @focus="showSearchModal = true">
              <button class="search-btn" @click="showSearchModal = true">
                <svg class="search-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6.5 11.5C9.09 11.5 11 9.59 11 7C11 4.41 9.09 2.5 6.5 2.5C3.91 2.5 2 4.41 2 7C2 9.59 3.91 11.5 6.5 11.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M13.5 13.5L12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
          
          <div class="user-section">
            <button class="login-btn" @click="handleLogin">登录</button>
          </div>
        </div>
      </header>
      
      <!-- 移动端菜单 -->
      <div class="mobile-menu" v-if="mobileMenuOpen">
        <nav class="mobile-nav">
          <div class="nav-group">
            <NavItem 
              v-for="item in navItems" 
              :key="item.text"
              :icon="item.icon"
              :text="item.text"
              :is-active="item.isActive"
              @click="() => { handleNavClick(item.text); toggleMobileMenu(); }"
            />
          </div>
          
          <div class="nav-group">
            <NavItem 
              icon="+"
              text="发布内容"
              :is-special="true"
              @click="() => { handleCreatePost(); toggleMobileMenu(); }"
            />
          </div>
        </nav>
      </div>
      
      <!-- 搜索弹窗 -->
      <div class="search-modal" v-if="showSearchModal" @click.self="showSearchModal = false">
        <div class="search-modal-content">
          <div class="search-modal-header">
            <input type="text" placeholder="搜索游戏、帖子、用户..." class="search-modal-input" ref="searchInput">
            <button class="search-modal-close" @click="showSearchModal = false" aria-label="关闭">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="search-modal-body">
            <!-- 搜索结果将在这里显示 -->
          </div>
        </div>
      </div>
      
      <!-- 主体内容区域 -->
      <div class="main-content">
        <!-- 左侧导航 -->
        <aside class="left-sidebar" :class="{ 'collapsed': !showLeftSidebar && window.innerWidth <= 1024 }">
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
              :backgroundColor="category.backgroundColor"
              :isMore="false"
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
              v-for="post in displayedPosts" 
              :key="post.id"
              :post="post"
              class="fade-in"
            />
            
            <!-- 加载状态 -->
            <div class="loading-state" v-if="isLoading">
              <div class="loading-spinner"></div>
              <span class="loading-text">加载中...</span>
            </div>
            
            <!-- 加载更多按钮 -->
            <button 
              v-if="hasMorePosts && !isLoading" 
              class="load-more-btn"
              @click="loadMorePosts"
            >
              加载更多
            </button>
            
            <!-- 没有更多内容提示 -->
            <div class="no-more-content" v-if="!hasMorePosts && posts.length > 0">
              没有更多内容了
            </div>
          </div>
        </main>
        
        <!-- 右侧热门社区 -->
        <aside class="right-sidebar" :class="{ 'hidden': !showRightSidebar && window.innerWidth <= 1024 }">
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
    
    <!-- AI聊天对话框 - 固定在左下角 -->
    <AIChatDialog />
    
    <!-- 发布内容模态框 -->
    <CreatePostModal 
      :is-visible="showCreatePostModal" 
      @close="showCreatePostModal = false"
      @publish="handlePublishContent"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import PostCard from '../components/PostCard.vue'
import NavItem from '../components/NavItem.vue'
import CategoryItem from '../components/CategoryItem.vue'
import CommunityItem from '../components/CommunityItem.vue'
import AIChatDialog from '../components/AIChatDialog.vue'
import CreatePostModal from '../components/CreatePostModal.vue'

export default {
    name: 'BlogHomePage',
    components: {
      PostCard,
      NavItem,
      CategoryItem,
      CommunityItem,
      AIChatDialog,
      CreatePostModal
    },
    setup() {
      // 获取router实例
      const router = useRouter()
      
      // 响应式数据
      const mobileMenuOpen = ref(false)
      const showSearchModal = ref(false)
      const showLeftSidebar = ref(true)
      const showRightSidebar = ref(true)
      const isLoading = ref(false)
      const currentPage = ref(1)
      const postsPerPage = ref(5)
      const searchInput = ref(null)
      const showCreatePostModal = ref(false)
      
      // 导航数据
      const navItems = ref([
        { icon: '🏠', text: '社区内容', isActive: true },
        { icon: '🎨', text: '创作者中心', isActive: false },
        { icon: '💻', text: '开发者中心', isActive: false }
      ])
      
      // 游戏分类数据
    const gameCategories = ref([
      { id: 'recommended', name: '推荐游戏', icon: '🎮', backgroundColor: '#3b82f6' },
      { id: 3, name: 'CS2', icon: '🎯', backgroundColor: '#ef4444' },
      { id: 4, name: '赛博朋克2077', icon: '🤖', backgroundColor: '#8b5cf6' },
      { id: 5, name: '明日方舟', icon: '🐏', backgroundColor: '#f59e0b' },
      { id: 6, name: '英雄联盟', icon: '⚔️', backgroundColor: '#6366f1' },
    ])
      
      // 帖子数据（模拟数据）
      const posts = ref([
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
            comments: 36,
            liked: false,
            collected: false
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
            text: '今天给大家带来最新游戏攻略，教你如何快速提升战斗力！',
            image: {
              height: 350,
              bgColor: '#dbeafe',
              icon: '🎮',
              iconColor: '#60a5fa'
            }
          },
          stats: {
            likes: 256,
            comments: 78,
            liked: false,
            collected: false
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
            comments: 52,
            liked: false,
            collected: false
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
            comments: 95,
            liked: false,
            collected: false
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
            comments: 67,
            liked: false,
            collected: false
          }
        }
      ])
      
      // 社区数据
      const communities = ref([
        { name: 'Steam', icon: '🔥', color: '#1b2838' },
        { name: 'PC游戏', icon: '🎮', color: '#8b5cf6' },
        { name: 'CS2', icon: '🔫', color: '#ff6b6b' },
        { name: '英雄联盟', icon: '⚔️', color: '#597da3' }
      ])
      
      // 计算属性
      const displayedPosts = computed(() => {
        return posts.value.slice(0, currentPage.value * postsPerPage.value)
      })
      
      const hasMorePosts = computed(() => {
        return displayedPosts.value.length < posts.value.length
      })
      
      // 方法
      const toggleMobileMenu = () => {
        mobileMenuOpen.value = !mobileMenuOpen.value
      }
      
      const handleNavClick = (text) => {
        // 更新导航激活状态
        navItems.value.forEach(item => {
          item.isActive = item.text === text
        })
        console.log('导航点击:', text)
      }
      
      const handleCreatePost = () => {
        console.log('发布内容')
        showCreatePostModal.value = true
      }
      
      const handlePublishContent = (content) => {
        console.log('发布的内容:', content)
        
        // 根据内容类型创建新帖子
        const newPost = {
          id: posts.value.length + 1,
          user: {
            avatar: '👤',
            username: '当前用户',
            badge: '新手上路',
            avatarBg: '#d1d5db'
          },
          content: {
            text: getContentText(content),
            image: content.images && content.images.length > 0 ? {
              height: 400,
              bgColor: '#f3f4f6',
              icon: '📸',
              iconColor: '#9ca3af',
              imageUrl: content.images[0]
            } : null
          },
          tags: content.tags || [],
          timestamp: new Date().toISOString(),
          stats: {
            likes: 0,
            comments: 0,
            shares: 0
          }
        }
        
        // 将新帖子添加到帖子列表的开头
        posts.value.unshift(newPost)
      }
      
      const getContentText = (content) => {
        switch (content.type) {
          case 'review':
            return `游戏评测：${content.data.gameName} - 评分：${content.data.rating}/10\n${content.data.content}`
          case 'guide':
            return `攻略分享：${content.data.title}\n游戏：${content.data.gameName}\n\n${content.data.content}`
          case 'discussion':
            return `游戏讨论：${content.data.title}\n${content.data.gameName ? `相关游戏：${content.data.gameName}\n\n` : ''}${content.data.content}`
          default:
            return ''
        }
      }
      
      const handleCategoryClick = (category) => {
        if (category.id === 'recommended') {
          // 跳转到推荐游戏页面
          router.push('/recommended-games')
        } else {
          console.log('分类点击:', category.name)
          // 这里可以添加筛选帖子的逻辑
        }
      }
      
      const handleMoreCategories = () => {
        console.log('更多分类')
      }
      
      const handleCommunityClick = (community) => {
        console.log('社区点击:', community.name)
      }
      
      const handleViewCommunity = (community) => {
        console.log('查看社区:', community.name)
      }
      
      const handleLogin = () => {
        console.log('登录')
        // 这里可以添加登录逻辑
      }
      
      const loadMorePosts = () => {
        if (isLoading.value || !hasMorePosts.value) return
        
        isLoading.value = true
        
        // 模拟网络请求延迟
        setTimeout(() => {
          currentPage.value++
          isLoading.value = false
        }, 800)
      }
      
      const handleResize = () => {
        if (window.innerWidth > 1024) {
          showLeftSidebar.value = true
          showRightSidebar.value = true
        }
      }
      
      // 生命周期钩子
      onMounted(() => {
        window.addEventListener('resize', handleResize)
        
        // 自动聚焦搜索框
        nextTick(() => {
          if (showSearchModal.value && searchInput.value) {
            searchInput.value.focus()
          }
        })
      })
      
      onUnmounted(() => {
        window.removeEventListener('resize', handleResize)
      })
      
      // 返回需要在模板中使用的数据和方法
      return {
        mobileMenuOpen,
        showSearchModal,
        showLeftSidebar,
        showRightSidebar,
        isLoading,
        posts,
        displayedPosts,
        hasMorePosts,
        gameCategories,
        navItems,
        communities,
        searchInput,
        showCreatePostModal,
        toggleMobileMenu,
        handleNavClick,
        handleCreatePost,
        handlePublishContent,
        handleCategoryClick,
        handleMoreCategories,
        handleCommunityClick,
        handleViewCommunity,
        handleLogin,
        loadMorePosts
      }
    }
  }
</script>

<style scoped>
.ciyuanhuilang-homepage {
  width: 100%;
  min-height: 100vh;
  background-color: #ffffff;
  transition: background-color 0.05s ease;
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
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.05s ease;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  color: #111827;
  cursor: pointer;
  padding: 8px;
  margin-right: 12px;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.05s ease;
}

.logo-section:hover {
  transform: scale(1.02);
}

.logo-img {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.logo-section:hover .logo-img {
  transform: rotate(5deg);
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
  color: #111827;
  transition: color 0.05s ease;
}

.logo-section:hover .logo-text {
  color: #4a9eff;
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
  transition: all 0.3s ease;
}

.search-input-wrapper:focus-within {
  border-color: #4a9eff;
  box-shadow: 0 0 0 3px rgba(74, 158, 255, 0.1);
  transform: translateY(-1px);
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
  transition: all 0.05s;
}

.search-input::placeholder {
  color: #9ca3af;
  opacity: 1;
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
  border-radius: 50%;
  transition: all 0.2s ease;
}

.search-btn:hover {
  color: #4a9eff;
  background-color: rgba(74, 158, 255, 0.1);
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
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(74, 158, 255, 0.2);
}

.user-section .login-btn:hover {
  background-color: #3584e4;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(74, 158, 255, 0.3);
}

/* 移动端菜单 */
.mobile-menu {
  position: fixed;
  top: 60px;
  left: 0;
  right: 0;
  background-color: white;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 90;
  animation: slideDown 0.05s ease-out;
}

.mobile-nav {
  padding: 12px 20px;
}

/* 搜索弹窗 */
.search-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 200;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  animation: fadeIn 0.05s ease-out;
}

.search-modal-content {
  width: 100%;
  max-width: 600px;
  margin-top: 80px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: slideUp 0.05s ease-out;
}

.search-modal-header {
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-modal-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 16px;
  outline: none;
  transition: all 0.2s ease;
}

.search-modal-input:focus {
  border-color: #4a9eff;
  box-shadow: 0 0 0 3px rgba(74, 158, 255, 0.1);
}

.search-modal-close {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.search-modal-close:hover {
  color: #111827;
  background-color: #f3f4f6;
}

.search-modal-body {
  padding: 16px;
  max-height: 400px;
  overflow-y: auto;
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
  transition: all 0.3s ease;
}

.left-sidebar.collapsed {
  width: 0;
  opacity: 0;
  overflow: hidden;
}

.sidebar-nav {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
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
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  background-color: #4a9eff;
  box-shadow: 0 2px 4px rgba(74, 158, 255, 0.2);
}

.nav-item:hover {
  background-color: #3584e4;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(74, 158, 255, 0.3);
}

.nav-item.active {
  background-color: #ffffff;
  color: #4a9eff;
  border: 1px solid #4a9eff;
  box-shadow: 0 2px 4px rgba(74, 158, 255, 0.1);
}

.nav-item.special {
  background-color: #2563eb;
  color: white;
  margin-top: 12px;
}

.nav-item.special:hover {
  background-color: #1d4ed8;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(37, 99, 235, 0.3);
}

.nav-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
  color: inherit;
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  overflow-x: auto;
  white-space: nowrap;
  display: flex;
  gap: 20px;
  scrollbar-width: thin;
  scrollbar-color: #e5e7eb transparent;
  transition: box-shadow 0.05s ease;
}

.game-categories-scroll::-webkit-scrollbar {
  height: 6px;
}

.game-categories-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.game-categories-scroll::-webkit-scrollbar-thumb {
  background-color: #e5e7eb;
  border-radius: 3px;
  transition: background-color 0.05s ease;
}

.game-categories-scroll::-webkit-scrollbar-thumb:hover {
  background-color: #d1d5db;
}

.category-item.more .category-icon {
  background-color: #f3f4f6;
  color: #6b7280;
}

.category-item.more:hover .category-icon {
  background-color: #e5e7eb;
}

/* 内容区域 */
.content-area {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.post-card {
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 20px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.post-card:hover {
  transform: translateY(-2px);
}

.post-card:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  gap: 12px;
  color: #6b7280;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e7eb;
  border-top: 3px solid #4a9eff;
  border-radius: 50%;
  
}

.loading-text {
  font-size: 14px;
}

/* 加载更多按钮 */
.load-more-btn {
  width: 100%;
  padding: 12px 20px;
  margin-top: 20px;
  background-color: #f9fafb;
  color: #4a9eff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.load-more-btn:hover {
  background-color: #eff6ff;
  border-color: #4a9eff;
  transform: translateY(-1px);
}

.load-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 没有更多内容提示 */
.no-more-content {
  text-align: center;
  padding: 30px 0;
  color: #9ca3af;
  font-size: 14px;
}

/* 右侧热门社区 */
.right-sidebar {
  width: 280px;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.right-sidebar.hidden {
  width: 0;
  opacity: 0;
  overflow: hidden;
}

.hot-communities {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f3f4f6;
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
  transition: all 0.2s ease;
}

.community-item:hover {
  transform: translateX(4px);
}

.community-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.community-info:hover .community-name {
  color: #4a9eff;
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
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.community-item:hover .community-icon {
  transform: scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.community-name {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
  transition: color 0.2s ease;
}

.view-btn {
  padding: 4px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background-color: white;
  color: #6b7280;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-btn:hover {
  border-color: #4a9eff;
  color: #4a9eff;
  background-color: #eff6ff;
}

.view-all {
  display: block;
  text-align: center;
  color: #4a9eff;
  font-size: 14px;
  text-decoration: none;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
  font-weight: 500;
}

.view-all:hover {
  background-color: #eff6ff;
  transform: translateY(-1px);
}

/* 动画效果 */
.fade-in {
  animation: fadeIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform: translateZ(0); /* GPU加速 */
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

@keyframes spin {
  0% { transform: rotate(0deg) translateZ(0); }
  100% { transform: rotate(360deg) translateZ(0); }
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
  .mobile-menu-btn {
    display: block;
  }
  
  .header-content {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .search-section {
    margin: 0;
    order: 3;
    width: 100%;
  }
  
  .left-sidebar {
    display: none;
  }
  
  .main-content {
    flex-direction: column;
  }
  
  .logo-text {
    font-size: 18px;
  }
  
  .category-item {
    padding: 0 8px;
  }
}

@media (max-width: 480px) {
  .header-content {
    padding: 10px 16px;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .logo-img {
    width: 28px;
    height: 28px;
  }
  
  .logo-text {
    font-size: 16px;
  }
  
  .content-area {
    padding: 16px;
  }
  
  .post-card {
    padding-bottom: 16px;
    margin-bottom: 16px;
  }
}
</style>