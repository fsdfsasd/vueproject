<template>
  <div class="ciyuanhuilang-homepage">
    <div class="main-content-wrapper">
      
      <!-- Banner Section -->
      <div class="home-header-section">
        <Banner />
      </div>

      <!-- 搜索弹窗 -->
      <div class="search-modal" v-if="showSearchModal" @click.self="showSearchModal = false">
        <div class="search-modal-content">
          <div class="search-modal-header">
            <input type="text" placeholder="搜索游戏、帖子、用户..." class="search-modal-input" ref="searchInput">
            <button class="search-modal-close" @click="showSearchModal = false" aria-label="关闭">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="search-modal-body">
            <!-- 搜索结果将在这里显示 -->
          </div>
        </div>
      </div>
      
      <!-- 主体内容区域 -->
      <div class="main-content">
        <!-- 左侧导航 -->
        <aside class="left-sidebar" :class="{ 'collapsed': !showLeftSidebar && window.innerWidth <= 1024 }">
          <nav class="sidebar-nav">
            <div class="nav-group">
              <NavItem 
                v-for="item in navItems" 
                :key="item.text"
                :icon="item.icon"
                :text="item.text"
                :is-active="item.isActive"
                @click="handleNavClick(item.text)"
              />
            </div>
            
            <div class="nav-group">
              <NavItem 
                icon="+"
                text="发布内容"
                :is-special="true"
                @click="handleCreatePost"
              />
            </div>
          </nav>
        </aside>
        
        <!-- 中间内容 -->
        <main class="center-content">

          
          <!-- 内容区域 -->
          <div class="content-area">
            <PostCard 
              v-for="post in displayedPosts" 
              :key="post.id"
              :post="post"
              class="fade-in"
            />
            
            <!-- 加载状态 -->
            <div class="loading-state" v-if="isLoading">
              <div class="loading-spinner"></div>
              <span class="loading-text">加载中...</span>
            </div>
            
            <!-- 加载更多按钮 -->
            <button 
              v-if="hasMorePosts && !isLoading" 
              class="load-more-btn"
              @click="loadMorePosts"
            >
              加载更多
            </button>
            
            <!-- 没有更多内容提示 -->
            <div class="no-more-content" v-if="!hasMorePosts && posts.length > 0">
              没有更多内容了
            </div>
          </div>
        </main>
        
        <!-- 右侧热门社区 -->
        <aside class="right-sidebar" :class="{ 'hidden': !showRightSidebar && window.innerWidth <= 1024 }">
          <div class="hot-communities">
            <h3 class="section-title">热门社区</h3>
            <div class="community-list">
              <CommunityItem 
                v-for="community in communities" 
                :key="community.name"
                :icon="community.icon"
                :name="community.name"
                :background-color="community.color"
                @community-click="handleCommunityClick(community)"
                @view-click="handleViewCommunity(community)"
              />
            </div>
            <a href="#" class="view-all">查看全部 ›</a>
          </div>
        </aside>
      </div>
    </div>
    
    <!-- AI聊天对话框 - 固定在左下角 -->
    <AIChatDialog />
    
    <!-- 发布内容模态框 -->
    <CreatePostModal 
      :is-visible="showCreatePostModal" 
      @close="showCreatePostModal = false"
      @publish="handlePublishContent"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import PostCard from '../components/PostCard.vue'
import NavItem from '../components/NavItem.vue'
import CommunityItem from '../components/CommunityItem.vue'
import AIChatDialog from '../components/AIChatDialog.vue'
import CreatePostModal from '../components/CreatePostModal.vue'
import Banner from '@/components/Banner.vue'

