<template>
  <div class="post-card" @click="goToPostDetail">
    <div class="post-header">
      <div class="user-info">
        <div class="avatar" :style="{ backgroundColor: post.user.avatarBg }">{{ post.user.avatar }}</div>
        <div class="user-details">
          <div class="username">{{ post.user.username }}</div>
          <div class="user-badge">{{ post.user.badge }}</div>
          <div class="post-time">{{ formatTime(post.timestamp) }}</div>
        </div>
      </div>
      <div class="post-actions" @click.stop>
        <button class="more-btn" @click="handleMoreClick">...</button>
      </div>
    </div>
    
    <div class="post-content">
      <p class="post-text">{{ post.content.text }}</p>
      <div class="post-image" v-if="post.content.image">
        <div 
          v-if="!post.content.image.imageUrl"
          class="content-image-placeholder" 
          :style="{ 
            height: `${post.content.image.height}px`, 
            backgroundColor: post.content.image.bgColor,
            color: post.content.image.iconColor
          }"
        >
          {{ post.content.image.icon }}
        </div>
        <img 
          v-else
          :src="convertToLocalImage(post.content.image.imageUrl)" 
          alt="帖子图片"
          class="content-image"
        />
      </div>
      
      <!-- 标签 -->
      <div class="post-tags" v-if="post.tags && post.tags.length > 0">
        <span 
          v-for="(tag, index) in post.tags" 
          :key="index"
          class="tag"
        >
          #{{ tag }}
        </span>
      </div>
    </div>
    
    <div class="post-footer">
      <div class="post-stats">
        <span class="stat-item">{{ post.stats.likes }} 赞</span>
        <span class="stat-item">{{ post.stats.comments }} 评论</span>
        <span class="stat-item">{{ post.stats.shares || 0 }} 分享</span>
      </div>
      
      <div class="post-actions-bar" @click.stop>
        <button class="action-btn like" @click="handleLike" :class="{ liked: isLiked, animating: isLikeAnimating }">
          <span class="action-icon">{{ isLiked ? '👍' : '👍' }}</span>
          <span class="action-text">{{ isLiked ? '已赞' : '点赞' }}</span>
          <div class="like-animation" v-if="isLikeAnimating">
            <div class="heart">❤️</div>
          </div>
        </button>
        <button class="action-btn comment" @click="handleComment">
          <span class="action-icon">💬</span>
          <span class="action-text">评论</span>
        </button>
        <button class="action-btn share" @click="handleShare" :class="{ shared: isShared }">
          <span class="action-icon">{{ isShared ? '✓' : '🔗' }}</span>
          <span class="action-text">{{ isShared ? '已分享' : '分享' }}</span>
        </button>
        <button class="action-btn collect" @click="handleCollect" :class="{ collected: isCollected }">
          <span class="action-icon">⭐</span>
          <span class="action-text">{{ isCollected ? '已收藏' : '收藏' }}</span>
        </button>
      </div>
      
      <!-- 评论预览 -->
      <div class="comment-preview" v-if="post.comments && post.comments.length > 0">
        <div 
          v-for="(comment, index) in post.comments.slice(0, 2)" 
          :key="index"
          class="preview-comment"
        >
          <span class="comment-user">{{ comment.user.username }}:</span>
          <span class="comment-text">{{ comment.text }}</span>
        </div>
        <button class="view-all-comments" @click="goToPostDetail">
          查看全部 {{ post.comments.length }} 条评论
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { inject } from 'vue'
import { convertToLocalImage } from '@/utils/imageManager'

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
    const isShared = ref(false)
    const isLikeAnimating = ref(false)
    const likeCount = ref(props.post.stats.likes)
    
    // 计算属性
    const currentStats = computed(() => ({
      likes: likeCount.value,
      comments: props.post.stats.comments,
      shares: props.post.stats.shares || 0
    }))
    
    // 格式化时间
    const formatTime = (timestamp) => {
      if (!timestamp) return ''
      
      const date = new Date(timestamp)
      const now = new Date()
      const diff = now - date
      
      // 小于1分钟
      if (diff < 60000) {
        return '刚刚'
      }
      
      // 小于1小时
      if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000)
        return `${minutes}分钟前`
      }
      
      // 小于24小时
      if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000)
        return `${hours}小时前`
      }
      
      // 小于7天
      if (diff < 604800000) {
        const days = Math.floor(diff / 86400000)
        return `${days}天前`
      }
      
      // 超过7天，显示具体日期
      return date.toLocaleDateString()
    }
    
    // 方法
    const handleLike = () => {
      isLiked.value = !isLiked.value
      likeCount.value += isLiked.value ? 1 : -1
      
      // 添加点赞动画
      if (isLiked.value) {
        isLikeAnimating.value = true
        setTimeout(() => {
          isLikeAnimating.value = false
        }, 1000)
        showNotification?.('点赞成功', 'success', 2000)
      } else {
        showNotification?.('取消点赞', 'info', 2000)
      }
    }
    
    const handleComment = () => {
      // 这里可以打开评论模态框或跳转到评论页面
      showNotification?.('评论功能开发中...', 'info', 2000)
    }
    
    const handleShare = () => {
      if (isShared.value) {
        showNotification?.('已经分享过了', 'info', 2000)
        return
      }
      
      if (navigator.share) {
        navigator.share({
          title: `分享帖子 - ${props.post.user.username}`,
          text: props.post.content.text,
          url: window.location.href
        }).then(() => {
          isShared.value = true
          showNotification?.('分享成功', 'success', 2000)
        }).catch(err => {
          console.error('分享失败:', err)
          // 用户取消分享不显示错误
          if (err.name !== 'AbortError') {
            showNotification?.('分享失败', 'error', 2000)
          }
        })
      } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href)
          .then(() => {
            isShared.value = true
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
    
    const handleViewAllComments = () => {
      // 跳转到帖子详情页
      showNotification?.('查看全部评论功能开发中...', 'info', 2000)
    }
    
    // 跳转到帖子详情页
    const goToPostDetail = () => {
      window.location.href = `/post-detail/${props.post.id}`
    }
    
    return {
      isLiked,
      isCollected,
      isShared,
      isLikeAnimating,
      currentStats,
      formatTime,
      handleLike,
      handleComment,
      handleShare,
      handleCollect,
      handleMoreClick,
      handleViewAllComments,
      goToPostDetail,
      convertToLocalImage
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
  transition: all 0.15s ease;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.1);
  /* Edge浏览器优化 */
  -ms-transform: translateZ(0);
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
  will-change: transform;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  -webkit-perspective: 1000;
  perspective: 1000;
}

.post-card:hover {
  transform: translateY(-3px) translateZ(0);
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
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
  color: #6b7280;
  background: rgba(107, 114, 128, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  display: inline-block;
  width: fit-content;
}

.post-time {
  font-size: 12px;
  color: #9ca3af;
}

.post-actions {
  display: flex;
  align-items: center;
}

.more-btn {
  background: none;
  border: none;
  font-size: 16px;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.more-btn:hover {
  background: rgba(107, 114, 128, 0.1);
  color: #111827;
}

.post-content {
  margin-bottom: 16px;
}

.post-text {
  font-size: 15px;
  line-height: 1.5;
  color: #111827;
  margin-bottom: 12px;
}

.post-image {
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
}

.content-image-placeholder {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
}

.content-image {
  width: 100%;
  height: auto;
  object-fit: cover;
  border-radius: 8px;
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.tag {
  font-size: 13px;
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.tag:hover {
  background: rgba(59, 130, 246, 0.2);
}

.post-footer {
  border-top: 1px solid rgba(229, 231, 235, 0.5);
  padding-top: 12px;
}

.post-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
}

.stat-item {
  font-size: 13px;
  color: #6b7280;
}

.post-actions-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.2s;
  position: relative;
  font-size: 13px;
  min-width: 60px;
}

.action-btn:hover {
  background: rgba(107, 114, 128, 0.1);
  color: #111827;
}

.action-btn.liked {
  color: #ef4444;
}

.action-btn.collected {
  color: #f59e0b;
}

.action-btn.shared {
  color: #10b981;
}

.action-icon {
  font-size: 18px;
}

.action-text {
  font-size: 12px;
}

.like-animation {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: none;
}

.heart {
  font-size: 24px;
  animation: heartFloat 1s ease-out forwards;
}

@keyframes heartFloat {
  0% {
    transform: scale(0) translateY(0);
    opacity: 1;
  }
  50% {
    transform: scale(1.2) translateY(-20px);
    opacity: 0.8;
  }
  100% {
    transform: scale(0.8) translateY(-40px);
    opacity: 0;
  }
}

.comment-preview {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(229, 231, 235, 0.3);
}

.preview-comment {
  margin-bottom: 8px;
  font-size: 13px;
  line-height: 1.4;
}

.comment-user {
  font-weight: 500;
  color: #111827;
  margin-right: 4px;
}

.comment-text {
  color: #4b5563;
}

.view-all-comments {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 0;
  margin-top: 8px;
  transition: color 0.2s;
}

.view-all-comments:hover {
  color: #2563eb;
  text-decoration: underline;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .post-card {
    padding: 16px;
    margin-bottom: 12px;
  }
  
  .post-actions-bar {
    gap: 8px;
  }
  
  .action-btn {
    min-width: 50px;
    padding: 6px 8px;
  }
  
  .action-icon {
    font-size: 16px;
  }
  
  .action-text {
    font-size: 11px;
  }
}
</style>