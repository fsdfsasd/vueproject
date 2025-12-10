<template>
  <div class="creator-center">
    <div class="header">
      <h1>🎨 创作者中心</h1>
      <p>发挥你的创意，分享你的游戏世界</p>
    </div>
    
    <div class="stats-overview">
      <div class="stat-card">
        <h3>发布文章</h3>
        <p class="stat-value">{{ userStats.posts }}</p>
      </div>
      <div class="stat-card">
        <h3>总阅读量</h3>
        <p class="stat-value">{{ userStats.views }}</p>
      </div>
      <div class="stat-card">
        <h3>收获点赞</h3>
        <p class="stat-value">{{ userStats.likes }}</p>
      </div>
      <div class="stat-card">
        <h3>粉丝数量</h3>
        <p class="stat-value">{{ userStats.followers }}</p>
      </div>
    </div>

    <div class="actions">
      <button class="action-btn primary" @click="handleCreatePost">
        <span class="icon">✍️</span>
        发布新文章
      </button>
      <button class="action-btn">
        <span class="icon">📊</span>
        数据分析
      </button>
      <button class="action-btn">
        <span class="icon">⚙️</span>
        创作设置
      </button>
    </div>

    <div class="recent-drafts" v-if="drafts.length > 0">
      <h2>最近草稿</h2>
      <div class="draft-list">
        <div v-for="draft in drafts" :key="draft.id" class="draft-item">
          <div class="draft-info">
            <h4>{{ draft.title }}</h4>
            <span class="draft-time">{{ draft.updatedAt }}</span>
          </div>
          <button class="edit-btn">编辑</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'CreatorCenter',
  setup() {
    const router = useRouter()
    const userStats = ref({
      posts: 0,
      views: 0,
      likes: 0,
      followers: 0
    })

    const drafts = ref([])

    const handleCreatePost = () => {
      // Logic to open create post modal or navigate to editor
      console.log('Create post clicked')
      // Assuming there is a global event bus or store action, 
      // or we can just navigate to a create page if it exists.
      // For now, let's just log.
    }

    onMounted(() => {
      // Mock data fetching
      setTimeout(() => {
        userStats.value = {
          posts: 12,
          views: '1.5k',
          likes: 340,
          followers: 89
        }
        
        drafts.value = [
          { id: 1, title: '关于新游戏的构想', updatedAt: '2小时前' },
          { id: 2, title: '未命名的攻略草稿', updatedAt: '1天前' }
        ]
      }, 500)
    })

    return {
      userStats,
      drafts,
      handleCreatePost
    }
  }
}
</script>

<style scoped>
.creator-center {
  padding: 30px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: 100vh;
  color: var(--color-text-primary);
}

.header {
  margin-bottom: 40px;
  text-align: center;
}

.header h1 {
  font-size: 32px;
  margin-bottom: 10px;
  background: linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header p {
  color: var(--color-text-secondary);
  font-size: 18px;
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  background-color: var(--color-bg-card);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  text-align: center;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-card h3 {
  color: var(--color-text-secondary);
  font-size: 14px;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  color: var(--color-text-primary);
}

.actions {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 30px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid var(--color-border);
  background-color: var(--color-bg-card);
  color: var(--color-text-primary);
  transition: all 0.2s;
}

.action-btn:hover {
  transform: translateY(-2px);
  background-color: var(--color-bg-hover);
}

.action-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  color: white;
}

.action-btn.primary:hover {
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.icon {
  font-size: 20px;
}

.recent-drafts {
  margin-top: 40px;
}

.recent-drafts h2 {
  font-size: 20px;
  margin-bottom: 20px;
  color: var(--color-text-primary);
}

.draft-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.draft-item {
  background-color: var(--color-bg-card);
  padding: 16px;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.draft-info h4 {
  margin: 0 0 4px;
  color: var(--color-text-primary);
}

.draft-time {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.edit-btn {
  padding: 6px 16px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: transparent;
  color: var(--color-text-primary);
  cursor: pointer;
  transition: all 0.2s;
}

.edit-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
</style>
