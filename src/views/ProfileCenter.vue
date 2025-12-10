<template>
  <div class="profile-center">
    <div class="profile-container">
      <!-- 个人信息头部 -->
      <div class="profile-header">
        
        <div class="avatar-section">
          <div class="user-avatar">{{ userStore.user?.avatar || '👤' }}</div>
          <div class="user-level">Lv.{{ userStore.user?.level || 1 }}</div>
        </div>
        
        <div class="user-info">
          <h1 class="username">{{ userStore.user?.username || '未登录用户' }}</h1>
          <p class="user-id">ID: {{ userStore.user?.id || '未知' }}</p>
          <p class="join-date">加入时间: {{ formatDate(userStore.user?.registrationDate) }}</p>
          
          <div class="user-badges" v-if="userStore.user?.badges?.length > 0">
            <span v-for="badge in userStore.user.badges" :key="badge" class="badge">{{ badge }}</span>
          </div>
        </div>
        
        <div class="user-stats">
          <div class="stat-item">
            <div class="stat-value">{{ userStore.user?.experience || 0 }}</div>
            <div class="stat-label">经验值</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userStore.user?.favorites?.length || 0 }}</div>
            <div class="stat-label">收藏游戏</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userStore.user?.posts?.length || 0 }}</div>
            <div class="stat-label">发帖数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userStore.user?.reviews?.length || 0 }}</div>
            <div class="stat-label">评论数</div>
          </div>
        </div>
        
        <div class="user-actions">
          <button class="btn primary" @click="switchTab('edit')">编辑资料</button>
          <button class="btn secondary" @click="goToMembership">会员中心</button>
          <button class="btn secondary" @click="switchTab('settings')">账号设置</button>
          <button v-if="isAdmin" class="btn admin" @click="goToAdmin">后台管理</button>
          <button class="btn danger" @click="logout">退出登录</button>
        </div>

        <!-- 管理员快捷入口 -->
        <div class="admin-shortcuts" v-if="isAdmin">
          <div class="shortcut-title">管理快捷入口</div>
          <div class="shortcut-buttons">
            <button class="btn admin-shortcut" @click="router.push('/admin/dashboard')">仪表盘</button>
            <button class="btn admin-shortcut" @click="router.push('/admin/users')">用户管理</button>
            <button class="btn admin-shortcut" @click="router.push('/admin/orders')">订单管理</button>
            <button class="btn admin-shortcut" @click="router.push('/admin/games')">游戏管理</button>
            <button class="btn admin-shortcut" @click="router.push('/admin/content')">内容管理</button>
            <button class="btn admin-shortcut" @click="router.push('/admin/analytics')">数据分析</button>
          </div>
        </div>
      </div>
      
      <!-- 个人中心导航 -->
      <div class="profile-nav">
        <button 
          v-for="tab in profileTabs" 
          :key="tab.id"
          class="nav-tab"
          :class="{ active: activeTab === tab.id }"
          @click="switchTab(tab.id)"
        >
          {{ tab.name }}
        </button>
      </div>
      
      <div class="profile-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { useGameStore } from '@/stores/gameStore'
import { useForumStore } from '@/stores/forumStore'
import { hasRole, ROLES } from '@/utils/adminPermission'

