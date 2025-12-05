<template>
  <div class="post-management">
    <div class="page-header">
      <h1>帖子管理</h1>
      <p>管理平台上的所有帖子内容</p>
    </div>
    
    <div class="actions-bar">
      <button class="btn btn-primary" @click="showAddPostModal = true">
        <i class="icon-plus"></i> 添加帖子
      </button>
      <div class="filter-tabs">
        <button 
          class="tab" 
          :class="{ active: currentTab === 'all' }"
          @click="currentTab = 'all'"
        >
          全部 ({{ posts.length }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'published' }"
          @click="currentTab = 'published'"
        >
          已发布 ({{ publishedCount }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'draft' }"
          @click="currentTab = 'draft'"
        >
          草稿 ({{ draftCount }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'flagged' }"
          @click="currentTab = 'flagged'"
        >
          被标记 ({{ flaggedCount }})
        </button>
      </div>
      <div class="search-box">
        <input 
          type="text" 
          placeholder="搜索帖子..." 
          v-model="searchQuery"
          @input="filterPosts"
        >
        <i class="icon-search"></i>
      </div>
    </div>
    
    <div class="posts-table-container">
      <table class="posts-table">
        <thead>
          <tr>
            <th>标题</th>
            <th>作者</th>
            <th>分类</th>
            <th>发布时间</th>
            <th>浏览量</th>
            <th>评论数</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="post in filteredPosts" :key="post.id">
            <td>
              <div class="post-title">
                <span>{{ post.title }}</span>
                <span v-if="post.isPinned" class="pinned-badge">置顶</span>
                <span v-if="post.isFeatured" class="featured-badge">精选</span>
              </div>
            </td>
            <td>{{ post.author }}</td>
            <td>{{ post.category }}</td>
            <td>{{ formatDate(post.publishDate) }}</td>
            <td>{{ post.viewCount }}</td>
            <td>{{ post.commentCount }}</td>
            <td>
              <span 
                class="status" 
                :class="{
                  published: post.status === 'published', 
                  draft: post.status === 'draft',
                  flagged: post.status === 'flagged'
                }"
              >
                {{ getStatusText(post.status) }}
              </span>
            </td>
            <td>
              <div class="actions">
                <button class="btn btn-sm btn-secondary" @click="editPost(post)">编辑</button>
                <button 
                  v-if="post.status === 'flagged'" 
                  class="btn btn-sm btn-warning" 
                  @click="reviewPost(post)"
                >
                  审核
                </button>
                <button class="btn btn-sm btn-danger" @click="confirmDelete(post)">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div class="pagination">
      <button 
        class="btn btn-secondary" 
        :disabled="currentPage === 1" 
        @click="currentPage--"
      >
        上一页
      </button>
      <span class="page-info">第 {{ currentPage }} 页，共 {{ totalPages }} 页</span>
      <button 
        class="btn btn-secondary" 
        :disabled="currentPage === totalPages" 
        @click="currentPage++"
      >
        下一页
      </button>
    </div>
    
    <!-- 添加/编辑帖子模态框 -->
    <div v-if="showAddPostModal || editingPost" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingPost ? '编辑帖子' : '添加帖子' }}</h2>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="savePost">
            <div class="form-group">
              <label for="postTitle">标题</label>
              <input type="text" id="postTitle" v-model="postForm.title" required>
            </div>
            <div class="form-group">
              <label for="postAuthor">作者</label>
              <input type="text" id="postAuthor" v-model="postForm.author" required>
            </div>
            <div class="form-group">
              <label for="postCategory">分类</label>
              <select id="postCategory" v-model="postForm.category" required>
                <option value="">请选择</option>
                <option value="游戏攻略">游戏攻略</option>
                <option value="游戏评测">游戏评测</option>
                <option value="游戏新闻">游戏新闻</option>
                <option value="游戏讨论">游戏讨论</option>
                <option value="游戏资源">游戏资源</option>
              </select>
            </div>
            <div class="form-group">
              <label for="postContent">内容</label>
              <textarea id="postContent" v-model="postForm.content" rows="8" required></textarea>
            </div>
            <div class="form-group">
              <label for="postTags">标签 (用逗号分隔)</label>
              <input type="text" id="postTags" v-model="postForm.tags">
            </div>
            <div class="form-group">
              <label for="postStatus">状态</label>
              <select id="postStatus" v-model="postForm.status">
                <option value="draft">草稿</option>
                <option value="published">已发布</option>
              </select>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="postForm.isPinned">
                置顶帖子
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="postForm.isFeatured">
                精选帖子
              </label>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeModal">取消</button>
              <button type="submit" class="btn btn-primary">保存</button>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <!-- 审核帖子模态框 -->
    <div v-if="reviewingPost" class="modal-overlay" @click="cancelReview">
      <div class="modal-content modal-sm" @click.stop>
        <div class="modal-header">
          <h2>审核帖子</h2>
        </div>
        <div class="modal-body">
          <div class="review-post">
            <h3>{{ reviewingPost.title }}</h3>
            <p>作者: {{ reviewingPost.author }}</p>
            <p>分类: {{ reviewingPost.category }}</p>
            <div class="post-excerpt">
              {{ reviewingPost.content.substring(0, 200) }}...
            </div>
          </div>
          <div class="review-actions">
            <button class="btn btn-success" @click="approvePost">通过</button>
            <button class="btn btn-danger" @click="rejectPost">拒绝</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 删除确认模态框 -->
    <div v-if="deletingPost" class="modal-overlay" @click="cancelDelete">
      <div class="modal-content modal-sm" @click.stop>
        <div class="modal-header">
          <h2>确认删除</h2>
        </div>
        <div class="modal-body">
          <p>确定要删除帖子 "{{ deletingPost.title }}" 吗？此操作不可撤销。</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="cancelDelete">取消</button>
          <button class="btn btn-danger" @click="deletePost">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'

