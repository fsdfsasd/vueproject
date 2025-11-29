import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useNotificationStore = defineStore('notification', () => {
  // 状态
  const notifications = ref([])
  const isLoading = ref(false)
  const error = ref(null)
  
  // 计算属性
  const unreadCount = computed(() => {
    return notifications.value.filter(n => !n.isRead).length
  })
  
  const systemNotifications = computed(() => {
    return notifications.value.filter(n => n.type === 'system')
  })
  
  const gameNotifications = computed(() => {
    return notifications.value.filter(n => n.type === 'game')
  })
  
  const socialNotifications = computed(() => {
    return notifications.value.filter(n => n.type === 'social')
  })
  
  // 方法
  const fetchNotifications = async () => {
    isLoading.value = true
    error.value = null
    
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // 模拟通知数据
      const mockNotifications = [
        {
          id: 1,
          title: '系统维护通知',
          content: '次元回廊将于今晚23:00-次日01:00进行系统维护，期间部分功能可能无法使用。',
          type: 'system',
          isRead: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          link: null
        },
        {
          id: 2,
          title: '新游戏上架',
          content: '《塞尔达传说：王国之泪》现已上架，快来体验最新的冒险之旅！',
          type: 'game',
          isRead: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
          link: '/game/6'
        },
        {
          id: 3,
          title: '游戏评测提醒',
          content: '您关注的《艾尔登法环》有了新的评测，快来看看吧！',
          type: 'game',
          isRead: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
          link: '/reviews/1'
        },
        {
          id: 4,
          title: '新的粉丝',
          content: '玩家"暗影刺客"关注了您，快去看看他的主页吧！',
          type: 'social',
          isRead: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          link: '/user/shadow_assassin'
        },
        {
          id: 5,
          title: '评论回复',
          content: '玩家"游戏达人"回复了您的评论："说得太对了，我也这么认为！"',
          type: 'social',
          isRead: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
          link: '/review/2'
        },
        {
          id: 6,
          title: '系统更新',
          content: '次元回廊现已支持游戏视频分享功能，快来分享您的游戏精彩瞬间吧！',
          type: 'system',
          isRead: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
          link: null
        },
        {
          id: 7,
          title: '活动提醒',
          content: '夏日游戏节即将开始，参与活动赢取限定游戏皮肤和道具！',
          type: 'game',
          isRead: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
          link: '/events/summer-fest'
        },
        {
          id: 8,
          title: '好友请求',
          content: '玩家"星空漫步者"向您发送了好友请求，快来看看吧！',
          type: 'social',
          isRead: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 168).toISOString(),
          link: '/friends/requests'
        }
      ]
      
      notifications.value = mockNotifications
    } catch (err) {
      error.value = '获取通知失败'
      console.error('获取通知失败:', err)
    } finally {
      isLoading.value = false
    }
  }
  
  // 标记通知为已读
  const markAsRead = (notificationId) => {
    const notification = notifications.value.find(n => n.id === notificationId)
    if (notification) {
      notification.isRead = true
    }
  }
  
  // 标记所有通知为已读
  const markAllAsRead = () => {
    notifications.value.forEach(notification => {
      notification.isRead = true
    })
  }
  
  // 删除通知
  const deleteNotification = (notificationId) => {
    const index = notifications.value.findIndex(n => n.id === notificationId)
    if (index !== -1) {
      notifications.value.splice(index, 1)
    }
  }
  
  // 添加新通知
  const addNotification = (notification) => {
    notifications.value.unshift({
      id: Date.now(),
      isRead: false,
      createdAt: new Date().toISOString(),
      ...notification
    })
  }
  
  // 清空所有通知
  const clearAllNotifications = () => {
    notifications.value = []
  }
  
  // 格式化时间
  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now - date
    
    // 小于1分钟
    if (diff < 1000 * 60) {
      return '刚刚'
    }
    
    // 小于1小时
    if (diff < 1000 * 60 * 60) {
      return `${Math.floor(diff / (1000 * 60))}分钟前`
    }
    
    // 小于1天
    if (diff < 1000 * 60 * 60 * 24) {
      return `${Math.floor(diff / (1000 * 60 * 60))}小时前`
    }
    
    // 小于7天
    if (diff < 1000 * 60 * 60 * 24 * 7) {
      return `${Math.floor(diff / (1000 * 60 * 60 * 24))}天前`
    }
    
    // 超过7天，显示具体日期
    return date.toLocaleDateString()
  }
  
  return {
    // 状态
    notifications,
    isLoading,
    error,
    
    // 计算属性
    unreadCount,
    systemNotifications,
    gameNotifications,
    socialNotifications,
    
    // 方法
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification,
    clearAllNotifications,
    formatTime
  }
})