<template>
  <div class="game-reviews">
    <!-- 评分统计 -->
    <div class="rating-summary">
      <div class="overall-rating">
        <div class="rating-score">{{ overallScore }}</div>
        <div class="rating-stars">
          <span 
            v-for="star in 5" 
            :key="star"
            class="star"
            :class="{ filled: star <= Math.floor(overallScore) }"
          >
            {{ star <= Math.floor(overallScore) ? '★' : '☆' }}
          </span>
        </div>
        <div class="rating-count">{{ reviews.length }} 条评论</div>
      </div>
      
      <div class="rating-distribution">
        <div class="distribution-title">评分分布</div>
        <div v-for="(count, index) in ratingCounts" :key="index" class="distribution-row">
          <span class="star-count">{{ 5 - index }}星</span>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: getPercentage(count) + '%' }"
            ></div>
          </div>
          <span class="bar-count">{{ count }}</span>
        </div>
      </div>
    </div>

    <!-- 筛选和排序 -->
    <div class="reviews-controls">
      <div class="filter-section">
        <label>筛选:</label>
        <select v-model="ratingFilter" class="filter-select">
          <option value="all">全部评分</option>
          <option value="5">5星</option>
          <option value="4">4星</option>
          <option value="3">3星</option>
          <option value="2">2星</option>
          <option value="1">1星</option>
        </select>
      </div>
      
      <div class="sort-section">
        <label>排序:</label>
        <select v-model="sortBy" class="sort-select">
          <option value="newest">最新</option>
          <option value="helpful">最有帮助</option>
          <option value="highest">评分最高</option>
          <option value="lowest">评分最低</option>
        </select>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="reviews-list">
      <div 
        v-for="review in filteredAndSortedReviews" 
        :key="review.id" 
        class="review-item"
      >
        <div class="review-header">
          <div class="user-info">
            <span class="user-avatar">{{ review.user.avatar }}</span>
            <div class="user-details">
              <div class="user-name">{{ review.user.name }}</div>
              <div v-if="review.user.badge" class="user-badge">{{ review.user.badge }}</div>
            </div>
          </div>
          
          <div class="review-meta">
            <div class="review-rating">
              <span 
                v-for="star in 5" 
                :key="star"
                class="rating-star"
                :class="{ filled: star <= review.rating }"
              >
                {{ star <= review.rating ? '★' : '☆' }}
              </span>
            </div>
            <div class="review-date">{{ formatDate(review.date) }}</div>
          </div>
        </div>
        
        <h3 class="review-title">{{ review.title }}</h3>
        <div class="review-content">{{ review.content }}</div>
        
        <!-- 游戏体验标签 -->
        <div class="experience-tags" v-if="review.tags.length > 0">
          <span v-for="tag in review.tags" :key="tag" class="experience-tag">{{ tag }}</span>
        </div>
        
        <!-- 评论互动 -->
        <div class="review-actions">
          <button 
            class="action-btn helpful-btn" 
            :class="{ active: review.isHelpful }"
            @click="toggleHelpful(review)"
          >
            <span class="action-icon">👍</span>
            <span>{{ review.helpfulCount }}</span>
          </button>
          
          <button class="action-btn reply-btn" @click="toggleReply(review)">
            <span class="action-icon">💬</span>
            <span>回复</span>
          </button>
        </div>
        
        <!-- 回复输入框 -->
        <div v-if="review.showReply" class="reply-section">
          <textarea 
            v-model="review.replyText" 
            placeholder="写下你的回复..."
            class="reply-input"
            rows="3"
          ></textarea>
          <div class="reply-actions">
            <button class="cancel-reply-btn" @click="cancelReply(review)">取消</button>
            <button class="submit-reply-btn" @click="submitReply(review)">提交回复</button>
          </div>
        </div>
        
        <!-- 回复列表 -->
        <div class="replies-list" v-if="review.replies.length > 0">
          <div v-for="reply in review.replies" :key="reply.id" class="reply-item">
            <div class="reply-header">
              <span class="reply-avatar">{{ reply.user.avatar }}</span>
              <span class="reply-name">{{ reply.user.name }}</span>
              <span class="reply-time">{{ formatRelativeTime(reply.time) }}</span>
            </div>
            <div class="reply-content">{{ reply.content }}</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 写评论按钮 -->
    <button class="write-review-btn" @click="showReviewModal = true">
      <span class="btn-icon">⭐</span>
      <span>写下你的评论</span>
    </button>

    <!-- 写评论模态框 -->
    <div class="modal" v-if="showReviewModal" @click.self="closeReviewModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>写评论</h3>
          <button class="close-btn" @click="closeReviewModal">&times;</button>
        </div>
        
        <div class="modal-body">
          <!-- 评分选择 -->
          <div class="rating-selector">
            <label>你的评分:</label>
            <div class="stars-container">
              <span 
                v-for="star in 5" 
                :key="star"
                class="star-select"
                :class="{ selected: newReview.rating >= star }"
                @click="newReview.rating = star"
                :title="star + '星'"
              >
                ★
              </span>
            </div>
          </div>
          
          <!-- 标题输入 -->
          <input 
            type="text" 
            v-model="newReview.title" 
            placeholder="添加评论标题..."
            class="review-title-input"
          >
          
          <!-- 内容输入 -->
          <textarea 
            v-model="newReview.content" 
            placeholder="分享你的游戏体验..."
            class="review-content-input"
            rows="10"
          ></textarea>
          
          <!-- 体验标签 -->
          <div class="experience-tags-selection">
            <label>选择体验标签:</label>
            <div class="tag-options">
              <button 
                v-for="tag in availableTags" 
                :key="tag"
                class="tag-option"
                :class="{ selected: newReview.tags.includes(tag) }"
                @click="toggleTag(tag)"
              >
                {{ tag }}
              </button>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeReviewModal">取消</button>
          <button class="submit-btn" @click="submitReview">发布评论</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, inject } from 'vue'
