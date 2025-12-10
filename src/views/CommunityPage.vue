<template>
  <div class="community-page" :style="{ '--theme-color': themeColor }">
    <div class="community-header">
      <div class="header-content">
        <div class="community-icon">{{ icon }}</div>
        <div class="community-info">
          <h1>{{ communityName }}</h1>
          <p>欢迎来到 {{ communityName }} 社区讨论区</p>
          <div class="community-stats">
            <span>👥 成员: 1.2w</span>
            <span>📝 帖子: 3.5k</span>
          </div>
        </div>
        <button class="join-btn">加入社区</button>
      </div>
    </div>

    <div class="content-wrapper">
      <div class="main-feed">
          <div class="feed-tabs">
            <button class="tab active">热门</button>
            <button class="tab">最新</button>
            <button class="tab">精华</button>
          </div>
          
          <div class="posts-list" v-if="posts.length > 0">
            <PostCard 
              v-for="post in posts" 
              :key="post.id" 
              :post="post" 
            />
          </div>
          
          <div class="empty-feed" v-else>
            <div class="placeholder-icon">📭</div>
            <p>暂时还没有新帖子</p>
            <button class="create-post-btn">发布第一条帖子</button>
          </div>
        </div>
      
      <div class="sidebar">
        <div class="sidebar-card">
          <h3>关于社区</h3>
          <p>这是 {{ communityName }} 的官方社区，大家可以在这里交流心得、分享攻略。</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PostCard from '@/components/PostCard.vue'

export default {
  name: 'CommunityPage',
  components: {
    PostCard
  },
  setup() {
    const route = useRoute()
    const communityName = computed(() => route.params.name || '未知社区')
    
    // Simple mapping for icons and colors based on name
    const communityConfig = computed(() => {
      const name = communityName.value
      if (name === 'Steam') return { icon: '🔥', color: '#1b2838' }
      if (name === 'PC游戏') return { icon: '🎮', color: '#8b5cf6' }
      if (name === 'CS2') return { icon: '🔫', color: '#ff6b6b' }
      if (name === '英雄联盟') return { icon: '⚔️', color: '#597da3' }
      return { icon: '💬', color: '#3b82f6' }
    })
    
    const posts = ref([])
    
    // Mock data generation
    const generateMockPosts = () => {
      return [
        {
          id: 1,
          user: {
            username: '社区达人',
            avatar: '社',
            badge: '活跃用户',
            avatarBg: '#3b82f6'
          },
          content: {
            text: `欢迎来到 ${communityName.value} 社区！这里是大家交流心得的地方。`,
            image: null
          },
          tags: [communityName.value, '新人报到'],
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          stats: {
            likes: 12,
            comments: 5,
            shares: 2
          }
        },
        {
          id: 2,
          user: {
            username: '游戏高手',
            avatar: '游',
            badge: '大神',
            avatarBg: '#ef4444'
          },
          content: {
            text: '分享一个刚才发现的小技巧，真的很有用！',
            image: null
          },
          tags: ['技巧', '分享'],
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
          stats: {
            likes: 45,
            comments: 12,
            shares: 8
          }
        }
      ]
    }
    
    onMounted(() => {
      posts.value = generateMockPosts()
    })

    return {
      communityName,
      icon: computed(() => communityConfig.value.icon),
      themeColor: computed(() => communityConfig.value.color),
      posts
    }
  }
}
</script>

<style scoped>
.community-page {
  min-height: 100vh;
  background-color: var(--color-bg-secondary);
}

.community-header {
  background: linear-gradient(to bottom, var(--theme-color), #1a1a1a);
  padding: 60px 0 30px;
  color: white;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 24px;
}

.community-icon {
  font-size: 64px;
  background: rgba(255, 255, 255, 0.1);
  width: 100px;
  height: 100px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
}

.community-info h1 {
  font-size: 32px;
  margin-bottom: 8px;
  font-weight: 700;
}

.community-info p {
  opacity: 0.8;
  margin-bottom: 12px;
}

.community-stats {
  display: flex;
  gap: 16px;
  font-size: 14px;
  opacity: 0.7;
}

.join-btn {
  margin-left: auto;
  padding: 10px 24px;
  background: white;
  color: var(--theme-color);
  border: none;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s;
}

.join-btn:hover {
  transform: scale(1.05);
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 20px;
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 24px;
}

.main-feed {
  background: var(--color-bg-card);
  border-radius: 12px;
  min-height: 500px;
  padding: 20px;
}

.feed-tabs {
  display: flex;
  gap: 20px;
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 16px;
  margin-bottom: 20px;
}

.tab {
  background: none;
  border: none;
  color: var(--color-text-secondary);
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 6px;
}

.tab.active {
  color: var(--color-text-primary);
  background-color: var(--color-bg-hover);
}

.empty-feed {
  text-align: center;
  padding: 60px 0;
  color: var(--color-text-secondary);
}

.placeholder-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.create-post-btn {
  margin-top: 20px;
  padding: 10px 20px;
  background-color: var(--theme-color);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.sidebar-card {
  background: var(--color-bg-card);
  padding: 20px;
  border-radius: 12px;
}

.sidebar-card h3 {
  margin-bottom: 12px;
  font-size: 18px;
  color: var(--color-text-primary);
}

.sidebar-card p {
  color: var(--color-text-secondary);
  line-height: 1.5;
}

@media (max-width: 768px) {
  .content-wrapper {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    text-align: center;
  }
  
  .join-btn {
    margin: 20px auto 0;
  }
}
</style>