export default {
    name: 'BlogHomePage',
    components: {
      PostCard,
      NavItem,
      CommunityItem,
      AIChatDialog,
      CreatePostModal,
      Banner
    },
    setup() {
      // 获取router实例
      const router = useRouter()
      
      // 响应式数据
      const showSearchModal = ref(false)
      const showLeftSidebar = ref(true)
      const showRightSidebar = ref(true)
      const isLoading = ref(false)
      const currentPage = ref(1)
      const postsPerPage = ref(5)
      const searchInput = ref(null)
      const showCreatePostModal = ref(false)
      
      // 导航数据
      const navItems = ref([
        { icon: '🏠', text: '社区内容', isActive: true },
        { icon: '🎨', text: '创作者中心', isActive: false }
      ])
      

      
      // 模拟帖子数据
      const posts = ref([
        {
          id: 1,
          user: {
            username: '游戏达人',
            avatar: '游',
            badge: '高级玩家',
            avatarBg: '#3b82f6'
          },
          content: {
            text: '刚通关了《艾尔登法环》的DLC"黄金树之影"，新的Boss战设计真是太精彩了！特别是最后的拉塔恩，难度适中但机制很有趣。大家觉得这个DLC怎么样？',
            image: {
              height: 200,
              bgColor: '#f3f4f6',
              iconColor: '#9ca3af',
              icon: '🎮',
              imageUrl: '/src/assets/static_assets/eldenring.jpg'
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
            text: '分享一个《文明6》快速胜利的技巧：前期专注于科技发展，中期建造大量学院区，后期直接科技胜利。这个方法在神级难度下也很有用，大家可以试试看。',
            image: {
              height: 180,
              bgColor: '#f3f4f6',
              iconColor: '#9ca3af',
              icon: '🗺️',
              imageUrl: '/src/assets/static_assets/civilization.jpg'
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
        },
        {
          id: 3,
          user: {
            username: '独立游戏迷',
            avatar: '独',
            badge: '独立玩家',
            avatarBg: '#10b981'
          },
          content: {
            text: '最近发现了一款超棒的独立游戏《Hades》，美术风格和游戏机制都很出色。特别是它的叙事方式，每次死亡都能推进剧情，这种设计真的很巧妙。强烈推荐给喜欢动作游戏的玩家！',
            image: {
              height: 220,
              bgColor: '#f3f4f6',
              iconColor: '#9ca3af',
              icon: '🎨',
              imageUrl: '/src/assets/static_assets/hades.jpg'
            }
          },
          tags: ['独立游戏', 'Hades', '游戏推荐'],
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1天前
          stats: {
            likes: 67,
            comments: 23,
            shares: 12
          },
          comments: [
            {
              id: 'c4',
              user: {
                username: '动作游戏爱好者',
                avatar: '动',
                badge: '动作达人',
                avatarBg: '#ef4444'
              },
              text: 'Hades确实神作！我通关了5次，每次都有新发现。',
              timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20小时前
              likes: 12,
              isLiked: false,
              replies: [
                {
                  id: 'r2',
                  user: {
                    username: '音乐爱好者',
                    avatar: '音',
                    badge: '音乐发烧友',
                    avatarBg: '#8b5cf6'
                  },
                  text: '游戏的音乐也太棒了，特别是战斗时的BGM！',
                  replyTo: '动作游戏爱好者',
                  timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18小时前
                  likes: 6,
                  isLiked: false
                }
              ]
            }
          ]
        },
        {
          id: 4,
          user: {
            username: '竞速玩家',
            avatar: '速',
            badge: '赛车手',
            avatarBg: '#3b82f6'
          },
          content: {
            text: '《极限竞速：地平线5》的新赛季更新太棒了！新增的墨西哥地图细节惊人，天气系统也更加真实。特别是暴风雨天气，开车的时候真的能感觉到紧张感。推荐大家试试新的拉力赛模式，很有挑战性。',
            image: {
              height: 200,
              bgColor: '#f3f4f6',
              iconColor: '#9ca3af',
              icon: '🏎️',
              imageUrl: '/src/assets/static_assets/forza.jpg'
            }
          },
          tags: ['极限竞速', '赛车游戏', '游戏更新'],
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2天前
          stats: {
            likes: 35,
            comments: 11,
            shares: 5
          },
          comments: []
        },
        {
          id: 5,
          user: {
            username: 'RPG爱好者',
            avatar: 'R',
            badge: '角色扮演',
            avatarBg: '#8b5cf6'
          },
          content: {
            text: '终于等到《博德之门3》的完整版了！这个游戏的自由度真的惊人，几乎每个选择都会影响剧情发展。我玩的是邪恶路线，感觉剧情完全不同了。大家选的是什么路线？',
            image: {
              height: 210,
              bgColor: '#f3f4f6',
              iconColor: '#9ca3af',
              icon: '🐉',
              imageUrl: '/src/assets/static_assets/baldursgate.jpg'
            }
          },
          tags: ['博德之门3', 'RPG', '角色扮演'],
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3天前
          stats: {
            likes: 89,
            comments: 34,
            shares: 15
          },
          comments: [
            {
              id: 'c5',
              user: {
                username: '善良玩家',
                avatar: '善',
                badge: '和平主义者',
                avatarBg: '#10b981'
              },
              text: '我走的善良路线，感觉剧情更加温暖人心。不过听说邪恶路线有很多隐藏内容，下次想试试看。',
              timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2天前
              likes: 15,
              isLiked: false,
              replies: [
                {
                  id: 'r3',
                  user: {
                    username: '中立玩家',
                    avatar: '中',
                    badge: '实用主义者',
                    avatarBg: '#f59e0b'
                  },
                  text: '中立路线最有趣，可以两边都讨好，拿双倍奖励！',
                  replyTo: '善良玩家',
                  timestamp: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000), // 1.5天前
                  likes: 8,
                  isLiked: false
                }
              ]
            }
          ]
        }
      ])
      
      // 社区数据
      const communities = ref([
        { name: 'Steam', icon: '🔥', color: '#1b2838' },
        { name: 'PC游戏', icon: '🎮', color: '#8b5cf6' },
        { name: 'CS2', icon: '🔫', color: '#ff6b6b' },
        { name: '英雄联盟', icon: '⚔️', color: '#597da3' }
      ])
      
      // 计算属性
      const displayedPosts = computed(() => {
        return posts.value.slice(0, currentPage.value * postsPerPage.value)
      })
      
      const hasMorePosts = computed(() => {
        return displayedPosts.value.length < posts.value.length
      })
      
      // 方法
      const handleNavClick = (text) => {
        // 更新导航激活状态
        navItems.value.forEach(item => {
          item.isActive = item.text === text
        })
        console.log('导航点击:', text)
        
        if (text === '创作者中心') {
          router.push('/creator-center')
        }
      }
      
      const handleCreatePost = () => {
        console.log('发布内容')
        showCreatePostModal.value = true
      }
      
      const handlePublishContent = (content) => {
        console.log('发布的内容:', content)
        
        // 根据内容类型创建新帖子
        const newPost = {
          id: posts.value.length + 1,
          user: {
            avatar: '👤',
            username: '当前用户',
            badge: '新手上路',
            avatarBg: '#d1d5db'
          },
          content: {
            text: getContentText(content),
            image: content.images && content.images.length > 0 ? {
              height: 400,
              bgColor: '#f3f4f6',
              icon: '📸',
              iconColor: '#9ca3af',
              imageUrl: content.images[0]
            } : null
          },
          tags: content.tags || [],
          timestamp: new Date().toISOString(),
          stats: {
            likes: 0,
            comments: 0,
            shares: 0
          }
        }
        
        // 将新帖子添加到帖子列表的开头
        posts.value.unshift(newPost)
      }
      
      const getContentText = (content) => {
        switch (content.type) {
          case 'review':
            return `游戏评测：${content.data.gameName} - 评分：${content.data.rating}/10\n${content.data.content}`
          case 'guide':
            return `攻略分享：${content.data.title}\n游戏：${content.data.gameName}\n\n${content.data.content}`
          case 'discussion':
            return `游戏讨论：${content.data.title}\n${content.data.gameName ? `相关游戏：${content.data.gameName}\n\n` : ''}${content.data.content}`
          default:
            return ''
        }
      }
      

      
      const handleCommunityClick = (community) => {
        console.log('社区点击:', community.name)
        router.push(`/community/${community.name}`)
      }
      
      const handleViewCommunity = (community) => {
        console.log('查看社区:', community.name)
        router.push(`/community/${community.name}`)
      }
      
      const handleLogin = () => {
        console.log('登录')
        // 这里可以添加登录逻辑
      }
      
      const loadMorePosts = () => {
        if (isLoading.value || !hasMorePosts.value) return
        
        isLoading.value = true
        
        // 模拟网络请求延迟
        setTimeout(() => {
          currentPage.value++
          isLoading.value = false
        }, 800)
      }
      
      const handleResize = () => {
        if (window.innerWidth > 1024) {
          showLeftSidebar.value = true
          showRightSidebar.value = true
        }
      }
      
      // 生命周期钩子
      onMounted(() => {
        window.addEventListener('resize', handleResize)
        
        // 自动聚焦搜索框
        nextTick(() => {
          if (showSearchModal.value && searchInput.value) {
            searchInput.value.focus()
          }
        })
      })
      
      onUnmounted(() => {
        window.removeEventListener('resize', handleResize)
      })
      
      // 返回需要在模板中使用的数据和方法
      return {
        showSearchModal,
        showLeftSidebar,
        showRightSidebar,
        isLoading,
        posts,
        displayedPosts,
        hasMorePosts,
        navItems,
        communities,
        searchInput,
        showCreatePostModal,
        handleNavClick,
        handleCreatePost,
        handlePublishContent,
        handleCommunityClick,
        handleViewCommunity,
        handleLogin,
        loadMorePosts
      }
    }
  }
</script>

<style scoped>
.ciyuanhuilang-homepage {
  width: 100%;
  min-height: 100vh;
  background-color: var(--color-bg-secondary);
  transition: background-color 0.3s ease;
}

.main-content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  background-color: transparent;
}

/* 搜索弹窗 */
.search-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 200;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  animation: fadeIn 0.05s ease-out;
}