export default {
  name: 'PostManagement',
  setup() {
    // 数据
    const posts = ref([])
    const searchQuery = ref('')
    const currentTab = ref('all')
    const currentPage = ref(1)
    const itemsPerPage = 10
    const showAddPostModal = ref(false)
    const editingPost = ref(null)
    const reviewingPost = ref(null)
    const deletingPost = ref(null)
    
    // 帖子表单
    const postForm = reactive({
      title: '',
      author: '',
      category: '',
      content: '',
      tags: '',
      status: 'draft',
      isPinned: false,
      isFeatured: false
    })
    
    // 计算属性
    const filteredPosts = computed(() => {
      let result = posts.value
      
      // 按标签页过滤
      if (currentTab.value !== 'all') {
        result = result.filter(post => post.status === currentTab.value)
      }
      
      // 按搜索查询过滤
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(post => 
          post.title.toLowerCase().includes(query) ||
          post.author.toLowerCase().includes(query) ||
          post.category.toLowerCase().includes(query)
        )
      }
      
      return result
    })
    
    const totalPages = computed(() => {
      return Math.ceil(filteredPosts.value.length / itemsPerPage)
    })
    
    const paginatedPosts = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return filteredPosts.value.slice(start, end)
    })
    
    const publishedCount = computed(() => {
      return posts.value.filter(post => post.status === 'published').length
    })
    
    const draftCount = computed(() => {
      return posts.value.filter(post => post.status === 'draft').length
    })
    
    const flaggedCount = computed(() => {
      return posts.value.filter(post => post.status === 'flagged').length
    })
    
    // 方法
    const fetchPosts = () => {
      // 模拟从API获取帖子数据
      // 在实际应用中，这里应该调用API
      posts.value = [
        {
          id: 1,
          title: '《艾尔登法环》全Boss攻略指南',
          author: '游戏达人',
          category: '游戏攻略',
          publishDate: '2023-05-15',
          viewCount: 1250,
          commentCount: 45,
          status: 'published',
          isPinned: true,
          isFeatured: false,
          content: '这是一篇关于《艾尔登法环》全Boss攻略的详细指南...'
        },
        {
          id: 2,
          title: '《塞尔达传说：王国之泪》深度评测',
          author: '游戏评论家',
          category: '游戏评测',
          publishDate: '2023-05-20',
          viewCount: 980,
          commentCount: 32,
          status: 'published',
          isPinned: false,
          isFeatured: true,
          content: '《塞尔达传说：王国之泪》是任天堂最新推出的开放世界冒险游戏...'
        },
        {
          id: 3,
          title: '《霍格沃茨之遗》新手入门指南',
          author: '魔法学徒',
          category: '游戏攻略',
          publishDate: '2023-05-22',
          viewCount: 750,
          commentCount: 28,
          status: 'flagged',
          isPinned: false,
          isFeatured: false,
          content: '《霍格沃茨之遗》是一款基于哈利波特世界的开放世界RPG游戏...'
        },
        {
          id: 4,
          title: '《赛博朋克2077》最新DLC评测',
          author: '未来玩家',
          category: '游戏评测',
          publishDate: '2023-05-25',
          viewCount: 620,
          commentCount: 15,
          status: 'draft',
          isPinned: false,
          isFeatured: false,
          content: '《赛博朋克2077》的最新DLC带来了全新的游戏体验...'
        }
      ]
    }
    
    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString()
    }
    
    const getStatusText = (status) => {
      const statusMap = {
        'published': '已发布',
        'draft': '草稿',
        'flagged': '被标记'
      }
      return statusMap[status] || status
    }
    
    const filterPosts = () => {
      currentPage.value = 1
    }
    
    const editPost = (post) => {
      editingPost.value = { ...post }
      Object.assign(postForm, editingPost.value)
    }
    
    const savePost = () => {
      if (editingPost.value) {
        // 更新现有帖子
        const index = posts.value.findIndex(p => p.id === editingPost.value.id)
        if (index !== -1) {
          posts.value[index] = { 
            ...postForm, 
            id: editingPost.value.id,
            viewCount: editingPost.value.viewCount,
            commentCount: editingPost.value.commentCount
          }
        }
      } else {
        // 添加新帖子
        const newPost = {
          ...postForm,
          id: Date.now(),
          publishDate: new Date().toISOString().split('T')[0],
          viewCount: 0,
          commentCount: 0
        }
        posts.value.push(newPost)
      }
      
      closeModal()
    }
    
    const reviewPost = (post) => {
      reviewingPost.value = post
    }
    
    const approvePost = () => {
      if (reviewingPost.value) {
        const index = posts.value.findIndex(p => p.id === reviewingPost.value.id)
        if (index !== -1) {
          posts.value[index].status = 'published'
        }
      }
      cancelReview()
    }
    
    const rejectPost = () => {
      if (reviewingPost.value) {
        const index = posts.value.findIndex(p => p.id === reviewingPost.value.id)
        if (index !== -1) {
          posts.value[index].status = 'draft'
        }
      }
      cancelReview()
    }
    
    const cancelReview = () => {
      reviewingPost.value = null
    }
    
    const confirmDelete = (post) => {
      deletingPost.value = post
    }
    
    const deletePost = () => {
      if (deletingPost.value) {
        posts.value = posts.value.filter(p => p.id !== deletingPost.value.id)
        cancelDelete()
      }
    }
    
    const cancelDelete = () => {
      deletingPost.value = null
    }
    
    const closeModal = () => {
      showAddPostModal.value = false
      editingPost.value = null
      
      // 重置表单
      Object.assign(postForm, {
        title: '',
        author: '',
        category: '',
        content: '',
        tags: '',
        status: 'draft',
        isPinned: false,
        isFeatured: false
      })
    }
    
    // 生命周期
    onMounted(() => {
      fetchPosts()
    })
    
    return {
      posts,
      searchQuery,
      currentTab,
      currentPage,
      totalPages,
      filteredPosts,
      paginatedPosts,
      publishedCount,
      draftCount,
      flaggedCount,
      showAddPostModal,
      editingPost,
      reviewingPost,
      deletingPost,
      postForm,
      formatDate,
      getStatusText,
      filterPosts,
      editPost,
      savePost,
      reviewPost,
      approvePost,
      rejectPost,
      cancelReview,
      confirmDelete,
      deletePost,
      cancelDelete,
      closeModal
    }
  }
}
</script>