import { useUserStore } from '@/stores/userStore'

export default {
    name: 'GameReviews',
    props: {
      gameId: {
        type: String,
        default: ''
      },
      gameName: {
        type: String,
        default: '游戏'
      }
    },
    setup(props) {
      // 注入全局通知方法
      const showNotification = inject('showNotification')
      
      // 获取用户存储
      const userStore = useUserStore()
    
    // 响应式数据
    const ratingFilter = ref('all')
    const sortBy = ref('newest')
    const showReviewModal = ref(false)
    
    // 模拟评论数据
    const reviews = ref([
      {
        id: 1,
        user: {
          name: '游戏玩家小明',
          avatar: '🐱',
          badge: '资深玩家'
        },
        rating: 5,
        title: '这款游戏太精彩了！',
        content: '游戏画面精美，剧情扣人心弦，玩法丰富多样。已经连续玩了几十个小时，一点都不觉得厌倦。强烈推荐给所有喜欢这类游戏的玩家！',
        date: new Date('2024-01-15'),
        helpfulCount: 128,
        isHelpful: false,
        tags: ['画面精美', '剧情丰富', '耐玩性高'],
        replies: [
          {
            id: 101,
            user: { name: '游戏爱好者', avatar: '🐶' },
            content: '完全同意！这是今年玩过的最好的游戏之一。',
            time: Date.now() - 3600000 * 12
          }
        ],
        showReply: false,
        replyText: ''
      },
      {
        id: 2,
        user: {
          name: '电竞解说',
          avatar: '🐵',
          badge: '专业评测'
        },
        rating: 4,
        title: '优秀的作品，但还有提升空间',
        content: '游戏整体表现出色，战斗系统设计合理，音效也很震撼。不过在某些场景的优化上还需要改进，期待后续更新能够解决这些问题。',
        date: new Date('2024-01-10'),
        helpfulCount: 86,
        isHelpful: true,
        tags: ['战斗系统', '音效出色', '优化待提升'],
        replies: [],
        showReply: false,
        replyText: ''
      },
      {
        id: 3,
        user: {
          name: '新玩家小李',
          avatar: '🐰'
        },
        rating: 3,
        title: '对新手不太友好',
        content: '作为一名新玩家，我觉得游戏的入门门槛有点高。教程不够详细，很多机制需要自己摸索。希望官方能推出更友好的新手引导。',
        date: new Date('2024-01-05'),
        helpfulCount: 42,
        isHelpful: false,
        tags: ['入门难', '教程不完善'],
        replies: [],
        showReply: false,
        replyText: ''
      }
    ])
    
    // 新评论表单数据
    const newReview = ref({
      rating: 0,
      title: '',
      content: '',
      tags: []
    })
    
    // 可用的体验标签
    const availableTags = [
      '画面精美', '剧情丰富', '耐玩性高', '战斗系统', '音效出色',
      '优化待提升', '入门难', '教程不完善', '联机体验好', '性价比高',
      '世界观棒', '角色设计', '音乐动听', '操作流畅', '内容充实'
    ]
    
    // 计算属性
    const overallScore = computed(() => {
      if (reviews.value.length === 0) return 0
      const sum = reviews.value.reduce((acc, review) => acc + review.rating, 0)
      return (sum / reviews.value.length).toFixed(1)
    })
    
    const ratingCounts = computed(() => {
      const counts = [0, 0, 0, 0, 0]
      reviews.value.forEach(review => {
        counts[5 - review.rating]++
      })
      return counts
    })
    
    const filteredReviews = computed(() => {
      if (ratingFilter.value === 'all') {
        return reviews.value
      }
      return reviews.value.filter(review => review.rating === parseInt(ratingFilter.value))
    })
    
    const filteredAndSortedReviews = computed(() => {
      const sorted = [...filteredReviews.value]
      
      switch (sortBy.value) {
        case 'newest':
          return sorted.sort((a, b) => new Date(b.date) - new Date(a.date))
        case 'helpful':
          return sorted.sort((a, b) => b.helpfulCount - a.helpfulCount)
        case 'highest':
          return sorted.sort((a, b) => b.rating - a.rating)
        case 'lowest':
          return sorted.sort((a, b) => a.rating - b.rating)
        default:
          return sorted
      }
    })
    
    // 方法
    const getPercentage = (count) => {
      if (reviews.value.length === 0) return 0
      return Math.round((count / reviews.value.length) * 100)
    }
    
    const formatDate = (date) => {
      if (typeof date === 'string') {
        date = new Date(date)
      }
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }
    
    const formatRelativeTime = (timestamp) => {
      const now = Date.now()
      const diff = now - timestamp
      
      if (diff < 60000) { // 小于1分钟
        return '刚刚'
      } else if (diff < 3600000) { // 小于1小时
        return `${Math.floor(diff / 60000)} 分钟前`
      } else if (diff < 86400000) { // 小于1天
        return `${Math.floor(diff / 3600000)} 小时前`
      } else {
        return `${Math.floor(diff / 86400000)} 天前`
      }
    }
    
    const toggleHelpful = (review) => {
      review.isHelpful = !review.isHelpful
      review.helpfulCount += review.isHelpful ? 1 : -1
      showNotification?.(`${review.isHelpful ? '已标记为有帮助' : '已取消标记'}`, 'success', 2000)
    }
    
    const toggleReply = (review) => {
      // 先关闭所有其他回复框
      reviews.value.forEach(r => {
        if (r.id !== review.id) {
          r.showReply = false
        }
      })
      review.showReply = !review.showReply
    }
    
    const cancelReply = (review) => {
      review.showReply = false
      review.replyText = ''
    }
    
    const submitReply = (review) => {
      if (!review.replyText.trim()) {
        showNotification?.('回复内容不能为空', 'error', 2000)
        return
      }
      
      const newReply = {
        id: Date.now(),
        user: {
          name: '当前用户', // 实际应用中应该从登录状态获取
          avatar: '👤'
        },
        content: review.replyText,
        time: Date.now()
      }
      
      review.replies.push(newReply)
      review.replyText = ''
      review.showReply = false
      
      showNotification?.('回复成功！', 'success', 2000)
    }
    
    const toggleTag = (tag) => {
      const index = newReview.value.tags.indexOf(tag)
      if (index > -1) {
        newReview.value.tags.splice(index, 1)
      } else {
        newReview.value.tags.push(tag)
      }
    }
    
    const submitReview = () => {
      // 验证表单
      if (newReview.value.rating === 0) {
        showNotification?.('请选择评分', 'error', 2000)
        return
      }
      
      if (!newReview.value.title.trim()) {
        showNotification?.('请输入评论标题', 'error', 2000)
        return
      }
      
      if (!newReview.value.content.trim()) {
        showNotification?.('请输入评论内容', 'error', 2000)
        return
      }
      
      // 检查用户是否已登录
      if (!userStore.isLoggedIn) {
        showNotification?.('请先登录后再发表评论', 'warning', 2000)
        return
      }
      
      // 保存评分到用户存储
      userStore.addGameRating(props.gameId, newReview.value.rating)
      
      // 创建新评论
      const newReviewItem = {
        id: reviews.value.length + 1,
        user: {
          name: userStore.user.username,
          avatar: userStore.user.avatar,
          badge: userStore.user.badges.length > 0 ? userStore.user.badges[0] : ''
        },
        rating: newReview.value.rating,
        title: newReview.value.title,
        content: newReview.value.content,
        date: new Date(),
        helpfulCount: 0,
        isHelpful: false,
        tags: [...newReview.value.tags],
        replies: [],
        showReply: false,
        replyText: ''
      }
      
      // 添加到评论列表
      reviews.value.unshift(newReviewItem)
      
      // 添加评论到用户列表
      userStore.addReview(newReviewItem.id)
      
      // 增加用户经验值
      userStore.addExperience(10)
      
      // 重置表单
      newReview.value = {
        rating: 0,
        title: '',
        content: '',
        tags: []
      }
      
      // 关闭模态框
      showReviewModal.value = false
      
      // 显示成功通知
      showNotification?.('评论发布成功！获得10经验值', 'success', 3000)
    }
    
    const closeReviewModal = () => {
      showReviewModal.value = false
      // 重置表单
      newReview.value = {
        rating: 0,
        title: '',
        content: '',
        tags: []
      }
    }
    
    return {
      reviews,
      ratingFilter,
      sortBy,
      showReviewModal,
      newReview,
      availableTags,
      overallScore,
      ratingCounts,
      filteredAndSortedReviews,
      getPercentage,
      formatDate,
      formatRelativeTime,
      toggleHelpful,
      toggleReply,
      cancelReply,
      submitReply,
      toggleTag,
      submitReview,
      closeReviewModal
    }
  }
}
</script>

