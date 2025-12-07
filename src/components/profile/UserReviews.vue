<template>
  <div class="reviews-container">
    <h2>我的评论</h2>
    <div v-if="isLoading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载评论中...</p>
    </div>
    <div v-else-if="userReviews.length === 0" class="empty-state">
      <div class="empty-icon">💬</div>
      <h3>还没有发表任何评论</h3>
      <p>参与游戏讨论，分享您的观点吧！</p>
    </div>
    <div v-else class="reviews-list">
      <div 
        v-for="review in userReviews" 
        :key="review.id" 
        class="review-item"
        @click="handleClick(review)"
      >
        <div class="review-header">
          <div class="review-target">
            <span v-if="review.type === 'game'">游戏: </span>
            <span v-else-if="review.type === 'post'">帖子: </span>
            <span class="target-title">{{ review.targetTitle }}</span>
          </div>
          <div class="review-date">{{ formatDate(review.createdAt) }}</div>
        </div>
        <div class="review-content">{{ review.content }}</div>
        <div class="review-stats">
          <span class="stat-item">👍 {{ review.likes }}</span>
          <span class="stat-item">💬 {{ review.replies }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useForumStore } from '@/stores/forumStore'
import { useGameStore } from '@/stores/gameStore'

export default {
  name: 'UserReviews',
  setup() {
    const userStore = useUserStore()
    const forumStore = useForumStore()
    const gameStore = useGameStore()
    const isLoading = ref(true)
    const userReviews = ref([])

    const loadUserReviews = async () => {
      try {
        if (!userStore.user?.id) {
          userReviews.value = []
          return
        }
        
        isLoading.value = true
        const userId = userStore.user.id
        
        if (forumStore.posts.length === 0) {
          await forumStore.fetchPosts()
        }
        
        const allPosts = forumStore.posts || []
        const userComments = []
        
        allPosts.forEach(post => {
          if (post.comments && post.comments.length > 0) {
            const commentsByUser = post.comments.filter(comment => {
              return comment.author && comment.author.id === userId
            })
            commentsByUser.forEach(comment => {
              userComments.push({
                ...comment,
                type: 'post',
                targetTitle: post.title,
                postId: post.id
              })
            })
          }
        })
        
        if (userStore.user?.reviews) {
          userStore.user.reviews.forEach(review => {
            if (review.userId === userId) {
              const game = gameStore.games.find(g => g.id === review.gameId)
              userComments.push({
                id: review.id || `game-review-${review.gameId}-${Math.random().toString(36).substr(2, 9)}`,
                postId: review.gameId,
                postTitle: game?.title || '未知游戏',
                content: review.content,
                createdAt: review.createdAt,
                likes: review.likes || 0,
                replies: review.replies || 0,
                type: 'game',
                targetTitle: game?.title || '未知游戏'
              })
            }
          })
        }
        
        userReviews.value = userComments
      } catch (error) {
        console.error('加载用户评论失败:', error)
        userReviews.value = []
      } finally {
        isLoading.value = false
      }
    }

    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    }

    const handleClick = (review) => {
      if (review.type === 'post') {
        console.log('View post', review.postId)
      } else {
        console.log('View game detail', review.postId)
      }
    }

    onMounted(() => {
      loadUserReviews()
    })

    return {
      isLoading,
      userReviews,
      formatDate,
      handleClick
    }
  }
}
</script>

<style scoped>
.reviews-container {
  width: 100%;
}

.loading-container, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top: 4px solid #4a9eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.review-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: background 0.3s;
}

.review-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.review-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
}

.review-target {
  color: #4a9eff;
  font-weight: 500;
}

.target-title {
  color: white;
  margin-left: 5px;
}

.review-date {
  color: rgba(255, 255, 255, 0.5);
}

.review-content {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 10px;
  line-height: 1.5;
}

.review-stats {
  display: flex;
  gap: 20px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
}
</style>