.search-modal-content {
  width: 100%;
  max-width: 600px;
  margin-top: 80px;
  background-color: var(--color-bg-card);
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: slideUp 0.05s ease-out;
  color: var(--color-text-primary);
}

.search-modal-header {
  padding: 16px;
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-modal-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: 16px;
  outline: none;
  transition: all 0.2s ease;
  background-color: var(--color-bg-primary);
  color: var(--color-text-primary);
}

.search-modal-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}

.search-modal-close {
  background: none;
  border: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.search-modal-close:hover {
  color: var(--color-text-primary);
  background-color: var(--color-bg-hover);
}

.search-modal-body {
  padding: 16px;
  max-height: 400px;
  overflow-y: auto;
}

/* 主体内容 */
.main-content {
  width: 100%;
  padding: 30px;
  display: flex;
  gap: 20px;
  background-color: transparent;
}

/* 左侧导航 */
.left-sidebar {
  width: 200px;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.left-sidebar.collapsed {
  width: 0;
  opacity: 0;
  overflow: hidden;
}

.sidebar-nav {
  background-color: var(--color-bg-card);
  border-radius: 8px;
  padding: 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
  transition: all 0.3s ease;
}

.nav-group {
  margin-bottom: 20px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  background-color: var(--color-primary);
  box-shadow: 0 2px 4px rgba(74, 158, 255, 0.2);
}

.nav-item:hover {
  background-color: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(74, 158, 255, 0.3);
}

.nav-item.active {
  background-color: var(--color-bg-card);
  color: var(--color-primary);
  border: 1px solid var(--color-primary);
  box-shadow: 0 2px 4px var(--color-primary-light);
}

.nav-item.special {
  background-color: var(--color-primary-hover); /* Using hover color as a distinct blue */
  color: white;
  margin-top: 12px;
}

.nav-item.special:hover {
  filter: brightness(0.9);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(37, 99, 235, 0.3);
}

.nav-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
  color: inherit;
}

/* 中间内容 */
.center-content {
  flex: 1;
  min-width: 0;
}



/* 内容区域 */
.content-area {
  background-color: var(--color-bg-card);
  border-radius: 8px;
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
  transition: all 0.3s ease;
}

.post-card {
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 20px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.post-card:hover {
  transform: translateY(-2px);
}

.post-card:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  gap: 12px;
  color: var(--color-text-secondary);
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-border);
  border-top: 3px solid var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  font-size: 14px;
}

