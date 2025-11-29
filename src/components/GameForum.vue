<template>
  <div class="game-forum">
    <div class="forum-header">
      <h2 class="forum-title">{{ gameTitle }} 讨论区</h2>
      <button class="create-post-btn" @click="showCreatePostModal = true">
        <span class="btn-icon">📝</span>
        <span>发布新帖子</span>
      </button>
    </div>

    <!-- 论坛分类标签 -->
    <div class="forum-tabs">
      <button 
        v-for="tab in forumTabs" 
        :key="tab.id"
        class="tab-btn"
        :class="{ active: activeTab === tab.id }"
        @click="switchTab(tab.id)"
      >
        {{ tab.name }}
        <span v-if="tab.count > 0" class="tab-count">({{ tab.count }})</span>
      </button>
    </div>

    <!-- 帖子列表 -->
    <div class="posts-container">
      <div v-for="post in filteredPosts" :key="post.id" class="forum-post">
        <div class="post-votes">
          <button class="vote-btn upvote" @click="handleVote(post, 'up')">
            <span class="vote-icon">{{ post.userVote === 'up' ? '👍' : '👍🏻' }}</span>
          </button>
          <span class="vote-count">{{ post.votes }}</span>
          <button class="vote-btn downvote" @click="handleVote(post, 'down')">
            <span class="vote-icon">{{ post.userVote === 'down' ? '👎' : '👎🏻' }}</span>
          </button>
        </div>
        
        <div class="post-content">
          <h3 class="post-title" @click="viewPost(post.id)">{{ post.title }}</h3>
          <div class="post-excerpt" v-html="post.content.substring(0, 150) + (post.content.length > 150 ? '...' : '')"></div>
          
          <div class="post-meta">
            <div class="post-author">
              <span class="author-avatar">{{ post.author.avatar }}</span>
              <span class="author-name">{{ post.author.name }}</span>
              <span v-if="post.author.badge" class="author-badge">{{ post.author.badge }}</span>
            </div>
            
            <div class="post-stats">
              <span class="stat-item">
                <span class="stat-icon">💬</span>
                {{ post.comments }} 回复
              </span>
              <span class="stat-item">
                <span class="stat-icon">👁️</span>
                {{ post.views }} 浏览
              </span>
              <span class="post-time">{{ formatTime(post.createdAt) }}</span>
            </div>
          </div>
        </div>
        
        <div class="post-tags">
          <span v-for="tag in post.tags" :key="tag" class="post-tag">{{ tag }}</span>
        </div>
      </div>
    </div>

    <!-- 分页控件 -->
    <div class="pagination">
      <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--">上一页</button>
      <span class="page-info">{{ currentPage }} / {{ totalPages }}</span>
      <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++">下一页</button>
    </div>

    <!-- 创建帖子模态框 -->
    <div class="modal" v-if="showCreatePostModal" @click.self="closeCreatePostModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>发布新帖子</h3>
          <button class="close-btn" @click="closeCreatePostModal">&times;</button>
        </div>
        
        <div class="modal-body">
          <input 
            type="text" 
            v-model="newPost.title" 
            placeholder="输入帖子标题..."
            class="post-title-input"
          >
          
          <RichTextEditor 
            v-model="newPost.content" 
            placeholder="分享你的想法、攻略或问题..."
            class="post-content-input"
          />
          
          <div class="post-tags-input">
            <input 
              type="text" 
              v-model="newTagInput" 
              placeholder="添加标签 (回车确认)"
              @keyup.enter.prevent="addTag"
              class="tag-input"
            >
            <div class="tags-preview">
              <span v-for="tag in newPost.tags" :key="tag" class="preview-tag">
                {{ tag }}
                <button @click="removeTag(tag)" class="remove-tag-btn">×</button>
              </span>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeCreatePostModal">取消</button>
          <button class="submit-btn" @click="submitPost">发布帖子</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, inject } from 'vue'
import { useRouter } from 'vue-router'
import RichTextEditor from './RichTextEditor.vue'