<style scoped>
.post-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 5px 0;
  color: #333;
}

.page-header p {
  margin: 0;
  color: #666;
}

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-tabs {
  display: flex;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.tab {
  padding: 8px 15px;
  background: none;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.tab:hover {
  background-color: #f5f5f5;
}

.tab.active {
  background-color: #4caf50;
  color: white;
}

.search-box {
  position: relative;
  width: 250px;
}

.search-box input {
  width: 100%;
  padding: 8px 35px 8px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.search-box .icon-search {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.posts-table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.posts-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 4px;
  overflow: hidden;
}

.posts-table th,
.posts-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.posts-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.post-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.pinned-badge,
.featured-badge {
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 500;
}

.pinned-badge {
  background-color: #ffeb3b;
  color: #333;
}

.featured-badge {
  background-color: #ff9800;
  color: white;
}

.status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status.published {
  background-color: #e6f7e6;
  color: #2e7d32;
}

.status.draft {
  background-color: #f3f3f3;
  color: #757575;
}

.status.flagged {
  background-color: #fff3e0;
  color: #e65100;
}

.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
}

.page-info {
  color: #666;
}

/* 按钮样式 */
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.btn-primary {
  background-color: #4caf50;
  color: white;
}

.btn-primary:hover {
  background-color: #3d8b40;
}

.btn-secondary {
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-danger {
  background-color: #f44336;
  color: white;
}

.btn-danger:hover {
  background-color: #d32f2f;
}

.btn-warning {
  background-color: #ff9800;
  color: white;
}

.btn-warning:hover {
  background-color: #e68900;
}

.btn-success {
  background-color: #4caf50;
  color: white;
}

.btn-success:hover {
  background-color: #3d8b40;
}

.btn-sm {
  padding: 5px 10px;
  font-size: 12px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.modal-sm {
  max-width: 500px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 15px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.review-post h3 {
  margin-top: 0;
  margin-bottom: 15px;
}

.post-excerpt {
  background-color: #f9f9f9;
  padding: 10px;
  border-radius: 4px;
  margin: 15px 0;
  font-style: italic;
}

.review-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 20px;
}
</style>