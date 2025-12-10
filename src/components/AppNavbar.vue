<template>
  <nav class="navbar" :class="{ 'scrolled': isScrolled }">
    <div class="navbar-container">
      <!-- Logo和品牌名称 -->
      <div class="navbar-brand">
        <router-link to="/" class="brand-link">
          <span class="brand-icon">🎮</span>
          <span class="brand-name">次元回廊</span>
        </router-link>
      </div>
      
      <!-- 导航菜单 -->
      <div class="navbar-menu">
        <router-link to="/" class="nav-link" :class="{ active: $route.name === 'home' }">
          <span class="nav-icon">🏠</span>
          <span class="nav-text">首页</span>
        </router-link>
        
        <router-link to="/recommended-games" class="nav-link" :class="{ active: $route.name === 'recommendedGames' }">
          <span class="nav-icon">🎯</span>
          <span class="nav-text">推荐游戏</span>
        </router-link>
        
        <router-link to="/news" class="nav-link" :class="{ active: $route.name === 'news' }">
          <span class="nav-icon">📰</span>
          <span class="nav-text">游戏资讯</span>
        </router-link>
        
        <router-link to="/guides" class="nav-link" :class="{ active: $route.name === 'guides' }">
          <span class="nav-icon">📖</span>
          <span class="nav-text">游戏攻略</span>
        </router-link>
        
        <router-link to="/reviews" class="nav-link" :class="{ active: $route.name === 'reviews' }">
          <span class="nav-icon">⭐</span>
          <span class="nav-text">游戏评测</span>
        </router-link>
      </div>
      
      <!-- 用户区域 -->
      <div class="navbar-user">
        <!-- 搜索框 -->
        <div class="search-box">
          <input 
            type="text" 
            placeholder="搜索游戏、攻略、评测..." 
            v-model="searchQuery"
            @keyup.enter="handleSearch"
          />
          <button class="search-button" @click="handleSearch">
            <span class="search-icon">🔍</span>
          </button>
        </div>

        <!-- 主题切换 -->
        <button class="theme-toggle" @click="themeStore.toggleTheme" :title="themeStore.isDark ? '切换到亮色模式' : '切换到暗色模式'">
          <span v-if="themeStore.isDark">🌞</span>
          <span v-else>🌙</span>
        </button>
        
        <!-- 用户菜单 -->
        <div v-if="userStore.isLoggedIn" class="user-menu">
          <!-- 通知组件 -->
          <NotificationComponent />
          
          <div class="user-avatar" @click="toggleUserDropdown">
            <span class="avatar-emoji">{{ userStore.user.avatar }}</span>
            <span class="user-level">Lv.{{ userStore.user.level }}</span>
          </div>
          
          <!-- 用户下拉菜单 -->
          <div v-if="showUserDropdown" class="user-dropdown">
            <div class="dropdown-header">
              <span class="dropdown-avatar">{{ userStore.user.avatar }}</span>
              <div class="dropdown-user-info">
                <div class="dropdown-username">{{ userStore.user.username }}</div>
                <div class="dropdown-level">Lv.{{ userStore.user.level }} ({{ userStore.user.exp }} EXP)</div>
              </div>
            </div>
            
            <div class="dropdown-divider"></div>
            
            <router-link to="/profile" class="dropdown-item" @click="closeUserDropdown">
              <span class="dropdown-icon">👤</span>
              <span>个人中心</span>
            </router-link>
            
            <router-link to="/profile?tab=favorites" class="dropdown-item" @click="closeUserDropdown">
              <span class="dropdown-icon">❤️</span>
              <span>我的收藏</span>
            </router-link>
            
            <router-link to="/profile?tab=posts" class="dropdown-item" @click="closeUserDropdown">
              <span class="dropdown-icon">📝</span>
              <span>我的帖子</span>
            </router-link>
            
            <div class="dropdown-divider"></div>
            
            <a href="#" class="dropdown-item" @click.prevent="handleLogout">
              <span class="dropdown-icon">🚪</span>
              <span>退出登录</span>
            </a>
          </div>
        </div>
        
        <!-- 登录按钮 -->
        <router-link v-else to="/login" class="login-button">
          <span class="login-icon">🔑</span>
          <span>登录</span>
        </router-link>
      </div>
      
      <!-- 移动端菜单按钮 -->
      <button class="mobile-menu-button" @click="toggleMobileMenu">
        <span class="menu-icon" :class="{ active: showMobileMenu }">☰</span>
      </button>
    </div>
    
    <!-- 移动端菜单 -->
    <div v-if="showMobileMenu" class="mobile-menu">
      <router-link to="/" class="mobile-nav-link" @click="closeMobileMenu">
        <span class="nav-icon">🏠</span>
        <span>首页</span>
      </router-link>
      
      <router-link to="/recommended-games" class="mobile-nav-link" @click="closeMobileMenu">
        <span class="nav-icon">🎯</span>
        <span>推荐游戏</span>
      </router-link>
      
      <router-link to="/news" class="mobile-nav-link" @click="closeMobileMenu">
        <span class="nav-icon">📰</span>
        <span>游戏资讯</span>
      </router-link>
      
      <router-link to="/guides" class="mobile-nav-link" @click="closeMobileMenu">
        <span class="nav-icon">📖</span>
        <span>游戏攻略</span>
      </router-link>
      
      <router-link to="/reviews" class="mobile-nav-link" @click="closeMobileMenu">
        <span class="nav-icon">⭐</span>
        <span>游戏评测</span>
      </router-link>
      
      <div class="mobile-menu-divider"></div>
      
      <router-link v-if="userStore.isLoggedIn" to="/profile" class="mobile-nav-link" @click="closeMobileMenu">
        <span class="nav-icon">👤</span>
        <span>个人中心</span>
      </router-link>
      
      <router-link v-else to="/login" class="mobile-nav-link" @click="closeMobileMenu">
        <span class="nav-icon">🔑</span>
        <span>登录</span>
      </router-link>
    </div>
  </nav>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { useThemeStore } from '@/stores/themeStore'
