<template>
  <div class="notification-container">
    <!-- 通知图标 -->
    <div class="notification-icon" @click="toggleNotifications" :class="{ 'has-new': hasNewNotifications }">
      <span class="icon">🔔</span>
      <span v-if="unreadCount > 0" class="notification-count">{{ unreadCount }}</span>
    </div>
    
    <!-- 通知下拉面板 -->
    <div v-if="showNotifications" class="notification-panel" @click.stop>
      <div class="notification-header">
        <h3>通知</h3>
        <button class="mark-all-read" @click="markAllAsRead" v-if="unreadCount > 0">
          全部标记为已读
        </button>
      </div>
      
      <div class="notification-tabs">
        <button 
          v-for="tab in notificationTabs" 
          :key="tab.id"
          class="notification-tab"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.name }}
          <span v-if="getTabUnreadCount(tab.id) > 0" class="tab-unread">
            {{ getTabUnreadCount(tab.id) }}
          </span>
        </button>
      </div>
      
      <div class="notification-list">
        <div v-if="notificationStore.isLoading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        
        <div v-else-if="filteredNotifications.length === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <p>暂无{{ activeTab === 'all' ? '' : getTabName(activeTab) }}通知</p>
        </div>
        
        <div v-else class="notification-items">
          <div 
            v-for="notification in filteredNotifications" 
            :key="notification.id"
            class="notification-item"
            :class="{ unread: !notification.isRead }"
            @click="handleNotificationClick(notification)"
          >
            <div class="notification-avatar">
              <div class="default-avatar">{{ getNotificationIcon(notification.type) }}</div>
            </div>
            
            <div class="notification-content">
              <div class="notification-title">
                <span class="title">{{ notification.title }}</span>
              </div>
              <div class="notification-message">{{ notification.content }}</div>
              <div class="notification-time">{{ formatTime(notification.createdAt) }}</div>
            </div>
            
            <div class="notification-actions">
              <button 
                v-if="!notification.isRead" 
                class="mark-read" 
                @click.stop="markAsRead(notification.id)"
                title="标记为已读"
              >
                ✓
              </button>
              <button 
                class="delete-notification" 
                @click.stop="deleteNotification(notification.id)"
                title="删除通知"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="filteredNotifications.length > 0" class="notification-footer">
        <button class="view-all" @click="viewAllNotifications">查看全部通知</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notificationStore'

export default {
  name: 'NotificationComponent',
  setup() {
    const router = useRouter()
    const notificationStore = useNotificationStore()
    
    // 状态
    const showNotifications = ref(false)
    const activeTab = ref('all')
    
    // 通知标签页
    const notificationTabs = [
      { id: 'all', name: '全部' },
      { id: 'system', name: '系统' },
      { id: 'game', name: '游戏' },
      { id: 'social', name: '社交' }
    ]
    
    // 计算属性
    const unreadCount = computed(() => {
      return notificationStore.unreadCount
    })
    
    const hasNewNotifications = computed(() => {
      return unreadCount.value > 0
    })
    
    const filteredNotifications = computed(() => {
      if (activeTab.value === 'all') {
        return [...notificationStore.notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      }
      
      return notificationStore.notifications
        .filter(n => n.type === activeTab.value)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    })
    
    // 方法
    const toggleNotifications = () => {
      showNotifications.value = !showNotifications.value
    }
    
    const getTabUnreadCount = (tabId) => {
      if (tabId === 'all') return unreadCount.value
      
      if (tabId === 'system') return notificationStore.systemNotifications.filter(n => !n.isRead).length
      if (tabId === 'game') return notificationStore.gameNotifications.filter(n => !n.isRead).length
      if (tabId === 'social') return notificationStore.socialNotifications.filter(n => !n.isRead).length
      
      return 0
    }
    
    const getTabName = (tabId) => {
      const tab = notificationTabs.find(t => t.id === tabId)
      return tab ? tab.name : ''
    }
    
    const getInitials = (name) => {
      if (!name) return ''
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }
    
    const getNotificationIcon = (type) => {
      switch (type) {
        case 'system': return '🔧'
        case 'game': return '🎮'
        case 'social': return '👥'
        default: return '📢'
      }
    }
    
    const formatTime = (dateString) => {
      return notificationStore.formatTime(dateString)
    }
    
    const handleNotificationClick = (notification) => {
      // 标记为已读
      notificationStore.markAsRead(notification.id)
      
      // 根据通知类型进行导航
      if (notification.link) {
        router.push(notification.link)
      }
      
      // 关闭通知面板
      showNotifications.value = false
    }
    
    const markAsRead = (notificationId) => {
      notificationStore.markAsRead(notificationId)
    }
    
    const markAllAsRead = async () => {
      notificationStore.markAllAsRead()
    }
    
    const deleteNotification = async (notificationId) => {
      notificationStore.deleteNotification(notificationId)
    }
    
    const viewAllNotifications = () => {
      router.push('/notifications')
      showNotifications.value = false
    }
    
    // 加载通知数据
    const loadNotifications = async () => {
      await notificationStore.fetchNotifications()
    }
    
    // 点击外部关闭通知面板
    const handleClickOutside = (event) => {
      if (!event.target.closest('.notification-container')) {
        showNotifications.value = false
      }
    }
    
    onMounted(() => {
      loadNotifications()
      document.addEventListener('click', handleClickOutside)
    })
    
    return {
      notificationStore,
      showNotifications,
      activeTab,
      notificationTabs,
      unreadCount,
      hasNewNotifications,
      filteredNotifications,
      toggleNotifications,
      getTabUnreadCount,
      getTabName,
      getInitials,
      getNotificationIcon,
      formatTime,
      handleNotificationClick,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      viewAllNotifications
    }
  }
}
</script>

<style scoped>
.notification-container {
  position: relative;
}

.notification-icon {
  position: relative;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: background-color 0.3s;
}

.notification-icon:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.notification-icon.has-new .icon {
  animation: ring 2s infinite;
}

@keyframes ring {
  0%, 20%, 50%, 80%, 100% {
    transform: rotate(0deg);
  }
  10% {
    transform: rotate(15deg);
  }
  30% {
    transform: rotate(-10deg);
  }
  60% {
    transform: rotate(5deg);
  }
  70% {
    transform: rotate(-5deg);
  }
}

.icon {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.8);
}