export default {
  name: 'GameForum',
  components: {
    RichTextEditor
  },
  props: {
    gameTitle: {
      type: String,
      default: '游戏'
    }
  },
  setup(props) {
    // 注入全局通知方法
    const router = useRouter()
    const showNotification = inject('showNotification')
    
    // 响应式数据
    const activeTab = ref('all')
    const currentPage = ref(1)
    const showCreatePostModal = ref(false)
    
    // 论坛分类标签
    const forumTabs = ref([
      { id: 'all', name: '全部', count: 0 },
      { id: 'guides', name: '攻略', count: 0 },
      { id: 'discussion', name: '讨论', count: 0 },
      { id: 'news', name: '资讯', count: 0 },
      { id: 'media', name: '截图/视频', count: 0 },
      { id: 'help', name: '求助', count: 0 }
    ])
    
    // 模拟帖子数据
    const posts = ref([
      {
        id: 1,
        title: '新手攻略：如何快速提升等级和装备',
        content: '在本攻略中，我将分享一些快速提升等级和获取优质装备的心得。首先，完成每日任务是获取经验值的最佳途径...',
        author: {
          name: '游戏达人小王',
          avatar: '🐱',
          badge: '攻略作者'
        },
        votes: 128,
        comments: 36,
        views: 1254,
        tags: ['攻略', '新手', '等级'],
        userVote: null,
        createdAt: Date.now() - 3600000 * 2
      },
      {
        id: 2,
        title: '最新更新内容分析与评价',
        content: '最新的游戏更新带来了许多新内容，包括新地图、新武器和平衡性调整。让我们来分析一下这些变化对游戏体验的影响...',
        author: {
          name: '电竞解说老张',
          avatar: '🐶',
          badge: '专业评测'
        },
        votes: 95,
        comments: 42,
        views: 987,
        tags: ['更新', '分析', '讨论'],
        userVote: 'up',
        createdAt: Date.now() - 3600000 * 5
      },
      {
        id: 3,
        title: '分享我在游戏中遇到的BUG',
        content: '昨天在使用狙击手角色时，发现在特定地图的某个位置会出现隐形墙，导致无法正常移动。希望开发团队能够关注并修复这个问题...',
        author: {
          name: '玩家小李',
          avatar: '🐰',
          badge: ''
        },
        votes: 42,
        comments: 23,
        views: 567,
        tags: ['BUG', '反馈', '求助'],
        userVote: null,
        createdAt: Date.now() - 3600000 * 24
      },
      {
        id: 4,
        title: '精彩游戏瞬间分享！',
        content: '刚刚完成了一个难以置信的五杀！分享一下我的操作和装备搭配，希望对大家有所帮助...',
        author: {
          name: '竞技玩家小刘',
          avatar: '🐵',
          badge: 'MVP选手'
        },
        votes: 256,
        comments: 78,
        views: 2345,
        tags: ['精彩瞬间', '技巧', '分享'],
        userVote: 'up',
        createdAt: Date.now() - 3600000 * 48
      }
    ])
    
    // 新帖子表单数据
    const newPost = ref({
      title: '',
      content: '',
      tags: []
    })
    const newTagInput = ref('')
    
    // 计算属性
    const filteredPosts = computed(() => {
      if (activeTab.value === 'all') {
        return posts.value
      }
      
      // 根据标签过滤帖子
      const tagMap = {
        'guides': ['攻略', '技巧', '指南'],
        'discussion': ['讨论', '分析', '评价'],
        'news': ['更新', '资讯', '新闻'],
        'media': ['截图', '视频', '分享'],
        'help': ['求助', '问题', 'BUG']
      }
      
      return posts.value.filter(post => 
        post.tags.some(tag => tagMap[activeTab.value].includes(tag))
      )
    })
    
    const totalPages = computed(() => Math.ceil(filteredPosts.value.length / 10))
    
    // 方法
    const switchTab = (tabId) => {
      activeTab.value = tabId
      currentPage.value = 1
    }
    
    const handleVote = (post, type) => {
      // 处理点赞/踩
      if (post.userVote === type) {
        // 取消投票
        post.votes += type === 'up' ? -1 : 1
        post.userVote = null
      } else {
        // 新投票或切换投票
        if (post.userVote) {
          // 取消之前的投票
          post.votes += post.userVote === 'up' ? -1 : 1
        }
        // 添加新投票
        post.votes += type === 'up' ? 1 : -1
        post.userVote = type
      }
      
      showNotification?.(`${type === 'up' ? '点赞' : '点踩'}${post.userVote === type ? '成功' : '已取消'}`, 'success', 2000)
    }
    
    const formatTime = (timestamp) => {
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
    
    const addTag = () => {
      if (newTagInput.value && !newPost.value.tags.includes(newTagInput.value)) {
        newPost.value.tags.push(newTagInput.value)
        newTagInput.value = ''
      }
    }
    
    const removeTag = (tag) => {
      const index = newPost.value.tags.indexOf(tag)
      if (index > -1) {
        newPost.value.tags.splice(index, 1)
      }
    }
    
    const submitPost = () => {
      // 验证表单
      if (!newPost.value.title.trim()) {
        showNotification?.('请输入帖子标题', 'error', 2000)
        return
      }
      
      if (!newPost.value.content.trim()) {
        showNotification?.('请输入帖子内容', 'error', 2000)
        return
      }
      
      // 创建新帖子
      const newPostItem = {
        id: posts.value.length + 1,
        title: newPost.value.title,
        content: newPost.value.content,
        author: {
          name: '当前用户', // 实际应用中应该从登录状态获取
          avatar: '👤',
          badge: ''
        },
        votes: 0,
        comments: 0,
        views: 0,
        tags: [...newPost.value.tags],
        userVote: null,
        createdAt: Date.now()
      }
      
      // 添加到帖子列表
      posts.value.unshift(newPostItem)
      
      // 重置表单
      newPost.value = {
        title: '',
        content: '',
        tags: []
      }
      newTagInput.value = ''
      
      // 关闭模态框
      showCreatePostModal.value = false
      
      // 显示成功通知
      showNotification?.('帖子发布成功！', 'success', 3000)
    }
    
    const closeCreatePostModal = () => {
      showCreatePostModal.value = false
      // 重置表单
      newPost.value = {
        title: '',
        content: '',
        tags: []
      }
      newTagInput.value = ''
    }
    
    const viewPost = (postId) => {
        // 跳转到帖子详情页
        router.push(`/post/${postId}`)
        showNotification?.(`正在跳转到帖子 #${postId} 的详情页`, 'info', 2000)
      }
    
    return {
      activeTab,
      currentPage,
      totalPages,
      forumTabs,
      posts,
      filteredPosts,
      showCreatePostModal,
      newPost,
      newTagInput,
      switchTab,
      handleVote,
      formatTime,
      addTag,
      removeTag,
      submitPost,
      closeCreatePostModal,
      viewPost
    }
  }
}
</script>

<style scoped>
.game-forum {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
}

.forum-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.forum-title {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
}

.create-post-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.create-post-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* 论坛分类标签 */
.forum-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  overflow-x: auto;
  padding-bottom: 8px;
  scrollbar-width: thin;
}

