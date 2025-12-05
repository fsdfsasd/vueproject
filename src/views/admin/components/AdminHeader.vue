<template>
  <div class="admin-header">
    <!-- 左侧区域 -->
    <div class="header-left">
      <!-- 折叠按钮 -->
      <div class="collapse-btn" @click="$emit('toggleSidebar')">
        <el-icon>
          <Fold v-if="!collapsed" />
          <Expand v-else />
        </el-icon>
      </div>
      
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item 
            v-for="item in breadcrumbItems" 
            :key="item.path"
            :to="item.path"
          >
            {{ item.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </div>
    
    <!-- 右侧区域 -->
    <div class="header-right">
      <!-- 通知 -->
      <div class="notification">
        <el-badge :value="notificationCount" :hidden="notificationCount === 0">
          <el-icon :size="20" @click="showNotifications">
            <Bell />
          </el-icon>
        </el-badge>
      </div>
      
      <!-- 全屏切换 -->
      <div class="fullscreen" @click="toggleFullscreen">
        <el-icon :size="20">
          <FullScreen v-if="!isFullscreen" />
          <Aim v-else />
        </el-icon>
      </div>
      
      <!-- 用户信息 -->
      <el-dropdown @command="handleUserMenuClick" trigger="click">
        <div class="user-info">
          <el-avatar :size="32" :src="userStore.user?.avatar || '/default-avatar.png'" />
          <span class="username">{{ userStore.user?.username || '管理员' }}</span>
          <el-icon>
            <ArrowDown />
          </el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon>
                <User />
              </el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon>
                <Setting />
              </el-icon>
              账号设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon>
                <SwitchButton />
              </el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    
    <!-- 通知抽屉 -->
    <el-drawer
      v-model="notificationDrawer"
      title="通知中心"
      direction="rtl"
      size="400px"
    >
      <div class="notification-list">
        <div 
          v-for="item in notifications" 
          :key="item.id"
          class="notification-item"
          :class="{ 'unread': !item.read }"
        >
          <div class="notification-content">
            <div class="notification-title">{{ item.title }}</div>
            <div class="notification-desc">{{ item.content }}</div>
            <div class="notification-time">{{ formatTime(item.time) }}</div>
          </div>
          <div class="notification-actions">
            <el-button 
              v-if="!item.read" 
              size="small" 
              type="primary" 
              link
              @click="markAsRead(item.id)"
            >
              标记已读
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              link
              @click="deleteNotification(item.id)"
            >
              删除
            </el-button>
          </div>
        </div>
        
        <div v-if="notifications.length === 0" class="empty-notification">
          <el-empty description="暂无通知" />
        </div>
      </div>
      
      <div class="notification-footer">
        <el-button @click="markAllAsRead" :disabled="allRead">全部标记为已读</el-button>
        <el-button type="danger" @click="clearAllNotifications" :disabled="notifications.length === 0">清空所有</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { ElMessage } from 'element-plus'
import {
  Fold,
  Expand,
  Bell,
  FullScreen,
  Aim,
  User,
  Setting,
  SwitchButton,
  ArrowDown
} from '@element-plus/icons-vue'

// 定义props
const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
})

// 定义emits
const emit = defineEmits(['toggleSidebar', 'userMenuClick'])

// 路由和用户状态
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 全屏状态
const isFullscreen = ref(false)

// 通知相关
const notificationDrawer = ref(false)
const notifications = ref([
  {
    id: 1,
    title: '系统通知',
    content: '系统将于今晚23:00进行维护升级，预计持续2小时',
    time: new Date(Date.now() - 3600000),
    read: false
  },
  {
    id: 2,
    title: '用户反馈',
    content: '有新的用户反馈需要处理',
    time: new Date(Date.now() - 7200000),
    read: false
  },
  {
    id: 3,
    title: '订单提醒',
    content: '您有3个待处理的退款申请',
    time: new Date(Date.now() - 86400000),
    read: true
  }
])

// 未读通知数量
const notificationCount = computed(() => {
  return notifications.value.filter(item => !item.read).length
})

// 是否全部已读
const allRead = computed(() => {
  return notifications.value.every(item => item.read)
})

// 面包屑导航数据
const breadcrumbItems = computed(() => {
  const items = []
  const pathArray = route.path.split('/').filter(item => item)
  
  // 如果路径以admin开头，添加后台管理首页
  if (pathArray[0] === 'admin') {
    items.push({ path: '/admin', title: '后台管理' })
    
    // 根据路由元信息生成面包屑
    if (route.meta.title) {
      items.push({ path: route.path, title: route.meta.title })
    }
  }
  
  return items
})

// 切换全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
      isFullscreen.value = false
    }
  }
}

// 显示通知
const showNotifications = () => {
  notificationDrawer.value = true
}

// 格式化时间
const formatTime = (time) => {
  const now = new Date()
  const diff = now - time
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  } else if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`
  } else {
    return time.toLocaleDateString()
  }
}

// 标记为已读
const markAsRead = (id) => {
  const notification = notifications.value.find(item => item.id === id)
  if (notification) {
    notification.read = true
  }
}

// 删除通知
const deleteNotification = (id) => {
  const index = notifications.value.findIndex(item => item.id === id)
  if (index !== -1) {
    notifications.value.splice(index, 1)
    ElMessage.success('通知已删除')
  }
}

// 全部标记为已读
const markAllAsRead = () => {
  notifications.value.forEach(item => {
    item.read = true
  })
  ElMessage.success('所有通知已标记为已读')
}

// 清空所有通知
const clearAllNotifications = () => {
  notifications.value = []
  ElMessage.success('所有通知已清空')
}

// 处理用户菜单点击
const handleUserMenuClick = (command) => {
  if (command === 'logout') {
    // 退出登录
    userStore.logout()
    router.push('/auth')
  } else if (command === 'profile') {
    // 跳转到个人中心
    router.push('/profile')
  } else if (command === 'settings') {
    // 跳转到账号设置
    router.push('/profile?tab=settings')
  }
  
  // 向父组件发送事件
  emit('userMenuClick', command)
}

// 监听全屏状态变化
onMounted(() => {
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })
})
</script>

<style scoped>
.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  padding: 0 20px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  padding: 10px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.collapse-btn:hover {
  background-color: #f5f5f5;
}

.breadcrumb {
  margin-left: 20px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notification, .fullscreen {
  padding: 8px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.notification:hover, .fullscreen:hover {
  background-color: #f5f5f5;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f5f5;
}

.username {
  font-size: 14px;
  font-weight: 500;
}

/* 通知抽屉样式 */
.notification-list {
  flex: 1;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s;
}

.notification-item:hover {
  background-color: #f9f9f9;
}

.notification-item.unread {
  background-color: #f0f9ff;
  border-left: 3px solid #409EFF;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.notification-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.notification-time {
  font-size: 12px;
  color: #999;
}

.notification-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.empty-notification {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.notification-footer {
  display: flex;
  justify-content: space-between;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-header {
    padding: 0 16px;
  }
  
  .breadcrumb {
    display: none;
  }
  
  .header-right {
    gap: 12px;
  }
  
  .username {
    display: none;
  }
}
</style>