.notification-count {
  position: absolute;
  top: 0;
  right: 0;
  background-color: #ff4757;
  color: white;
  font-size: 12px;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.notification-panel {
  position: absolute;
  top: 100%;
  right: 0;
  width: 380px;
  max-height: 500px;
  background: rgba(30, 30, 45, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.notification-header h3 {
  color: white;
  margin: 0;
  font-size: 18px;
}

.mark-all-read {
  background: none;
  border: none;
  color: #4a9eff;
  font-size: 14px;
  cursor: pointer;
  transition: color 0.3s;
}

.mark-all-read:hover {
  color: #6bb0ff;
}

.notification-tabs {
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.notification-tab {
  flex: 1;
  padding: 10px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
  font-size: 14px;
}

.notification-tab.active {
  color: white;
}

.notification-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: #4a9eff;
}

.tab-unread {
  background: #ff4757;
  color: white;
  font-size: 12px;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 5px;
  font-weight: bold;
}

.notification-list {
  flex: 1;
  overflow-y: auto;
  min-height: 200px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  color: rgba(255, 255, 255, 0.7);
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid rgba(255, 255, 255, 0.2);
  border-top: 3px solid #4a9eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
}

.empty-icon {
  font-size: 36px;
  margin-bottom: 10px;
}

.notification-items {
  display: flex;
  flex-direction: column;
}

.notification-item {
  display: flex;
  padding: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: background-color 0.3s;
}

.notification-item:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.notification-item.unread {
  background-color: rgba(74, 158, 255, 0.1);
}

.notification-avatar {
  margin-right: 12px;
  flex-shrink: 0;
}

.notification-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.default-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #4a9eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  margin-bottom: 4px;
  font-size: 14px;
  color: white;
}

.sender {
  font-weight: bold;
  margin-right: 5px;
}

.action {
  color: rgba(255, 255, 255, 0.8);
}

.notification-message {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.notification-time {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.notification-actions {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-left: 10px;
}

.mark-read, .delete-notification {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  font-size: 14px;
}

.mark-read {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
}

.mark-read:hover {
  background: rgba(76, 175, 80, 0.3);
}

.delete-notification {
  background: rgba(244, 67, 54, 0.2);
  color: #f44336;
}

.delete-notification:hover {
  background: rgba(244, 67, 54, 0.3);
}

.notification-footer {
  padding: 10px 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
}

.view-all {
  background: none;
  border: none;
  color: #4a9eff;
  cursor: pointer;
  font-size: 14px;
  transition: color 0.3s;
}

.view-all:hover {
  color: #6bb0ff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .notification-panel {
    width: calc(100vw - 40px);
    right: -10px;
  }
}
</style>