.forum-tabs::-webkit-scrollbar {
  height: 4px;
}

.forum-tabs::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
}

.tab-btn {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tab-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.2);
}

.tab-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
}

.tab-count {
  font-size: 12px;
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: 10px;
}

/* 帖子列表 */
.posts-container {
  margin-bottom: 24px;
}

.forum-post {
  display: flex;
  gap: 16px;
  padding: 16px;
  margin-bottom: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.forum-post:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.post-votes {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 40px;
}

.vote-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  transition: all 0.2s ease;
  border-radius: 4px;
}

.vote-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.vote-icon {
  font-size: 18px;
}

.vote-count {
  font-weight: 700;
  color: #ffffff;
  font-size: 16px;
}

.post-content {
  flex: 1;
}

.post-title {
      font-size: 18px;
      font-weight: 600;
      color: #ffffff;
      margin: 0 0 8px 0;
      cursor: pointer;
      transition: color 0.3s ease;
    }
    
    .post-title:hover {
      color: #667eea;
    }

.post-excerpt {
  color: #cccccc;
  margin: 0 0 12px 0;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

/* 富文本内容样式 */
.post-excerpt :deep(p) {
  margin-bottom: 8px;
}

.post-excerpt :deep(h1),
.post-excerpt :deep(h2),
.post-excerpt :deep(h3),
.post-excerpt :deep(h4),
.post-excerpt :deep(h5),
.post-excerpt :deep(h6) {
  margin: 8px 0 4px;
  font-weight: 600;
}

.post-excerpt :deep(ul),
.post-excerpt :deep(ol) {
  margin: 8px 0;
  padding-left: 20px;
}

.post-excerpt :deep(li) {
  margin-bottom: 4px;
}

.post-excerpt :deep(blockquote) {
  border-left: 3px solid rgba(102, 126, 234, 0.5);
  padding-left: 12px;
  margin: 8px 0;
  font-style: italic;
}

.post-excerpt :deep(code) {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
}

.post-excerpt :deep(pre) {
  background: rgba(255, 255, 255, 0.1);
  padding: 8px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 8px 0;
}

.post-excerpt :deep(a) {
  color: #667eea;
  text-decoration: underline;
}

.post-excerpt :deep(img) {
  max-width: 100%;
  height: auto;
  margin: 8px 0;
  border-radius: 4px;
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.post-author {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.author-name {
  color: #ffffff;
  font-weight: 500;
}

.author-badge {
  background: #667eea;
  color: white;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 10px;
}

.post-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #999999;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-icon {
  font-size: 14px;
}

.post-time {
  color: #666666;
}

.post-tags {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 100px;
}

.post-tag {
  background: rgba(102, 126, 234, 0.2);
  color: #667eea;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  text-align: center;
}

/* 分页控件 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
}

.page-btn {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.page-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #ffffff;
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

.post-title-input {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #ffffff;
  font-size: 16px;
  margin-bottom: 16px;
}

.post-content-input {
  margin-bottom: 16px;
  width: 100%;
}

.post-tags-input {
  margin-bottom: 16px;
}

.tag-input {
  width: 100%;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #ffffff;
  font-size: 14px;
  margin-bottom: 12px;
}

.tags-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preview-tag {
  background: rgba(102, 126, 234, 0.2);
  color: #667eea;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.remove-tag-btn {
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  padding: 0;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
}

.remove-tag-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .game-forum {
    padding: 16px;
  }
  
  .forum-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .forum-title {
    text-align: center;
  }
  
  .forum-post {
    flex-direction: column;
    gap: 12px;
  }
  
  .post-votes {
    flex-direction: row;
    justify-content: flex-start;
  }
  
  .post-tags {
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .post-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>