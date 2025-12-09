<template>
  <div class="post-detail">
    <div class="back-button" @click="$router.go(-1)">
      <span class="back-icon">←</span>
      <span>返回</span>
    </div>
    
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <div v-else-if="post" class="post-container">
      <div class="post-header">
        <h1 class="post-title">{{ post.title }}</h1>
        <div class="post-meta">
          <div class="post-author">
            <span class="author-avatar">{{ post.author.avatar }}</span>
            <span class="author-name">{{ post.author.name }}</span>
            <span v-if="post.author.badge" class="author-badge">{{ post.author.badge }}</span>
          </div>
          <div class="post-stats">
            <span class="post-time">{{ formatTime(post.createdAt) }}</span>
            <span class="stat-item">
              <span class="stat-icon">👁️</span>
              {{ post.views }} 浏览
            </span>
          </div>
        </div>
      </div>
      
      <div class="post-tags">
        <span v-for="tag in post.tags" :key="tag" class="post-tag">{{ tag }}</span>
      </div>
      
      <div class="post-content" v-html="processedContent"></div>
      
      <div class="post-actions">
        <button class="action-btn vote-btn" @click="handleVote('up')">
          <span class="vote-icon">{{ post.userVote === 'up' ? '👍' : '👍🏻' }}</span>
          <span>{{ post.votes }}</span>
        </button>
        <button class="action-btn vote-btn" @click="handleVote('down')">
          <span class="vote-icon">{{ post.userVote === 'down' ? '👎' : '👎🏻' }}</span>
        </button>
        <button class="action-btn" @click="showReplyForm = !showReplyForm">
          <span class="action-icon">💬</span>
          <span>回复</span>
        </button>
        <button class="action-btn" @click="handleShare">
          <span class="action-icon">🔗</span>
          <span>分享</span>
        </button>
      </div>
      
      <!-- 回复表单 -->
      <div v-if="showReplyForm" class="reply-form">
        <RichTextEditor 
          v-model="replyContent" 
          placeholder="写下你的回复..."
          class="reply-editor"
        />
        <div class="reply-form-actions">
          <button class="cancel-btn" @click="cancelReply">取消</button>
          <button class="submit-btn" @click="submitReply">发布回复</button>
        </div>
      </div>
      
      <!-- 回复列表 -->
      <div class="replies-section">
        <h3 class="replies-title">全部回复 ({{ replies.length }})</h3>
        
        <div v-if="replies.length === 0" class="no-replies">
          暂无回复，快来发表第一个回复吧！
        </div>
        
        <div v-else class="replies-list">
          <div v-for="reply in replies" :key="reply.id" class="reply-item">
            <div class="reply-header">
              <span class="reply-avatar">{{ reply.author.avatar }}</span>
              <div class="reply-author-info">
                <span class="reply-name">{{ reply.author.name }}</span>
                <span v-if="reply.author.badge" class="reply-badge">{{ reply.author.badge }}</span>
              </div>
              <span class="reply-time">{{ formatTime(reply.createdAt) }}</span>
            </div>
            <div class="reply-content" v-html="reply.content"></div>
            <div class="reply-actions">
              <button class="reply-action-btn" @click="handleReplyVote(reply, 'up')">
                <span class="vote-icon">{{ reply.userVote === 'up' ? '👍' : '👍🏻' }}</span>
                <span>{{ reply.votes }}</span>
              </button>
              <button class="reply-action-btn" @click="handleReplyVote(reply, 'down')">
                <span class="vote-icon">{{ reply.userVote === 'down' ? '👎' : '👎🏻' }}</span>
              </button>
              <button class="reply-action-btn" @click="toggleNestedReplyForm(reply.id)">
                <span class="action-icon">💬</span>
                <span>回复</span>
              </button>
            </div>
            
            <!-- 嵌套回复表单 -->
            <div v-if="activeNestedReplyForm === reply.id" class="nested-reply-form">
              <RichTextEditor 
                v-model="nestedReplyContent" 
                placeholder="写下你的回复..."
                class="nested-reply-editor"
              />
              <div class="nested-reply-actions">
                <button class="cancel-btn" @click="cancelNestedReply">取消</button>
                <button class="submit-btn" @click="submitNestedReply(reply.id)">发布回复</button>
              </div>
            </div>
            
            <!-- 嵌套回复列表 -->
            <div v-if="reply.nestedReplies && reply.nestedReplies.length > 0" class="nested-replies">
              <div v-for="nestedReply in reply.nestedReplies" :key="nestedReply.id" class="nested-reply-item">
                <div class="nested-reply-header">
                  <span class="nested-reply-avatar">{{ nestedReply.author.avatar }}</span>
                  <div class="nested-reply-author-info">
                    <span class="nested-reply-name">{{ nestedReply.author.name }}</span>
                    <span v-if="nestedReply.author.badge" class="nested-reply-badge">{{ nestedReply.author.badge }}</span>
                  </div>
                  <span class="nested-reply-time">{{ formatTime(nestedReply.createdAt) }}</span>
                </div>
                <div class="nested-reply-content" v-html="nestedReply.content"></div>
                <div class="nested-reply-actions">
                  <button class="nested-reply-action-btn" @click="handleNestedReplyVote(nestedReply, 'up')">
                    <span class="vote-icon">{{ nestedReply.userVote === 'up' ? '👍' : '👍🏻' }}</span>
                    <span>{{ nestedReply.votes }}</span>
                  </button>
                  <button class="nested-reply-action-btn" @click="handleNestedReplyVote(nestedReply, 'down')">
                    <span class="vote-icon">{{ nestedReply.userVote === 'down' ? '👎' : '👎🏻' }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="not-found">
      <h2>帖子不存在</h2>
      <p>抱歉，您访问的帖子不存在或已被删除。</p>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, inject, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RichTextEditor from '@/components/RichTextEditor.vue'
import { convertToLocalImage } from '@/utils/imageManager'

export default {
  name: 'PostDetail',
  components: {
    RichTextEditor
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const showNotification = inject('showNotification')
    
    const loading = ref(true)
    const post = ref(null)
    const replies = ref([])
    const showReplyForm = ref(false)
    const replyContent = ref('')
    const activeNestedReplyForm = ref(null)
    const nestedReplyContent = ref('')
    
    // 模拟帖子数据
    const mockPosts = [
      {
        id: 1,
        title: '新手攻略：如何快速提升等级和装备',
        content: '<p>在本攻略中，我将分享一些快速提升等级和获取优质装备的心得。</p><h3>1. 完成每日任务</h3><p>首先，完成每日任务是获取经验值的最佳途径。每日任务不仅提供大量经验，还能获得金币和装备奖励。</p><h3>2. 优先升级主线任务</h3><p>主线任务通常会提供最多的经验值，而且还能解锁新的游戏内容和功能。</p><h3>3. 组队刷副本</h3><p>组队刷副本不仅可以提高效率，还能获得更好的装备掉落。</p>',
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
        content: '<p>最新的游戏更新带来了许多新内容，包括新地图、新武器和平衡性调整。</p><h3>新地图：暗影峡谷</h3><p>这个新地图设计精美，充满了挑战性的敌人。地图中的环境互动元素非常丰富，玩家可以利用地形优势来击败强大的敌人。</p><h3>新武器系统</h3><p>新增的武器系统为游戏带来了更多可能性。每种武器都有独特的技能树，玩家可以根据自己的喜好进行定制。</p><h3>平衡性调整</h3><p>这次更新对一些过于强大的角色进行了削弱，同时也增强了一些冷门角色，使游戏更加平衡。</p>',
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
        content: '<p>昨天在使用狙击手角色时，发现在特定地图的某个位置会出现隐形墙，导致无法正常移动。</p><p><strong>具体位置：</strong>在"沙漠风暴"地图的A点附近，有一个箱子后面存在隐形墙。</p><p><strong>复现步骤：</strong></p><ol><li>选择狙击手角色</li><li>前往"沙漠风暴"地图</li><li>移动到A点附近的箱子后面</li><li>尝试向前移动</li></ol><p>希望开发团队能够关注并修复这个问题。</p>',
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
      }
    ]
    
    // 模拟回复数据
    const mockReplies = [
      {
        id: 1,
        postId: 1,
        content: '<p>非常感谢分享！按照你的方法，我确实提升了不少等级。</p><p>特别是组队刷副本的建议，真的很有用！</p>',
        author: {
          name: '新手玩家',
          avatar: '🦊',
          badge: ''
        },
        votes: 12,
        userVote: null,
        createdAt: Date.now() - 3600000,
        nestedReplies: [
          {
            id: 101,
            parentReplyId: 1,
            content: '<p>我也是新手，能详细说说组队刷副本的具体技巧吗？</p>',
            author: {
              name: '萌新小白',
              avatar: '🐭',
              badge: ''
            },
            votes: 3,
            userVote: null,
            createdAt: Date.now() - 1800000
          },
          {
            id: 102,
            parentReplyId: 1,
            content: '<p>建议先组固定队，配合默契度高很多。</p>',
            author: {
              name: '老玩家',
              avatar: '🦁',
              badge: '资深玩家'
            },
            votes: 5,
            userVote: 'up',
            createdAt: Date.now() - 900000
          }
        ]
      },
      {
        id: 2,
        postId: 1,
        content: '<p>补充一点，别忘了参加周末活动，奖励非常丰厚！</p>',
        author: {
          name: '老玩家',
          avatar: '🦁',
          badge: '资深玩家'
        },
        votes: 8,
        userVote: 'up',
        createdAt: Date.now() - 3600000 * 2,
        nestedReplies: []
      },
      {
        id: 3,
        postId: 2,
        content: '<p>我也觉得新地图设计得很棒，但是难度有点高，希望能降低一些。</p>',
        author: {
          name: '休闲玩家',
          avatar: '🐼',
          badge: ''
        },
        votes: 5,
        userVote: null,
        createdAt: Date.now() - 3600000 * 3,
        nestedReplies: []
      }
    ]
    
    // 加载帖子数据
    const loadPost = () => {
      const postId = parseInt(route.params.id)
      
      // 模拟API请求延迟
      setTimeout(() => {
        post.value = mockPosts.find(p => p.id === postId) || null
        
        if (post.value) {
          // 加载回复
          replies.value = mockReplies.filter(r => r.postId === postId)
          
          // 增加浏览量
          post.value.views++
        }
        
        loading.value = false
      }, 500)
    }
    
    // 计算属性：处理帖子内容中的图片URL
    const processedContent = computed(() => {
      if (!post.value || !post.value.content) return ''
      
      // 创建一个临时的DOM元素来解析HTML
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = post.value.content
      
      // 查找所有img标签
      const images = tempDiv.querySelectorAll('img')
      images.forEach(img => {
        const originalSrc = img.getAttribute('src')
        if (originalSrc) {
          // 使用convertToLocalImage函数处理图片URL
          img.setAttribute('src', convertToLocalImage(originalSrc))
        }
      })
      
      return tempDiv.innerHTML
    })
    
    // 格式化时间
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
    
    // 处理投票
    const handleVote = (type) => {
      if (post.value.userVote === type) {
        // 取消投票
        post.value.votes += type === 'up' ? -1 : 1
        post.value.userVote = null
        showNotification?.(`已取消${type === 'up' ? '点赞' : '点踩'}`, 'success', 2000)
      } else {
        // 新投票或切换投票
        if (post.value.userVote) {
          // 取消之前的投票
          post.value.votes += post.value.userVote === 'up' ? -1 : 1
        }
        // 添加新投票
        post.value.votes += type === 'up' ? 1 : -1
        post.value.userVote = type
        showNotification?.(`${type === 'up' ? '点赞' : '点踩'}成功`, 'success', 2000)
      }
    }
    
    // 处理回复投票
    const handleReplyVote = (reply, type) => {
      if (reply.userVote === type) {
        // 取消投票
        reply.votes += type === 'up' ? -1 : 1
        reply.userVote = null
      } else {
        // 新投票或切换投票
        if (reply.userVote) {
          // 取消之前的投票
          reply.votes += reply.userVote === 'up' ? -1 : 1
        }
        // 添加新投票
        reply.votes += type === 'up' ? 1 : -1
        reply.userVote = type
      }
    }
    
    // 提交回复
    const submitReply = () => {
      if (!replyContent.value.trim()) {
        showNotification?.('回复内容不能为空', 'error', 2000)
        return
      }
      
      const newReply = {
        id: replies.value.length + 1,
        postId: post.value.id,
        content: replyContent.value,
        author: {
          name: '当前用户',
          avatar: '👤',
          badge: ''
        },
        votes: 0,
        userVote: null,
        createdAt: Date.now()
      }
      
      replies.value.unshift(newReply)
      post.value.comments++
      
      // 重置表单
      replyContent.value = ''
      showReplyForm.value = false
      
      showNotification?.('回复发布成功！', 'success', 3000)
    }
    
    // 取消回复
    const cancelReply = () => {
      replyContent.value = ''
      showReplyForm.value = false
    }
    
    // 分享帖子
    const handleShare = () => {
      // 复制当前页面URL到剪贴板
      const url = window.location.href
      navigator.clipboard.writeText(url)
        .then(() => {
          showNotification?.('链接已复制到剪贴板', 'success', 2000)
        })
        .catch(() => {
          showNotification?.('复制失败，请手动复制链接', 'error', 2000)
        })
    }
    
    // 切换嵌套回复表单
    const toggleNestedReplyForm = (replyId) => {
      if (activeNestedReplyForm.value === replyId) {
        activeNestedReplyForm.value = null
        nestedReplyContent.value = ''
      } else {
        activeNestedReplyForm.value = replyId
        nestedReplyContent.value = ''
      }
    }
    
    // 取消嵌套回复
    const cancelNestedReply = () => {
      activeNestedReplyForm.value = null
      nestedReplyContent.value = ''
    }
    
    // 提交嵌套回复
    const submitNestedReply = (parentReplyId) => {
      if (!nestedReplyContent.value.trim()) {
        showNotification?.('回复内容不能为空', 'error', 2000)
        return
      }
      
      // 找到父回复
      const parentReply = replies.value.find(r => r.id === parentReplyId)
      if (!parentReply) return
      
      // 确保父回复有嵌套回复数组
      if (!parentReply.nestedReplies) {
        parentReply.nestedReplies = []
      }
      
      // 创建新的嵌套回复
      const newNestedReply = {
        id: Date.now(), // 使用时间戳作为临时ID
        parentReplyId,
        content: nestedReplyContent.value,
        author: {
          name: '当前用户',
          avatar: '👤',
          badge: ''
        },
        votes: 0,
        userVote: null,
        createdAt: Date.now()
      }
      
      // 添加到父回复的嵌套回复列表
      parentReply.nestedReplies.unshift(newNestedReply)
      
      // 重置表单
      nestedReplyContent.value = ''
      activeNestedReplyForm.value = null
      
      showNotification?.('回复发布成功！', 'success', 3000)
    }
    
    // 处理嵌套回复投票
    const handleNestedReplyVote = (nestedReply, type) => {
      if (nestedReply.userVote === type) {
        // 取消投票
        nestedReply.votes += type === 'up' ? -1 : 1
        nestedReply.userVote = null
      } else {
        // 新投票或切换投票
        if (nestedReply.userVote) {
          // 取消之前的投票
          nestedReply.votes += nestedReply.userVote === 'up' ? -1 : 1
        }
        // 添加新投票
        nestedReply.votes += type === 'up' ? 1 : -1
        nestedReply.userVote = type
      }
    }
    
    onMounted(() => {
      loadPost()
    })
    
    return {
      loading,
      post,
      replies,
      showReplyForm,
      replyContent,
      activeNestedReplyForm,
      nestedReplyContent,
      processedContent,
      formatTime,
      handleVote,
      handleReplyVote,
      submitReply,
      cancelReply,
      handleShare,
      toggleNestedReplyForm,
      cancelNestedReply,
      submitNestedReply,
      handleNestedReplyVote
    }
  }
}
</script>

<style scoped>
.post-detail {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #667eea;
  cursor: pointer;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.back-button:hover {
  color: #5b6ee1;
}

.back-icon {
  font-size: 18px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-container p {
  color: #cccccc;
  font-size: 16px;
}

.post-container {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
}

.post-header {
  margin-bottom: 16px;
}

.post-title {
  font-size: 28px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 16px 0;
  line-height: 1.3;
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.post-author {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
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
  display: inline-block;
}

.post-stats {
  display: flex;
  align-items: center;
  gap: 16px;
}

.post-time {
  color: #999999;
  font-size: 14px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #999999;
  font-size: 14px;
}

.stat-icon {
  font-size: 14px;
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.post-tag {
  background: rgba(102, 126, 234, 0.2);
  color: #667eea;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 14px;
}

.post-content {
  color: #cccccc;
  line-height: 1.6;
  margin-bottom: 24px;
  font-size: 16px;
}

/* 富文本内容样式 */
.post-content :deep(p) {
  margin-bottom: 16px;
}

.post-content :deep(h1),
.post-content :deep(h2),
.post-content :deep(h3),
.post-content :deep(h4),
.post-content :deep(h5),
.post-content :deep(h6) {
  margin: 24px 0 12px;
  font-weight: 600;
  color: #ffffff;
}

.post-content :deep(h1) {
  font-size: 24px;
}

.post-content :deep(h2) {
  font-size: 22px;
}

.post-content :deep(h3) {
  font-size: 20px;
}

.post-content :deep(ul),
.post-content :deep(ol) {
  margin: 16px 0;
  padding-left: 24px;
}

.post-content :deep(li) {
  margin-bottom: 8px;
}

.post-content :deep(blockquote) {
  border-left: 3px solid rgba(102, 126, 234, 0.5);
  padding-left: 16px;
  margin: 16px 0;
  font-style: italic;
  color: #bbbbbb;
}

.post-content :deep(code) {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 14px;
}

.post-content :deep(pre) {
  background: rgba(255, 255, 255, 0.1);
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 16px 0;
}

.post-content :deep(pre code) {
  background: none;
  padding: 0;
}

.post-content :deep(a) {
  color: #667eea;
  text-decoration: underline;
}

.post-content :deep(img) {
  max-width: 100%;
  height: auto;
  margin: 16px 0;
  border-radius: 8px;
}

.post-actions {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #cccccc;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.vote-btn.active {
  background: rgba(102, 126, 234, 0.2);
  color: #667eea;
  border-color: #667eea;
}

.action-icon {
  font-size: 16px;
}

.vote-icon {
  font-size: 16px;
}

.reply-form {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.reply-editor {
  margin-bottom: 16px;
}

.reply-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.submit-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.replies-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 24px;
}

.replies-title {
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 20px 0;
}

.no-replies {
  text-align: center;
  color: #999999;
  padding: 40px 0;
  font-size: 16px;
}

.replies-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.reply-item {
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  padding: 16px;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.reply-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.reply-author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.reply-name {
  color: #ffffff;
  font-weight: 500;
  font-size: 14px;
}

.reply-badge {
  background: #667eea;
  color: white;
  font-size: 10px;
  padding: 1px 4px;
  border-radius: 6px;
  display: inline-block;
  align-self: flex-start;
}

.reply-time {
  color: #999999;
  font-size: 12px;
  margin-left: auto;
}

.reply-content {
  color: #cccccc;
  line-height: 1.5;
  margin-bottom: 12px;
  font-size: 14px;
}

/* 回复富文本内容样式 */
.reply-content :deep(p) {
  margin-bottom: 12px;
}

.reply-content :deep(h1),
.reply-content :deep(h2),
.reply-content :deep(h3),
.reply-content :deep(h4),
.reply-content :deep(h5),
.reply-content :deep(h6) {
  margin: 16px 0 8px;
  font-weight: 600;
  color: #ffffff;
}

.reply-content :deep(ul),
.reply-content :deep(ol) {
  margin: 12px 0;
  padding-left: 20px;
}

.reply-content :deep(li) {
  margin-bottom: 6px;
}

.reply-content :deep(blockquote) {
  border-left: 3px solid rgba(102, 126, 234, 0.5);
  padding-left: 12px;
  margin: 12px 0;
  font-style: italic;
  color: #bbbbbb;
}

.reply-content :deep(code) {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 13px;
}

.reply-content :deep(pre) {
  background: rgba(255, 255, 255, 0.1);
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 12px 0;
}

.reply-content :deep(a) {
  color: #667eea;
  text-decoration: underline;
}

.reply-actions {
  display: flex;
  gap: 12px;
}

.reply-action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #999999;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.reply-action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #cccccc;
}

.reply-action-btn.active {
  background: rgba(102, 126, 234, 0.2);
  color: #667eea;
  border-color: #667eea;
}

.nested-reply-form {
  margin-top: 15px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.nested-reply-editor {
  min-height: 100px;
}

.nested-reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 12px;
}

.nested-reply-item {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 12px;
  border-left: 3px solid rgba(102, 126, 234, 0.3);
}

.nested-reply-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.nested-reply-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.nested-reply-author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nested-reply-name {
  color: #ffffff;
  font-weight: 500;
  font-size: 13px;
}

.nested-reply-badge {
  background: #667eea;
  color: white;
  font-size: 9px;
  padding: 1px 4px;
  border-radius: 4px;
  display: inline-block;
  align-self: flex-start;
}

.nested-reply-time {
  color: #999999;
  font-size: 11px;
  margin-left: auto;
}

.nested-reply-content {
  color: #bbbbbb;
  line-height: 1.4;
  margin-bottom: 8px;
  font-size: 13px;
}

.nested-reply-actions {
  display: flex;
  gap: 8px;
}

.nested-reply-action-btn {
  display: flex;
  align-items: center;
  gap: 3px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #888888;
  padding: 3px 6px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 11px;
  transition: all 0.3s ease;
}

.nested-reply-action-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #aaaaaa;
}

.nested-reply-action-btn.active {
  background: rgba(102, 126, 234, 0.15);
  color: #667eea;
  border-color: rgba(102, 126, 234, 0.3);
}

.not-found {
  text-align: center;
  padding: 40px 0;
}

.not-found h2 {
  color: #ffffff;
  margin-bottom: 16px;
}

.not-found p {
  color: #999999;
  font-size: 16px;
}

@media (max-width: 768px) {
  .post-detail {
    padding: 16px;
  }
  
  .post-title {
    font-size: 24px;
  }
  
  .post-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .post-actions {
    flex-wrap: wrap;
  }
  
  .reply-form-actions {
    flex-direction: column;
  }
  
  .cancel-btn,
  .submit-btn {
    width: 100%;
  }
}
</style>