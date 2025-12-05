<template>
  <div class="post-detail-page">
    <div class="container">
      <!-- 返回按钮 -->
      <button class="back-button" @click="goBack">
        <span class="back-icon">←</span>
        <span>返回</span>
      </button>
      
      <!-- 帖子详情 -->
      <div class="post-detail" v-if="post">
        <div class="post-header">
          <div class="user-info">
            <div class="avatar" :style="{ backgroundColor: post.user.avatarBg }">{{ post.user.avatar }}</div>
            <div class="user-details">
              <div class="username">{{ post.user.username }}</div>
              <div class="user-badge">{{ post.user.badge }}</div>
              <div class="post-time">{{ formatTime(post.timestamp) }}</div>
            </div>
          </div>
          <div class="post-actions">
            <button class="more-btn" @click="handleMoreClick">...</button>
          </div>
        </div>
        
        <div class="post-content">
          <h1 class="post-title">{{ post.content.title || '帖子标题' }}</h1>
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
              :src="post.content.image.imageUrl" 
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
          
          <div class="post-actions-bar">
            <button class="action-btn like" @click="handleLike" :class="{ liked: isLiked }">
              <span class="action-icon">👍</span>
              <span class="action-text">{{ isLiked ? '已赞' : '点赞' }}</span>
            </button>
            <button class="action-btn comment" @click="scrollToComments">
              <span class="action-icon">💬</span>
              <span class="action-text">评论</span>
            </button>
            <button class="action-btn share" @click="handleShare">
              <span class="action-icon">🔗</span>
              <span class="action-text">分享</span>
            </button>
            <button class="action-btn collect" @click="handleCollect" :class="{ collected: isCollected }">
              <span class="action-icon">⭐</span>
              <span class="action-text">{{ isCollected ? '已收藏' : '收藏' }}</span>
            </button>
          </div>
        </div>
      </div>
      
      <!-- 评论区 -->
      <div class="comments-section" ref="commentsSection" v-if="post">
        <CommentSection :post-id="post.id.toString()" :initial-comments="post.comments" />
      </div>
      
      <!-- 加载中状态 -->
      <div class="loading-state" v-else>
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <!-- 错误状态 -->
      <div class="error-state" v-if="error">
        <div class="error-icon">❌</div>
        <p>{{ error }}</p>
        <button class="retry-button" @click="loadPost">重试</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, inject } from 'vue'
import { convertToLocalImage } from '@/utils/imageManager'
import { useRouter, useRoute } from 'vue-router'
import CommentSection from '@/components/CommentSection.vue'

