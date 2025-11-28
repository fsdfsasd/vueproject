<template>
  <div class="post-card">
    <div class="post-header">
      <div class="user-info">
        <div class="avatar" :style="{ backgroundColor: post.user.avatarBg }">{{ post.user.avatar }}</div>
        <div class="user-details">
          <div class="username">{{ post.user.username }}</div>
          <div class="user-badge">{{ post.user.badge }}</div>
        </div>
      </div>
      <div class="post-actions">
        <button class="more-btn" @click="handleMoreClick">...</button>
      </div>
    </div>
    
    <div class="post-content">
      <p class="post-text">{{ post.content.text }}</p>
      <div class="post-image" v-if="post.content.image">
        <div 
          class="content-image-placeholder" 
          :style="{ 
            height: `${post.content.image.height}px`, 
            backgroundColor: post.content.image.bgColor,
            color: post.content.image.iconColor
          }"
        >
          {{ post.content.image.icon }}
        </div>
      </div>
    </div>
    
    <div class="post-footer">
      <div class="post-actions-bar">
        <button class="action-btn like" @click="handleLike" :class="{ liked: isLiked }">
          <span class="action-icon">👍</span>
          <span class="action-text">{{ currentStats.likes }}</span>
        </button>
        <button class="action-btn comment" @click="handleComment">
          <span class="action-icon">💬</span>
          <span class="action-text">{{ currentStats.comments }}</span>
        </button>
        <button class="action-btn share" @click="handleShare">
          <span class="action-icon">🔗</span>
          <span class="action-text">分享</span>
        </button>
        <button class="action-btn collect" @click="handleCollect" :class="{ collected: isCollected }">
          <span class="action-icon">⭐</span>
          <span class="action-text">收藏</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { inject } from 'vue'

export default {
  name: 'PostCard',
  props: {
    post: {
      type: Object,
      required: true
    }
  },
  setup(props) {
    // 注入全局通知方法
    const showNotification = inject('showNotification')
    
    // 本地状态
    const isLiked = ref(false)
    const isCollected = ref(false)
    const likeCount = ref(props.post.stats.likes)
    
    // 计算属性
    const currentStats = computed(() => ({
      likes: likeCount.value,
      comments: props.post.stats.comments
    }))
    
    // 方法
    const handleLike = () => {
      isLiked.value = !isLiked.value
      likeCount.value += isLiked.value ? 1 : -1
      showNotification?.(`${isLiked.value ? '点赞成功' : '取消点赞'}`, 'success', 2000)
    }
    
    const handleComment = () => {
      showNotification?.('评论功能开发中...', 'info', 2000)
    }
    
    const handleShare = () => {
      if (navigator.share) {
        navigator.share({
          title: '分享帖子',
          text: props.post.content.text,
          url: window.location.href
        }).catch(err => {
          console.error('分享失败:', err)
        })
      } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href)
          .then(() => {
            showNotification?.('链接已复制到剪贴板', 'success', 2000)
          })
          .catch(err => {
            console.error('复制失败:', err)
            showNotification?.('复制失败，请手动复制', 'error', 2000)
          })
      }
    }
    
    const handleCollect = () => {
      isCollected.value = !isCollected.value
      showNotification?.(`${isCollected.value ? '收藏成功' : '取消收藏'}`, 'success', 2000)
    }
    
    const handleMoreClick = () => {
      showNotification?.('更多选项开发中...', 'info', 2000)
    }
    
    return {
      isLiked,
      isCollected,
      currentStats,
      handleLike,
      handleComment,
      handleShare,
      handleCollect,
      handleMoreClick
    }
  }
}
</script>

<style scoped>
.post-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  transition: all 0.15s ease; /* 减少过渡时间 */
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.1);
  /* Edge浏览器优化 */
  -ms-transform: translateZ(0);
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
  will-change: transform; /* GPU加速 */
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden; /* 优化渲染性能 */
  -webkit-perspective: 1000;
  perspective: 1000;
}

.post-card:hover {
  transform: translateY(-3px) translateZ(0); /* 添加GPU加速 */
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  /* Edge浏览器优化 */
  -ms-transform: translateY(-3px) translateZ(0);
  -webkit-transform: translateY(-3px) translateZ(0);
}

.post-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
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

.content-image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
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
  transition: color 0.05s;
}

.action-btn:hover {
  color: #4a9eff;
}

.action-btn.liked {
  color: #ff4757;
}

.action-btn.collected {
  color: #ffa502;
}

.action-icon {
  font-size: 16px;
}
</style>