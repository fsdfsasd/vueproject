<template>
  <div class="user-profile">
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
          <div class="stat-value">{{ favoriteGamesCount }}</div>
          <div class="stat-label">收藏游戏</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ userPostsCount }}</div>
          <div class="stat-label">发帖数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ userReviewsCount }}</div>
          <div class="stat-label">评论数</div>
        </div>
      </div>
    </div>
    
    <div class="profile-details">
      <div class="detail-section">
        <h2>基本信息</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">用户名</span>
            <span class="info-value">{{ userStore.user?.username || '未设置' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">邮箱</span>
            <span class="info-value" v-if="canViewSensitiveInfo('email')">
              {{ userStore.user?.email || '未设置' }}
            </span>
            <span class="info-value" v-else>*** (权限不足)</span>
          </div>
          <div class="info-item">
            <span class="info-label">手机号</span>
            <span class="info-value" v-if="canViewSensitiveInfo('phone')">
              {{ formatPhone(userStore.user?.phone) || '未设置' }}
            </span>
            <span class="info-value" v-else>*** (权限不足)</span>
          </div>
          <div class="info-item">
            <span class="info-label">生日</span>
            <span class="info-value">{{ formatDate(userStore.user?.birthday) || '未设置' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">性别</span>
            <span class="info-value">{{ formatGender(userStore.user?.gender) || '未设置' }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">地址</span>
            <span class="info-value">{{ formatAddress(userStore.user?.address) || '未设置' }}</span>
          </div>
        </div>
      </div>
      
      <div class="detail-section">
        <h2>账户安全</h2>
        <div class="security-info">
          <div class="security-item">
            <span class="security-label">登录密码</span>
            <span class="security-value">已设置</span>
            <button class="security-action" @click="$emit('change-password')">修改</button>
          </div>
          <div class="security-item">
            <span class="security-label">手机验证</span>
            <span class="security-value" :class="{ verified: userStore.user?.phone }">
              {{ userStore.user?.phone ? '已验证' : '未验证' }}
            </span>
            <button class="security-action" 
                    @click="$emit('verify-phone')" 
                    v-if="canPerformAction('change_phone')"
                    :disabled="!canPerformAction('change_phone')">
              {{ userStore.user?.phone ? '更换' : '验证' }}
            </button>
            <span class="permission-hint" v-else>您没有修改手机号的权限</span>
          </div>
          <div class="security-item">
            <span class="security-label">邮箱验证</span>
            <span class="security-value" :class="{ verified: userStore.user?.email }">
              {{ userStore.user?.email ? '已验证' : '未验证' }}
            </span>
            <button class="security-action" 
                    @click="$emit('verify-email')" 
                    v-if="canPerformAction('change_email')"
                    :disabled="!canPerformAction('change_email')">
              {{ userStore.user?.email ? '更换' : '验证' }}
            </button>
            <span class="permission-hint" v-else>您没有修改邮箱的权限</span>
          </div>
        </div>
      </div>
      
      <div class="detail-section">
        <h2>游戏偏好</h2>
        <div class="preferences-info">
          <div class="preference-item">
            <span class="preference-label">喜欢的游戏类型</span>
            <span class="preference-value">
              {{ formatGameTypes(userStore.user?.favoriteGameTypes) || '未设置' }}
            </span>
          </div>
          <div class="preference-item">
            <span class="preference-label">游戏平台</span>
            <span class="preference-value">
              {{ formatPlatforms(userStore.user?.platforms) || '未设置' }}
            </span>
          </div>
          <div class="preference-item">
            <span class="preference-label">游戏时间</span>
            <span class="preference-value">
              {{ formatGameTime(userStore.user?.gameTimePreference) || '未设置' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { userCache } from '@/utils/cache.js'
import { hasPermission, isSensitiveAction } from '@/utils/permission.js'

export default {
  name: 'UserProfile',
  emits: ['change-password', 'verify-phone', 'verify-email'],
  setup() {
    const userStore = useUserStore()
    
    // 收藏游戏数量
    const favoriteGamesCount = computed(() => {
      return userStore.user?.favorites?.length || 0
    })
    
    // 用户帖子数量
    const userPostsCount = computed(() => {
      return userStore.user?.posts?.length || 0
    })
    
    // 用户评论数量
    const userReviewsCount = computed(() => {
      return userStore.user?.reviews?.length || 0
    })
    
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
    
    // 格式化手机号
    const formatPhone = (phone) => {
      if (!phone) return ''
      return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
    }
    
    // 格式化性别
    const formatGender = (gender) => {
      if (!gender) return ''
      const genderMap = {
        'male': '男',
        'female': '女',
        'other': '其他'
      }
      return genderMap[gender] || gender
    }
    
    // 格式化地址
    const formatAddress = (address) => {
      if (!address) return ''
      if (typeof address === 'string') return address
      
      const { province, city, district, detail } = address
      return `${province || ''}${city || ''}${district || ''}${detail || ''}`
    }
    
    // 格式化游戏类型
    const formatGameTypes = (types) => {
      if (!types || !Array.isArray(types) || types.length === 0) return ''
      return types.join('、')
    }
    
    // 格式化游戏平台
    const formatPlatforms = (platforms) => {
      if (!platforms || !Array.isArray(platforms) || platforms.length === 0) return ''
      return platforms.join('、')
    }
    
    // 格式化游戏时间偏好
    const formatGameTime = (timePreference) => {
      if (!timePreference) return ''
      const timeMap = {
        'morning': '上午',
        'afternoon': '下午',
        'evening': '晚上',
        'night': '深夜',
        'weekend': '周末'
      }
      return timeMap[timePreference] || timePreference
    }
    
    // 检查用户是否有权限查看敏感信息
    const canViewSensitiveInfo = (infoType) => {
      if (!userStore.user) return false
      
      // 检查是否为敏感信息
      if (!isSensitiveAction(infoType)) return true
      
      // 使用store中的权限检查方法
      return userStore.hasPermission(userStore.getUserPermissionLevel())
    }
    
    // 检查用户是否有权限执行敏感操作
    const canPerformAction = (actionType) => {
      if (!userStore.user) return false
      
      // 使用store中的权限检查方法
      return userStore.canPerformSensitiveAction(actionType)
    }
    
    // 组件挂载时加载数据
    onMounted(() => {
      // 尝试从缓存获取用户信息
      const cachedUserInfo = userCache.getUserInfo()
      if (cachedUserInfo) {
        userStore.user = cachedUserInfo
      }
      
      // 从store获取最新用户信息
      if (userStore.user) {
        // 更新缓存
        userCache.setUserInfo(userStore.user)
      }
    })
    
    return {
      userStore,
      favoriteGamesCount,
      userPostsCount,
      userReviewsCount,
      formatDate,
      formatPhone,
      formatGender,
      formatAddress,
      formatGameTypes,
      formatPlatforms,
      formatGameTime,
      canViewSensitiveInfo,
      canPerformAction
    }
  }
}
</script>

<style scoped>
.user-profile {
  width: 100%;
}

.profile-header {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 30px;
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

.profile-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 20px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-section h2 {
  color: white;
  margin-bottom: 20px;
  font-size: 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.info-label {
  color: rgba(255, 255, 255, 0.7);
}

.info-value {
  color: white;
  font-weight: 500;
}

.security-info, .preferences-info {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.security-item, .preference-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.security-label, .preference-label {
  color: rgba(255, 255, 255, 0.7);
}

.security-value, .preference-value {
  color: white;
  font-weight: 500;
}

.security-value.verified {
  color: #4caf50;
}

.security-action {
  background: rgba(74, 158, 255, 0.2);
  color: #4a9eff;
  border: 1px solid #4a9eff;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.security-action:hover {
  background: rgba(74, 158, 255, 0.3);
}

.permission-hint {
  color: #ffa726;
  font-size: 12px;
  margin-left: 10px;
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
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .security-item, .preference-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>