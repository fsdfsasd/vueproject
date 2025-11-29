<template>
  <div class="comment-section">
    <div class="comment-header">
      <h3>评论 ({{ comments.length }})</h3>
      <div class="sort-options">
        <button 
          class="sort-btn" 
          :class="{ active: sortBy === 'newest' }"
          @click="sortBy = 'newest'"
        >
          最新
        </button>
        <button 
          class="sort-btn" 
          :class="{ active: sortBy === 'popular' }"
          @click="sortBy = 'popular'"
        >
          热门
        </button>
      </div>
    </div>

    <!-- 发表评论 -->
    <div class="comment-form">
      <div class="user-avatar">{{ currentUser.avatar }}</div>
      <div class="comment-input-container">
        <textarea 
          v-model="newComment"
          placeholder="发表你的看法..."
          class="comment-input"
          rows="3"
          @keydown.ctrl.enter="submitComment"
        ></textarea>
        <div class="comment-actions">
          <div class="comment-tools">
            <button class="tool-btn" @click="insertEmoji">
              <span class="tool-icon">😊</span>
            </button>
            <button class="tool-btn" @click="insertAt">
              <span class="tool-icon">@</span>
            </button>
          </div>
          <button 
            class="submit-btn" 
            @click="submitComment"
            :disabled="!newComment.trim()"
          >
            发表
          </button>
        </div>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="comments-list">
      <div 
        v-for="comment in sortedComments" 
        :key="comment.id"
        class="comment-item"
      >
        <div class="comment-avatar" :style="{ backgroundColor: comment.user.avatarBg }">
          {{ comment.user.avatar }}
        </div>
        <div class="comment-content">
          <div class="comment-meta">
            <span class="comment-username">{{ comment.user.username }}</span>
            <span class="comment-badge">{{ comment.user.badge }}</span>
            <span class="comment-time">{{ formatTime(comment.timestamp) }}</span>
          </div>
          <div class="comment-text">{{ comment.text }}</div>
          <div class="comment-actions">
            <button 
              class="comment-action-btn like"
              @click="likeComment(comment)"
              :class="{ liked: comment.isLiked }"
            >
              <span class="action-icon">👍</span>
              <span class="action-count">{{ comment.likes }}</span>
            </button>
            <button class="comment-action-btn reply" @click="replyToComment(comment)">
              <span class="action-icon">💬</span>
              <span class="action-text">回复</span>
            </button>
          </div>
          
          <!-- 回复列表 -->
          <div v-if="comment.replies && comment.replies.length > 0" class="replies-list">
            <div 
              v-for="reply in comment.replies" 
              :key="reply.id"
              class="reply-item"
            >
              <div class="reply-avatar" :style="{ backgroundColor: reply.user.avatarBg }">
                {{ reply.user.avatar }}
              </div>
              <div class="reply-content">
                <div class="reply-meta">
                  <span class="reply-username">{{ reply.user.username }}</span>
                  <span class="reply-badge">{{ reply.user.badge }}</span>
                  <span class="reply-time">{{ formatTime(reply.timestamp) }}</span>
                </div>
                <div class="reply-text">
                  <span v-if="reply.replyTo" class="reply-to">@{{ reply.replyTo }}</span>
                  {{ reply.text }}
                </div>
                <div class="reply-actions">
                  <button 
                    class="comment-action-btn like"
                    @click="likeComment(reply)"
                    :class="{ liked: reply.isLiked }"
                  >
                    <span class="action-icon">👍</span>
                    <span class="action-count">{{ reply.likes }}</span>
                  </button>
                  <button class="comment-action-btn reply" @click="replyToComment(comment, reply.user.username)">
                    <span class="action-icon">💬</span>
                    <span class="action-text">回复</span>
                  </button>
                </div>
              </div>
            </div>
            
            <!-- 查看更多回复 -->
            <button 
              v-if="comment.replies.length > 2 && !comment.showAllReplies"
              class="view-more-replies"
              @click="comment.showAllReplies = true"
            >
              查看更多回复 ({{ comment.replies.length - 2 }})
            </button>
          </div>
          
          <!-- 回复输入框 -->
          <div v-if="replyingTo === comment.id" class="reply-form">
            <div class="user-avatar">{{ currentUser.avatar }}</div>
            <div class="reply-input-container">
              <textarea 
                v-model="replyText"
                :placeholder="`回复 @${replyTargetUsername}...`"
                class="reply-input"
                rows="2"
                @keydown.ctrl.enter="submitReply"
              ></textarea>
              <div class="reply-actions">
                <button class="cancel-btn" @click="cancelReply">取消</button>
                <button 
                  class="submit-btn" 
                  @click="submitReply"
                  :disabled="!replyText.trim()"
                >
                  回复
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载更多 -->
    <div v-if="hasMoreComments" class="load-more">
      <button class="load-more-btn" @click="loadMoreComments">
        加载更多评论
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed, inject } from 'vue'

