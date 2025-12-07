<template>
  <div class="posts-container">
    <h2>我的帖子</h2>
    <div class="posts-actions">
      <button class="btn-primary" @click="createPost">发新帖</button>
    </div>
    <div v-if="isLoading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载帖子中...</p>
    </div>
    <div v-else-if="userPosts.length === 0" class="empty-state">
      <div class="empty-icon">📝</div>
      <h3>还没有发布任何帖子</h3>
      <p>分享您的游戏心得，与其他玩家交流吧！</p>
      <button class="btn-primary" @click="createPost">发布第一篇帖子</button>
    </div>
    <div v-else class="posts-list">
      <div 
        v-for="post in userPosts" 
        :key="post.id" 
        class="post-item"
        @click="viewPost(post.id)"
      >
        <div class="post-header">
          <h3 class="post-title">{{ post.title }}</h3>
          <div class="post-date">{{ formatDate(post.createdAt) }}</div>
        </div>
        <div class="post-content">{{ post.content.substring(0, 150) }}...</div>
        <div class="post-stats">
          <span class="stat-item">👁️ {{ post.views }}</span>
          <span class="stat-item">💬 {{ post.comments }}</span>
          <span class="stat-item">👍 {{ post.likes }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useForumStore } from '@/stores/forumStore'

export default {
  name: 'UserPosts',
  setup() {
    const userStore = useUserStore()
    const forumStore = useForumStore()
    const isLoading = ref(true)
    const userPosts = ref([])

    const loadUserPosts = async () => {
      try {
        if (!userStore.user?.id) {
          userPosts.value = []
          return
        }
        
        isLoading.value = true
        const userId = userStore.user.id
        
        if (forumStore.posts.length === 0) {
          await forumStore.fetchPosts()
        }
        
        const allPosts = forumStore.posts || []
        
        userPosts.value = allPosts.filter(post => {
          return post.author && post.author.id === userId
        })
      } catch (error) {
        console.error('加载用户帖子失败:', error)
        userPosts.value = []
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

    const createPost = () => {
      console.log('Create post')
    }

    const viewPost = (postId) => {
      console.log('View post', postId)
    }

    onMounted(() => {
      loadUserPosts()
    })

    return {
      isLoading,
      userPosts,
      formatDate,
      createPost,
      viewPost
    }
  }
}
</script>

<style scoped>
.posts-container {
  width: 100%;
}

.posts-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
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

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.post-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: background 0.3s;
}

.post-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.post-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.post-title {
  color: white;
  margin: 0;
  font-size: 18px;
}

.post-date {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
}

.post-content {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 15px;
  line-height: 1.5;
}

.post-stats {
  display: flex;
  gap: 20px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
}

.btn-primary {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}
</style>