<style scoped>
.game-reviews {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

/* 评分统计 */
.rating-summary {
  display: flex;
  gap: 40px;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.overall-rating {
  text-align: center;
  min-width: 150px;
}

.rating-score {
  font-size: 48px;
  font-weight: 700;
  color: #f59e0b;
  line-height: 1;
  margin-bottom: 8px;
}

.rating-stars {
  margin-bottom: 8px;
}

.star {
  font-size: 20px;
  color: #444444;
  margin: 0 2px;
}

.star.filled {
  color: #f59e0b;
}

.rating-count {
  color: #999999;
  font-size: 14px;
}

.rating-distribution {
  flex: 1;
}

.distribution-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 12px;
}

.distribution-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.star-count {
  width: 40px;
  color: #cccccc;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  margin: 0 12px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.bar-count {
  width: 30px;
  text-align: right;
  color: #999999;
}

/* 筛选和排序 */
.reviews-controls {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.filter-section,
.sort-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-section label,
.sort-section label {
  color: #ffffff;
  font-size: 14px;
}

.filter-select,
.sort-select {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}

/* 评论列表 */
.reviews-list {
  margin-bottom: 24px;
}

.review-item {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.review-item:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  color: #ffffff;
  font-weight: 500;
}

.user-badge {
  background: #667eea;
  color: white;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 10px;
  display: inline-block;
  align-self: flex-start;
}

.review-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.review-rating .rating-star {
  font-size: 16px;
  color: #444444;
}

.review-rating .rating-star.filled {
  color: #f59e0b;
}

.review-date {
  color: #999999;
  font-size: 12px;
}

.review-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 12px 0;
}

.review-content {
  color: #cccccc;
  line-height: 1.6;
  margin-bottom: 16px;
}

.experience-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.experience-tag {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
}

.review-actions {
  display: flex;
  gap: 16px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #cccccc;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.action-btn.active {
  background: rgba(102, 126, 234, 0.2);
  color: #667eea;
  border-color: #667eea;
}

.action-icon {
  font-size: 16px;
}

/* 回复部分 */
.reply-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.reply-input {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 12px;
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-reply-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.cancel-reply-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.submit-reply-btn {
  background: #667eea;
  border: none;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.submit-reply-btn:hover {
  background: #5b6ee1;
}

/* 回复列表 */
.replies-list {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.reply-item {
  background: rgba(255, 255, 255, 0.02);
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.reply-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.reply-name {
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
}

.reply-time {
  color: #999999;
  font-size: 12px;
}

.reply-content {
  color: #cccccc;
  font-size: 14px;
  line-height: 1.5;
}

/* 写评论按钮 */
.write-review-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  width: 100%;
}

.write-review-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* 模态框样式 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #1a1a1a;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h3 {
  margin: 0;
  color: #ffffff;
  font-size: 20px;
}

.close-btn {
  background: none;
  border: none;
  color: #ffffff;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.modal-body {
  padding: 24px;
}

/* 评分选择器 */
.rating-selector {
  margin-bottom: 20px;
}

.rating-selector label {
  display: block;
  color: #ffffff;
  font-size: 16px;
  margin-bottom: 12px;
}

.stars-container {
  display: flex;
  gap: 8px;
}

.star-select {
  font-size: 32px;
  color: #444444;
  cursor: pointer;
  transition: all 0.2s ease;
}

.star-select:hover,
.star-select.selected {
  color: #f59e0b;
  transform: scale(1.1);
}

/* 表单输入 */
.review-title-input {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #ffffff;
  font-size: 16px;
  margin-bottom: 16px;
}

.review-content-input {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  resize: vertical;
  min-height: 200px;
  margin-bottom: 20px;
}

/* 标签选择 */
.experience-tags-selection {
  margin-bottom: 20px;
}

.experience-tags-selection label {
  display: block;
  color: #ffffff;
  font-size: 16px;
  margin-bottom: 12px;
}

.tag-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-option {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #cccccc;
  padding: 6px 12px;
  border-radius: 16px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.tag-option:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.tag-option.selected {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  border-color: #f59e0b;
}

/* 模态框底部按钮 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.submit-btn {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  border: none;
  color: white;
  padding: 10px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .game-reviews {
    padding: 16px;
  }
  
  .rating-summary {
    flex-direction: column;
    gap: 24px;
    align-items: center;
  }
  
  .reviews-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .review-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .review-meta {
    align-items: flex-start;
  }
}
</style>