export default {
  name: 'CommentSection',
  props: {
    postId: {
      type: String,
      required: true
    },
    initialComments: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    // 注入全局通知方法
    const showNotification = inject('showNotification')
    
    // 当前用户信息
    const currentUser = ref({
      avatar: '我',
      username: '当前用户',
      badge: '普通玩家'
    })
    
    // 评论数据
    const comments = ref([...props.initialComments])
    const sortBy = ref('newest')
    const newComment = ref('')
    const replyingTo = ref(null)
    const replyTargetUsername = ref('')
    const replyText = ref('')
    const hasMoreComments = ref(true)
    
    // 计算属性
    const sortedComments = computed(() => {
      const sorted = [...comments.value]
      
      if (sortBy.value === 'newest') {
        return sorted.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      } else if (sortBy.value === 'popular') {
        return sorted.sort((a, b) => b.likes - a.likes)
      }
      
      return sorted
    })
    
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
    
    // 提交评论
    const submitComment = () => {
      if (!newComment.value.trim()) return
      
      const comment = {
        id: Date.now().toString(),
        user: {
          username: currentUser.value.username,
          avatar: currentUser.value.avatar,
          badge: currentUser.value.badge,
          avatarBg: '#3b82f6'
        },
        text: newComment.value,
        timestamp: new Date(),
        likes: 0,
        isLiked: false,
        replies: []
      }
      
      comments.value.unshift(comment)
      newComment.value = ''
      
      showNotification?.('评论发表成功', 'success', 2000)
    }
    
    // 回复评论
    const replyToComment = (comment, replyToUsername = null) => {
      replyingTo.value = comment.id
      replyTargetUsername.value = replyToUsername || comment.user.username
      replyText.value = replyToUsername ? `@${replyToUsername} ` : ''
    }
    
    // 提交回复
    const submitReply = () => {
      if (!replyText.value.trim()) return
      
      const parentComment = comments.value.find(c => c.id === replyingTo.value)
      if (!parentComment) return
      
      const reply = {
        id: Date.now().toString(),
        user: {
          username: currentUser.value.username,
          avatar: currentUser.value.avatar,
          badge: currentUser.value.badge,
          avatarBg: '#3b82f6'
        },
        text: replyText.value,
        replyTo: replyTargetUsername.value,
        timestamp: new Date(),
        likes: 0,
        isLiked: false
      }
      
      if (!parentComment.replies) {
        parentComment.replies = []
      }
      
      parentComment.replies.unshift(reply)
      cancelReply()
      
      showNotification?.('回复发表成功', 'success', 2000)
    }
    
    // 取消回复
    const cancelReply = () => {
      replyingTo.value = null
      replyTargetUsername.value = ''
      replyText.value = ''
    }
    
    // 点赞评论
    const likeComment = (comment) => {
      comment.isLiked = !comment.isLiked
      comment.likes += comment.isLiked ? 1 : -1
      
      showNotification?.(
        comment.isLiked ? '点赞成功' : '取消点赞', 
        comment.isLiked ? 'success' : 'info', 
        1500
      )
    }
    
    // 插入表情
    const insertEmoji = () => {
      // 这里可以实现表情选择器
      newComment.value += '😊'
    }
    
    // 插入@提及
    const insertAt = () => {
      // 这里可以实现用户选择器
      newComment.value += '@'
    }
    
    // 加载更多评论
    const loadMoreComments = () => {
      // 模拟加载更多评论
      setTimeout(() => {
        // 这里应该从API加载更多评论
        hasMoreComments.value = false
        showNotification?.('已加载全部评论', 'info', 2000)
      }, 1000)
    }
    
    return {
      currentUser,
      comments,
      sortBy,
      newComment,
      replyingTo,
      replyTargetUsername,
      replyText,
      hasMoreComments,
      sortedComments,
      formatTime,
      submitComment,
      replyToComment,
      submitReply,
      cancelReply,
      likeComment,
      insertEmoji,
      insertAt,
      loadMoreComments
    }
  }
}
</script>