export default {
  name: 'ProfileCenter',
  setup() {
    const router = useRouter()
    const route = useRoute()
    const userStore = useUserStore()
    const gameStore = useGameStore()
    const forumStore = useForumStore()
    
    // 个人中心标签页配置
    const profileTabs = ref([
      { id: 'profile', name: '个人资料' },
      { id: 'edit', name: '编辑资料' },
      { id: 'orders', name: '订单记录' },
      { id: 'favorites', name: '收藏游戏' },
      { id: 'posts', name: '我的帖子' },
      { id: 'reviews', name: '我的评论' },
      { id: 'settings', name: '账户设置' }
    ])
    
    // 当前活动标签 - 基于路由计算
    const activeTab = computed(() => {
      const name = route.name
      if (name === 'profile-overview') return 'profile'
      if (name === 'profile-edit') return 'edit'
      if (name === 'profile-orders') return 'orders'
      if (name === 'profile-favorites') return 'favorites'
      if (name === 'profile-posts') return 'posts'
      if (name === 'profile-reviews') return 'reviews'
      if (name === 'profile-settings') return 'settings'
      return 'profile'
    })
    
    // 计算属性：检查用户是否是管理员
    const isAdmin = computed(() => {
      return hasRole(ROLES.ADMIN) || hasRole(ROLES.SUPER_ADMIN)
    })
    
    // 切换标签
    const switchTab = (tabId) => {
      const routeMap = {
        'profile': 'profile-overview',
        'edit': 'profile-edit',
        'orders': 'profile-orders',
        'favorites': 'profile-favorites',
        'posts': 'profile-posts',
        'reviews': 'profile-reviews',
        'settings': 'profile-settings'
      }
      router.push({ name: routeMap[tabId] })
    }
    
    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    }
    
    // 退出登录
    const logout = async () => {
      try {
        await userStore.logout()
        // 退出登录后跳转到首页
        router.push('/')
      } catch (error) {
        console.error('退出登录失败:', error)
        alert('退出登录失败: ' + error.message)
      }
    }
    
    // 跳转到会员中心
    const goToMembership = () => {
      router.push('/membership')
    }
    
    // 跳转到后台管理页面
    const goToAdmin = () => {
      router.push('/admin')
    }
    
    // 组件挂载时初始化
    onMounted(async () => {
      // 初始化用户状态
      await userStore.initializeUser()
      
      // 如果用户未登录，尝试模拟登录 (仅开发环境)
      if (!userStore.isLoggedIn && import.meta.env.DEV) {
        try {
          // 使用模拟用户登录
          await userStore.login({ username: 'souls@example.com', password: 'password123' })
        } catch (error) {
          console.error('模拟登录出错:', error)
        }
      }
    })
    
    return {
      activeTab,
      profileTabs,
      userStore,
      isAdmin,
      switchTab,
      formatDate,
      logout,
      goToAdmin,
      goToMembership
    }
  }
}
</script>

<style scoped>
.profile-center {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  padding: 20px;
}

.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-header {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 30px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  font-size: 80px;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.user-level {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
}

.user-info {
  flex: 1;
}

.username {
  color: white;
  font-size: 28px;
  margin-bottom: 10px;
}

.user-id, .join-date {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.user-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 15px;
}

.badge {
  background: rgba(255, 255, 255, 0.1);
  color: #f0f0f0;
  padding: 5px 10px;
  border-radius: 15px;
  font-size: 12px;
}

.user-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  text-align: center;
  min-width: 80px;
}

.stat-value {
  color: #4a9eff;
  font-size: 24px;
  font-weight: bold;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.user-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn.primary:hover {
  opacity: 0.9;
}

.btn.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn.secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

.btn.admin {
  background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);
  color: #333;
}

.btn.danger {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
  border: 1px solid #ff6b6b;
}

.btn.danger:hover {
  background: rgba(255, 107, 107, 0.3);
}

.admin-shortcuts {
  width: 100%;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.shortcut-title {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin-bottom: 10px;
}

.shortcut-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn.admin-shortcut {
  background: rgba(64, 158, 255, 0.2);
  color: #409eff;
  border: 1px solid rgba(64, 158, 255, 0.3);
  font-size: 13px;
  padding: 6px 12px;
}

.btn.admin-shortcut:hover {
  background: rgba(64, 158, 255, 0.3);
  border-color: #409eff;
}

.profile-nav {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-tab {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  padding: 10px 20px;
  cursor: pointer;
  font-size: 16px;
  position: relative;
  transition: all 0.3s;
  white-space: nowrap;
}

.nav-tab:hover {
  color: white;
}

.nav-tab.active {
  color: #4a9eff;
  font-weight: bold;
}

.nav-tab.active::after {
  content: '';
  position: absolute;
  bottom: -11px;
  left: 0;
  width: 100%;
  height: 2px;
  background: #4a9eff;
}

.profile-content {
  background: transparent;
  min-height: 400px;
}

/* 路由过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .user-stats {
    width: 100%;
    justify-content: space-around;
  }
  
  .user-actions {
    justify-content: center;
  }
}
</style>