/* 加载更多按钮 */
.load-more-btn {
  width: 100%;
  padding: 12px 20px;
  margin-top: 20px;
  background-color: var(--color-bg-tertiary);
  color: var(--color-primary);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.load-more-btn:hover {
  background-color: var(--color-bg-hover);
  border-color: var(--color-primary);
  transform: translateY(-1px);
}

.load-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 没有更多内容提示 */
.no-more-content {
  text-align: center;
  padding: 30px 0;
  color: var(--color-text-muted);
  font-size: 14px;
}

/* 右侧热门社区 */
.right-sidebar {
  width: 280px;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.right-sidebar.hidden {
  width: 0;
  opacity: 0;
  overflow: hidden;
}

.hot-communities {
  background-color: var(--color-bg-card);
  border-radius: 8px;
  padding: 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
  transition: all 0.3s ease;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
}

.community-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.community-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  transition: all 0.2s ease;
}

.community-item:hover {
  transform: translateX(4px);
}

.community-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.community-info:hover .community-name {
  color: var(--color-primary);
}

.community-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
  background-color: var(--color-primary);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.community-item:hover .community-icon {
  transform: scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.community-name {
  font-size: 14px;
  color: var(--color-text-primary);
  font-weight: 500;
  transition: color 0.2s ease;
}

.view-btn {
  padding: 4px 12px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background-color: var(--color-bg-card);
  color: var(--color-text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background-color: var(--color-bg-hover);
}

.view-all {
  display: block;
  text-align: center;
  color: var(--color-primary);
  font-size: 14px;
  text-decoration: none;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
  font-weight: 500;
}

.view-all:hover {
  background-color: var(--color-bg-hover);
  transform: translateY(-1px);
}

/* 动画效果 */
.fade-in {
  animation: fadeIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform: translateZ(0); /* GPU加速 */
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

@keyframes spin {
  0% { transform: rotate(0deg) translateZ(0); }
  100% { transform: rotate(360deg) translateZ(0); }
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .right-sidebar {
    display: none;
  }
  
  .left-sidebar {
    width: 180px;
  }
}

@media (max-width: 768px) {
  .mobile-menu-btn {
    display: block;
  }
  
  .header-content {
    flex-wrap: wrap;
    gap: 12px;
  }
  
  .search-section {
    margin: 0;
    order: 3;
    width: 100%;
  }
  
  .left-sidebar {
    display: none;
  }
  
  .main-content {
    flex-direction: column;
  }
  
  .logo-text {
    font-size: 18px;
  }
  
  .category-item {
    padding: 0 8px;
  }
}

@media (max-width: 480px) {
  .header-content {
    padding: 10px 16px;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .logo-img {
    width: 28px;
    height: 28px;
  }
  
  .logo-text {
    font-size: 16px;
  }
  
  .content-area {
    padding: 16px;
  }
  
  .post-card {
    padding-bottom: 16px;
    margin-bottom: 16px;
  }
}
</style>