import NotificationComponent from './NotificationComponent.vue'

export default {
  name: 'AppNavbar',
  components: {
    NotificationComponent
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const themeStore = useThemeStore()
    
    const searchQuery = ref('')
    const showUserDropdown = ref(false)
    const showMobileMenu = ref(false)
    const isScrolled = ref(false)
    
    // 处理滚动
    const handleScroll = () => {
      isScrolled.value = window.scrollY > 50
    }
    
    // 处理搜索
    const handleSearch = () => {
      if (searchQuery.value.trim()) {
        // 跳转到搜索结果页面
        router.push({
          name: 'search',
          query: { q: searchQuery.value.trim() }
        })
        searchQuery.value = ''
      }
    }
    
    // 切换用户下拉菜单
    const toggleUserDropdown = () => {
      showUserDropdown.value = !showUserDropdown.value
    }
    
    // 关闭用户下拉菜单
    const closeUserDropdown = () => {
      showUserDropdown.value = false
    }
    
    // 处理登出
    const handleLogout = async () => {
      try {
        await userStore.logout()
        closeUserDropdown()
        router.push('/')
      } catch (error) {
        console.error('登出失败:', error)
      }
    }
    
    // 切换移动端菜单
    const toggleMobileMenu = () => {
      showMobileMenu.value = !showMobileMenu.value
    }
    
    // 关闭移动端菜单
    const closeMobileMenu = () => {
      showMobileMenu.value = false
    }
    
    // 点击外部关闭下拉菜单
    const handleClickOutside = (event) => {
      const userMenu = document.querySelector('.user-menu')
      if (userMenu && !userMenu.contains(event.target)) {
        closeUserDropdown()
      }
    }
    
    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
      window.addEventListener('scroll', handleScroll)
    })
    
    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
      window.removeEventListener('scroll', handleScroll)
    })
    
    return {
      userStore,
      themeStore,
      searchQuery,
      showUserDropdown,
      showMobileMenu,
      isScrolled,
      handleSearch,
      toggleUserDropdown,
      closeUserDropdown,
      handleLogout,
      toggleMobileMenu,
      closeMobileMenu
    }
  }
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(229, 231, 235, 0.8);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.navbar.scrolled {
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.theme-toggle {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 8px;
  border-radius: 50%;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.theme-toggle:hover {
  background-color: rgba(0, 0, 0, 0.05);
}


.navbar-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.navbar-brand {
  flex-shrink: 0;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #1f2937;
  font-weight: 700;
  font-size: 1.25rem;
}

.brand-icon {
  font-size: 1.5rem;
}

.navbar-menu {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 8px;
  color: #4b5563;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.nav-link:hover {
  background: rgba(229, 231, 235, 0.5);
  color: #1f2937;
}

.nav-link.active {
  background: rgba(139, 92, 246, 0.1);
  color: #7c3aed;
}

.nav-icon {
  font-size: 1rem;
}

.navbar-user {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  display: flex;
  align-items: center;
  background: rgba(243, 244, 246, 0.8);
  border: 1px solid rgba(229, 231, 235, 0.8);
  border-radius: 8px;
  overflow: hidden;
  transition: border-color 0.2s;
}

.search-box:focus-within {
  border-color: #8b5cf6;
  box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.1);
}

.search-box input {
  background: none;
  border: none;
  padding: 8px 12px;
  color: #1f2937;
  font-size: 0.875rem;
  width: 200px;
  outline: none;
}

.search-box input::placeholder {
  color: #9ca3af;
}

.search-button {
  background: none;
  border: none;
  padding: 8px;
  color: #6b7280;
  cursor: pointer;
  transition: color 0.2s;
}

.search-button:hover {
  color: #4b5563;
}

.search-icon {
  font-size: 1rem;
}

.user-menu {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: rgba(243, 244, 246, 0.8);
  border: 1px solid rgba(229, 231, 235, 0.8);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.user-avatar:hover {
  background: rgba(229, 231, 235, 0.8);
  border-color: rgba(209, 213, 219, 0.8);
}

.avatar-emoji {
  font-size: 1.25rem;
}

.user-level {
  font-size: 0.75rem;
  color: #a78bfa;
  font-weight: 600;
}

.user-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 240px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(229, 231, 235, 0.8);
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  z-index: 50;
}

.dropdown-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
}