export default {
  name: 'PostDetailView',
  components: {
    CommentSection
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const showNotification = inject('showNotification')
    
    // 状态
    const post = ref(null)
    const error = ref(null)
    const isLiked = ref(false)
    const isCollected = ref(false)
    const likeCount = ref(0)
    const commentsSection = ref(null)
    
    // 模拟帖子数据（实际应用中应该从API获取）
    const mockPosts = [
      {
        id: 1,
        user: {
          username: '游戏达人',
          avatar: '游',
          badge: '高级玩家',
          avatarBg: '#3b82f6'
        },
        content: {
          title: '《艾尔登法环》DLC"黄金树之影"评测',
          text: '刚通关了《艾尔登法环》的DLC"黄金树之影"，新的Boss战设计真是太精彩了！特别是最后的拉塔恩，难度适中但机制很有趣。DLC的整体设计延续了原作的高难度风格，但同时也增加了一些便利性功能，让游戏体验更加友好。新地图的设计非常精美，每个区域都有独特的风格和挑战。新增的武器和法术也很有趣，为游戏增添了更多策略性。大家觉得这个DLC怎么样？',
          image: {
            height: 400,
            bgColor: '#f3f4f6',
            iconColor: '#9ca3af',
            icon: '🎮',
            imageUrl: convertToLocalImage('https://picsum.photos/seed/eldenring/1200/600.jpg')
          }
        },
        tags: ['艾尔登法环', '游戏评测', 'DLC'],
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2小时前
        stats: {
          likes: 42,
          comments: 15,
          shares: 3
        },
        comments: [
          {
            id: 'c1',
            user: {
              username: '魂系爱好者',
              avatar: '魂',
              badge: '普通玩家',
              avatarBg: '#8b5cf6'
            },
            text: '我也在玩！拉塔恩的战斗确实很震撼，特别是二阶段的音乐，太燃了！',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1小时前
            likes: 8,
            isLiked: false,
            replies: [
              {
                id: 'r1',
                user: {
                  username: '新手玩家',
                  avatar: '新',
                  badge: '萌新',
                  avatarBg: '#10b981'
                },
                text: '这个Boss我卡了三天，最后终于过了，成就感爆棚！',
                replyTo: '魂系爱好者',
                timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30分钟前
                likes: 3,
                isLiked: false
              }
            ]
          },
          {
            id: 'c2',
            user: {
              username: '游戏评测师',
              avatar: '评',
              badge: '专业评测',
              avatarBg: '#ef4444'
            },
            text: 'DLC的整体设计确实不错，但我觉得武器平衡性还有待加强，有些武器太强了。',
            timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45分钟前
            likes: 5,
            isLiked: false,
            replies: []
          }
        ]
      },
      {
        id: 2,
        user: {
          username: '策略大师',
          avatar: '策',
          badge: '战术大师',
          avatarBg: '#f59e0b'
        },
        content: {
          title: '《文明6》快速胜利技巧分享',
          text: '分享一个《文明6》快速胜利的技巧：前期专注于科技发展，中期建造大量学院区，后期直接科技胜利。这个方法在神级难度下也很有用，大家可以试试看。具体步骤如下：\n\n1. 开局选择科技优势明显的文明，如韩国或苏格兰\n2. 前期优先建造学院区和研究员\n3. 中期建造大量大学和研究实验室\n4. 后期专注于科技项目，尽快完成太空竞赛\n5. 注意保持适当的军事力量，防止被其他文明攻击\n\n这个策略的核心是科技优势，通过科技领先来弥补其他方面的不足。虽然前期可能会比较艰难，但一旦科技优势建立起来，胜利就只是时间问题了。',
          image: {
            height: 350,
            bgColor: '#f3f4f6',
            iconColor: '#9ca3af',
            icon: '🗺️',
            imageUrl: convertToLocalImage('https://picsum.photos/seed/civilization/1200/600.jpg')
          }
        },
        tags: ['文明6', '游戏攻略', '策略游戏'],
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5小时前
        stats: {
          likes: 28,
          comments: 9,
          shares: 7
        },
        comments: [
          {
            id: 'c3',
            user: {
              username: '文明爱好者',
              avatar: '文',
              badge: '历史爱好者',
              avatarBg: '#06b6d4'
            },
            text: '这个策略确实不错，但我更喜欢文化胜利，感觉更有成就感。',
            timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3小时前
            likes: 4,
            isLiked: false,
            replies: []
          }
        ]
      }
    ]
    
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
    
    // 加载帖子数据
    const loadPost = () => {
      try {
        error.value = null
        
        // 从路由参数获取帖子ID
        const postId = parseInt(route.params.id)
        
        // 查找帖子数据
        const foundPost = mockPosts.find(p => p.id === postId)
        
        if (foundPost) {
          post.value = foundPost
          likeCount.value = foundPost.stats.likes
          document.title = `${foundPost.content.title || '帖子详情'} - 游戏论坛`
        } else {
          error.value = '帖子不存在或已被删除'
        }
      } catch (err) {
        console.error('加载帖子失败:', err)
        error.value = '加载失败，请稍后重试'
      }
    }
    
    // 返回上一页
    const goBack = () => {
      router.back()
    }
    
    // 点赞
    const handleLike = () => {
      isLiked.value = !isLiked.value
      likeCount.value += isLiked.value ? 1 : -1
      
      if (post.value) {
        post.value.stats.likes = likeCount.value
      }
      
      showNotification?.(
        isLiked.value ? '点赞成功' : '取消点赞', 
        isLiked.value ? 'success' : 'info', 
        2000
      )
    }
    
    // 分享
    const handleShare = () => {
      if (navigator.share) {
        navigator.share({
          title: post.value?.content.title || '分享帖子',
          text: post.value?.content.text || '',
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
    
    // 收藏
    const handleCollect = () => {
      isCollected.value = !isCollected.value
      showNotification?.(
        `${isCollected.value ? '收藏成功' : '取消收藏'}`, 
        'success', 
        2000
      )
    }
    
    // 更多选项
    const handleMoreClick = () => {
      showNotification?.('更多选项开发中...', 'info', 2000)
    }
    
    // 滚动到评论区
    const scrollToComments = () => {
      if (commentsSection.value) {
        commentsSection.value.scrollIntoView({ behavior: 'smooth' })
      }
    }
    
    // 组件挂载时加载数据
    onMounted(() => {
      loadPost()
    })
    
    return {
      post,
      error,
      isLiked,
      isCollected,
      commentsSection,
      formatTime,
      goBack,
      handleLike,
      handleShare,
      handleCollect,
      handleMoreClick,
      scrollToComments
    }
  }
}
</script>

<style scoped>
.post-detail-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px 0;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 16px;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 16px;
  cursor: pointer;
  margin-bottom: 20px;
  padding: 8px 0;
  transition: all 0.2s;
}

.back-button:hover {
  color: #2563eb;
}

.back-icon {
  font-size: 18px;
}

.post-detail {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.post-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}

.user-badge {
  font-size: 13px;
  color: #6b7280;
  background: rgba(107, 114, 128, 0.1);
  padding: 3px 8px;
  border-radius: 4px;
  display: inline-block;
  width: fit-content;
}

.post-time {
  font-size: 13px;
  color: #9ca3af;
}

.post-actions {
  display: flex;
  align-items: center;
}

.more-btn {
  background: none;
  border: none;
  font-size: 18px;
  color: #6b7280;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  transition: all 0.2s;
}

.more-btn:hover {
  background: rgba(107, 114, 128, 0.1);
  color: #111827;
}

.post-content {
  margin-bottom: 24px;
}

.post-title {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 16px;
  line-height: 1.3;
}

.post-text {
  font-size: 16px;
  line-height: 1.7;
  color: #374151;
  margin-bottom: 20px;
  white-space: pre-wrap;
}

.post-image {
  margin-bottom: 20px;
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
  margin-bottom: 20px;
}

.tag {
  font-size: 14px;
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.tag:hover {
  background: rgba(59, 130, 246, 0.2);
}

.post-footer {
  border-top: 1px solid rgba(229, 231, 235, 0.5);
  padding-top: 16px;
}

.post-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
}

.stat-item {
  font-size: 14px;
  color: #6b7280;
}

.post-actions-bar {
  display: flex;
  justify-content: space-between;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: #6b7280;
  font-size: 15px;
}

.action-btn:hover {
  background: rgba(107, 114, 128, 0.1);
}

.action-btn.liked {
  color: #ef4444;
}

.action-btn.collected {
  color: #f59e0b;
}

.action-icon {
  font-size: 18px;
}

.action-text {
  font-size: 14px;
}

.comments-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #6b7280;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(107, 114, 128, 0.2);
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #ef4444;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.retry-button {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  margin-top: 16px;
  transition: all 0.2s;
}

.retry-button:hover {
  background: #2563eb;
}

/* 点赞动画 */
@keyframes likeAnimation {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.action-btn.like.liked .action-icon {
  animation: likeAnimation 0.3s ease;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .container {
    padding: 0 12px;
  }
  
  .post-detail {
    padding: 20px;
  }
  
  .post-title {
    font-size: 20px;
  }
  
  .post-text {
    font-size: 15px;
  }
  
  .post-actions-bar {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .action-btn {
    padding: 8px 12px;
    font-size: 14px;
  }
}
</style>