<style scoped>
.comment-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  margin-top: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.comment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.comment-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
}

.sort-options {
  display: flex;
  gap: 8px;
}

.sort-btn {
  background: none;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.sort-btn:hover {
  background: rgba(107, 114, 128, 0.1);
}

.sort-btn.active {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.comment-form {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #3b82f6;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.comment-input-container {
  flex: 1;
}

.comment-input {
  width: 100%;
  padding: 12px;
  border: 1px solid rgba(229, 231, 235, 0.5);
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.5;
  resize: vertical;
  min-height: 80px;
  background: rgba(255, 255, 255, 0.05);
  color: #111827;
}

.comment-input:focus {
  outline: none;
  border-color: #3b82f6;
  background: rgba(255, 255, 255, 0.08);
}

.comment-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.comment-tools {
  display: flex;
  gap: 8px;
}

.tool-btn {
  background: none;
  border: none;
  padding: 6px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.tool-btn:hover {
  background: rgba(107, 114, 128, 0.1);
}

.tool-icon {
  font-size: 16px;
}

.submit-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #2563eb;
}

.submit-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  display: flex;
  gap: 12px;
}

.comment-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: white;
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
}

.comment-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.comment-username {
  font-weight: 500;
  font-size: 14px;
  color: #111827;
}

.comment-badge {
  font-size: 12px;
  color: #6b7280;
  background: rgba(107, 114, 128, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.comment-time {
  font-size: 12px;
  color: #9ca3af;
}

.comment-text {
  font-size: 14px;
  line-height: 1.5;
  color: #374151;
  margin-bottom: 8px;
}

.comment-actions {
  display: flex;
  gap: 16px;
}

.comment-action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  padding: 4px 0;
  cursor: pointer;
  color: #6b7280;
  font-size: 13px;
  transition: all 0.2s;
}

.comment-action-btn:hover {
  color: #3b82f6;
}

.comment-action-btn.liked {
  color: #ef4444;
}

.action-icon {
  font-size: 14px;
}

.action-text {
  font-size: 13px;
}

.replies-list {
  margin-top: 12px;
  padding-left: 16px;
  border-left: 2px solid rgba(229, 231, 235, 0.5);
}

.reply-item {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.reply-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: white;
  flex-shrink: 0;
}

.reply-content {
  flex: 1;
}

.reply-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.reply-username {
  font-weight: 500;
  font-size: 13px;
  color: #111827;
}

.reply-badge {
  font-size: 11px;
  color: #6b7280;
  background: rgba(107, 114, 128, 0.1);
  padding: 1px 4px;
  border-radius: 3px;
}

.reply-time {
  font-size: 11px;
  color: #9ca3af;
}

.reply-text {
  font-size: 13px;
  line-height: 1.5;
  color: #374151;
  margin-bottom: 6px;
}

.reply-to {
  color: #3b82f6;
  font-weight: 500;
}

.reply-actions {
  display: flex;
  gap: 12px;
}

.view-more-replies {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 13px;
  cursor: pointer;
  margin-top: 8px;
  padding: 0;
  transition: all 0.2s;
}

.view-more-replies:hover {
  color: #2563eb;
  text-decoration: underline;
}

.reply-form {
  display: flex;
  gap: 10px;
  margin-top: 12px;
}

.reply-input-container {
  flex: 1;
}

.reply-input {
  width: 100%;
  padding: 8px;
  border: 1px solid rgba(229, 231, 235, 0.5);
  border-radius: 6px;
  font-size: 13px;
  line-height: 1.5;
  resize: vertical;
  min-height: 60px;
  background: rgba(255, 255, 255, 0.05);
  color: #111827;
}

.reply-input:focus {
  outline: none;
  border-color: #3b82f6;
  background: rgba(255, 255, 255, 0.08);
}

.reply-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 6px;
}

.cancel-btn {
  background: none;
  color: #6b7280;
  border: 1px solid rgba(107, 114, 128, 0.3);
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn:hover {
  background: rgba(107, 114, 128, 0.1);
}

.load-more {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.load-more-btn {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.load-more-btn:hover {
  background: rgba(59, 130, 246, 0.2);
}
</style>