.dropdown-avatar {
  font-size: 2rem;
}

.dropdown-user-info {
  flex: 1;
}

.dropdown-username {
  color: #1f2937;
  font-weight: 600;
  font-size: 0.875rem;
}

.dropdown-level {
  color: #6b7280;
  font-size: 0.75rem;
  margin-top: 2px;
}

.dropdown-divider {
  height: 1px;
  background: rgba(229, 231, 235, 0.8);
  margin: 0 8px;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #4b5563;
  text-decoration: none;
  font-size: 0.875rem;
  transition: background-color 0.2s;
}

.dropdown-item:hover {
  background: rgba(243, 244, 246, 0.8);
  color: #1f2937;
}

.dropdown-icon {
  font-size: 1rem;
  width: 20px;
  text-align: center;
}

.login-button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: linear-gradient(to right, #8b5cf6, #ec4899);
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.2s;
}

.login-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px -2px rgba(139, 92, 246, 0.5);
}

.login-icon {
  font-size: 1rem;
}

.mobile-menu-button {
  display: none;
  background: none;
  border: none;
  color: #4b5563;
  cursor: pointer;
  padding: 4px;
}

.menu-icon {
  font-size: 1.5rem;
  transition: transform 0.2s;
}

.menu-icon.active {
  transform: rotate(90deg);
}

.mobile-menu {
  display: none;
  padding: 16px 20px;
  border-top: 1px solid rgba(229, 231, 235, 0.8);
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  color: #4b5563;
  text-decoration: none;
  font-weight: 500;
  border-bottom: 1px solid rgba(229, 231, 235, 0.3);
}

.mobile-nav-link:last-child {
  border-bottom: none;
}

.mobile-menu-divider {
  height: 1px;
  background: rgba(229, 231, 235, 0.8);
  margin: 16px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-menu {
    display: none;
  }
  
  .search-box {
    display: none;
  }
  
  .mobile-menu-button {
    display: block;
  }
  
  .mobile-menu {
    display: block;
  }
}

@media (max-width: 640px) {
  .navbar-container {
    padding: 0 16px;
  }
  
  .brand-name {
    display: none;
  }
}

/* Dark Mode Support */
:global(.dark-mode) .navbar {
  background: rgba(30, 41, 59, 0.95);
  border-bottom-color: rgba(255, 255, 255, 0.1);
}

:global(.dark-mode) .navbar.scrolled {
  background: rgba(30, 41, 59, 0.85);
}

:global(.dark-mode) .brand-link {
  color: #f8fafc;
}

:global(.dark-mode) .nav-link {
  color: #cbd5e1;
}

:global(.dark-mode) .nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
}

:global(.dark-mode) .theme-toggle {
  color: #fbbf24;
}

:global(.dark-mode) .mobile-menu-button {
  color: #cbd5e1;
}

:global(.dark-mode) .mobile-menu {
  background: rgba(30, 41, 59, 0.95);
  border-top-color: rgba(255, 255, 255, 0.1);
}

:global(.dark-mode) .mobile-nav-link {
  color: #cbd5e1;
  border-bottom-color: rgba(255, 255, 255, 0.1);
}
</style>