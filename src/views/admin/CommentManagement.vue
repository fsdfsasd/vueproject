<template>
  <div class="comment-management">
    <div class="page-header">
      <h1>评论管理</h1>
      <p>管理平台上的用户评论</p>
    </div>
    
    <div class="actions-bar">
      <div class="filter-tabs">
        <button 
          class="tab" 
          :class="{ active: currentTab === 'all' }"
          @click="currentTab = 'all'"
        >
          全部 ({{ allCount }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'approved' }"
          @click="currentTab = 'approved'"
        >
          已通过 ({{ approvedCount }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'pending' }"
          @click="currentTab = 'pending'"
        >
          待审核 ({{ pendingCount }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'rejected' }"
          @click="currentTab = 'rejected'"
        >
          已拒绝 ({{ rejectedCount }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'reported' }"
          @click="currentTab = 'reported'"
        >
          被举报 ({{ reportedCount }})
        </button>
      </div>
      <div class="search-box">
        <input 
          type="text" 
          placeholder="搜索评论..." 
          v-model="searchQuery"
          @input="filterComments"
        >
        <i class="icon-search"></i>
      </div>
      <div class="sort-dropdown">
        <select v-model="sortOption" @change="sortComments">
          <option value="newest">最新发布</option>
          <option value="oldest">最早发布</option>
          <option value="most-liked">点赞最多</option>
          <option value="most-reports">举报最多</option>
        </select>
      </div>
    </div>
    
    <!-- 评论列表 -->
    <div class="comments-list-container">
      <div class="comments-list">
        <div 
          v-for="comment in paginatedComments" 
          :key="comment.id" 
          class="comment-item"
        >
          <div class="comment-header">
            <div class="comment-author">
              <div class="author-avatar">
                <img :src="comment.authorAvatar" :alt="comment.author">
              </div>
              <div class="author-info">
                <h4>{{ comment.author }}</h4>
                <span class="comment-date">{{ formatDate(comment.createdAt) }}</span>
              </div>
            </div>
            <div class="comment-status">
              <span 
                class="status-badge" 
                :class="comment.status"
              >
                {{ getStatusText(comment.status) }}
              </span>
            </div>
          </div>
          
          <div class="comment-context">
            <div class="post-info">
              <span class="label">回复帖子:</span>
              <a href="#" class="post-title" @click.prevent="viewPost(comment.postId)">
                {{ comment.postTitle }}
              </a>
            </div>
          </div>
          
          <div class="comment-body">
            <p>{{ comment.content }}</p>
          </div>
          
          <div v-if="comment.attachments && comment.attachments.length > 0" class="comment-attachments">
            <div class="attachment-label">附件:</div>
            <div class="attachment-list">
              <div 
                v-for="(attachment, index) in comment.attachments" 
                :key="index" 
                class="attachment-item"
              >
                <i class="icon-file"></i>
                <span>{{ attachment.name }}</span>
                <span class="attachment-size">({{ formatFileSize(attachment.size) }})</span>
              </div>
            </div>
          </div>
          
          <div class="comment-stats">
            <div class="stat-item">
              <i class="icon-like"></i>
              <span>{{ comment.likes }}</span>
            </div>
            <div class="stat-item">
              <i class="icon-dislike"></i>
              <span>{{ comment.dislikes }}</span>
            </div>
            <div v-if="comment.reports > 0" class="stat-item reported">
              <i class="icon-report"></i>
              <span>{{ comment.reports }} 举报</span>
            </div>
          </div>
          
          <div class="comment-actions">
            <button 
              class="btn btn-sm btn-secondary" 
              @click="viewComment(comment)"
            >
              查看详情
            </button>
            <button 
              v-if="comment.status === 'pending'" 
              class="btn btn-sm btn-success" 
              @click="approveComment(comment)"
            >
              通过
            </button>
            <button 
              v-if="comment.status === 'pending'" 
              class="btn btn-sm btn-danger" 
              @click="rejectComment(comment)"
            >
              拒绝
            </button>
            <button 
              v-if="comment.status === 'approved'" 
              class="btn btn-sm btn-warning" 
              @click="revokeApproval(comment)"
            >
              撤销通过
            </button>
            <button 
              class="btn btn-sm btn-danger" 
              @click="deleteComment(comment)"
            >
              删除
            </button>
          </div>
        </div>
      </div>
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
    
    <!-- 查看评论模态框 -->
    <div v-if="viewingComment" class="modal-overlay" @click="closeCommentModal">
      <div class="modal-content modal-lg" @click.stop>
        <div class="modal-header">
          <h2>查看评论详情</h2>
          <button class="close-btn" @click="closeCommentModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="comment-detail">
            <div class="comment-header-detail">
              <div class="author-avatar">
                <img :src="viewingComment.authorAvatar" :alt="viewingComment.author">
              </div>
              <div class="author-info">
                <h3>{{ viewingComment.author }}</h3>
                <span class="comment-date">{{ formatDate(viewingComment.createdAt) }}</span>
              </div>
              <div class="comment-status">
                <span 
                  class="status-badge" 
                  :class="viewingComment.status"
                >
                  {{ getStatusText(viewingComment.status) }}
                </span>
              </div>
            </div>
            
            <div class="comment-context-detail">
              <div class="post-info">
                <span class="label">回复帖子:</span>
                <a href="#" class="post-title" @click.prevent="viewPost(viewingComment.postId)">
                  {{ viewingComment.postTitle }}
                </a>
              </div>
            </div>
            
            <div class="comment-body-detail">
              <p>{{ viewingComment.content }}</p>
            </div>
            
            <div v-if="viewingComment.attachments && viewingComment.attachments.length > 0" class="comment-attachments-detail">
              <h4>附件</h4>
              <div class="attachment-list">
                <div 
                  v-for="(attachment, index) in viewingComment.attachments" 
                  :key="index" 
                  class="attachment-item"
                >
                  <i class="icon-file"></i>
                  <span>{{ attachment.name }}</span>
                  <span class="attachment-size">({{ formatFileSize(attachment.size) }})</span>
                </div>
              </div>
            </div>
            
            <div class="comment-stats-detail">
              <div class="stat-item">
                <i class="icon-like"></i>
                <span>{{ viewingComment.likes }} 点赞</span>
              </div>
              <div class="stat-item">
                <i class="icon-dislike"></i>
                <span>{{ viewingComment.dislikes }} 踩</span>
              </div>
              <div v-if="viewingComment.reports > 0" class="stat-item reported">
                <i class="icon-report"></i>
                <span>{{ viewingComment.reports }} 举报</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeCommentModal">关闭</button>
          <button 
            v-if="viewingComment.status === 'pending'" 
            class="btn btn-success" 
            @click="approveCommentFromModal"
          >
            通过
          </button>
          <button 
            v-if="viewingComment.status === 'pending'" 
            class="btn btn-danger" 
            @click="rejectCommentFromModal"
          >
            拒绝
          </button>
        </div>
      </div>
    </div>
    
    <!-- 拒绝评论模态框 -->
    <div v-if="rejectingComment" class="modal-overlay" @click="cancelReject">
      <div class="modal-content modal-sm" @click.stop>
        <div class="modal-header">
          <h2>拒绝评论</h2>
        </div>
        <div class="modal-body">
          <p>确定要拒绝这条评论吗？</p>
          <div class="form-group">
            <label for="rejectReason">拒绝原因</label>
            <textarea id="rejectReason" v-model="rejectReason" rows="3"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="cancelReject">取消</button>
          <button class="btn btn-danger" @click="confirmReject">确认拒绝</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'

export default {
  name: 'CommentManagement',
  setup() {
    // 数据
    const commentsList = ref([])
    const searchQuery = ref('')
    const currentTab = ref('all')
    const sortOption = ref('newest')
    const currentPage = ref(1)
    const itemsPerPage = 10
    const viewingComment = ref(null)
    const rejectingComment = ref(null)
    const rejectReason = ref('')
    
    // 计算属性
    const filteredComments = computed(() => {
      let result = [...commentsList.value]
      
      // 按标签页过滤
      if (currentTab.value === 'approved') {
        result = result.filter(comment => comment.status === 'approved')
      } else if (currentTab.value === 'pending') {
        result = result.filter(comment => comment.status === 'pending')
      } else if (currentTab.value === 'rejected') {
        result = result.filter(comment => comment.status === 'rejected')
      } else if (currentTab.value === 'reported') {
        result = result.filter(comment => comment.reports > 0)
      }
      
      // 按搜索查询过滤
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(comment => 
          comment.content.toLowerCase().includes(query) ||
          comment.author.toLowerCase().includes(query) ||
          comment.postTitle.toLowerCase().includes(query)
        )
      }
      
      // 排序
      if (sortOption.value === 'newest') {
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      } else if (sortOption.value === 'oldest') {
        result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      } else if (sortOption.value === 'most-liked') {
        result.sort((a, b) => b.likes - a.likes)
      } else if (sortOption.value === 'most-reports') {
        result.sort((a, b) => b.reports - a.reports)
      }
      
      return result
    })
    
    const totalPages = computed(() => {
      return Math.ceil(filteredComments.value.length / itemsPerPage)
    })
    
    const paginatedComments = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return filteredComments.value.slice(start, end)
    })
    
    const allCount = computed(() => {
      return commentsList.value.length
    })
    
    const approvedCount = computed(() => {
      return commentsList.value.filter(comment => comment.status === 'approved').length
    })
    
    const pendingCount = computed(() => {
      return commentsList.value.filter(comment => comment.status === 'pending').length
    })
    
    const rejectedCount = computed(() => {
      return commentsList.value.filter(comment => comment.status === 'rejected').length
    })
    
    const reportedCount = computed(() => {
      return commentsList.value.filter(comment => comment.reports > 0).length
    })
    
    // 方法
    const fetchComments = () => {
      // 模拟从API获取评论数据
      commentsList.value = [
        {
          id: 1,
          author: '游戏爱好者',
          authorAvatar: 'https://picsum.photos/seed/user1/40/40.jpg',
          content: '这个攻略写得很好，但是我觉得有些Boss的打法还可以优化，比如玛莲妮亚的第二阶段，可以用水龟流打法...',
          postId: 1,
          postTitle: '《艾尔登法环》全Boss攻略指南',
          createdAt: '2023-05-16',
          status: 'approved',
          likes: 45,
          dislikes: 2,
          reports: 0,
          attachments: []
        },
        {
          id: 2,
          author: '新手玩家',
          authorAvatar: 'https://picsum.photos/seed/user2/40/40.jpg',
          content: '看完评测后决定入手了，果然没有失望！游戏画面和玩法都很棒，就是难度有点高，新手可能不太友好。',
          postId: 2,
          postTitle: '《塞尔达传说：王国之泪》深度评测',
          createdAt: '2023-05-21',
          status: 'approved',
          likes: 32,
          dislikes: 5,
          reports: 0,
          attachments: []
        },
        {
          id: 3,
          author: '暴躁老哥',
          authorAvatar: 'https://picsum.photos/seed/user3/40/40.jpg',
          content: '垃圾游戏，不推荐任何人玩！浪费时间和金钱！',
          postId: 3,
          postTitle: 'PS5独占游戏推荐清单',
          createdAt: '2023-05-21',
          status: 'rejected',
          likes: 1,
          dislikes: 28,
          reports: 5,
          attachments: []
        },
        {
          id: 4,
          author: '资深玩家',
          authorAvatar: 'https://picsum.photos/seed/user4/40/40.jpg',
          content: '推荐清单很全面，但是我觉得还应该加上《战神：诸神黄昏》，这款游戏绝对是PS5必玩的。',
          postId: 3,
          postTitle: 'PS5独占游戏推荐清单',
          createdAt: '2023-05-19',
          status: 'approved',
          likes: 28,
          dislikes: 3,
          reports: 0,
          attachments: []
        },
        {
          id: 5,
          author: '广告机器人',
          authorAvatar: 'https://picsum.photos/seed/user5/40/40.jpg',
          content: '快来访问我的网站，免费领取游戏道具！http://spam.example.com',
          postId: 1,
          postTitle: '《艾尔登法环》全Boss攻略指南',
          createdAt: '2023-05-25',
          status: 'pending',
          likes: 0,
          dislikes: 15,
          reports: 8,
          attachments: []
        },
        {
          id: 6,
          author: '技术宅',
          authorAvatar: 'https://picsum.photos/seed/user6/40/40.jpg',
          content: '我整理了一份详细的配置文件，可以优化游戏性能，有需要的朋友可以下载试试看。',
          postId: 4,
          postTitle: '《星空》首发体验分享',
          createdAt: '2023-05-23',
          status: 'pending',
          likes: 12,
          dislikes: 1,
          reports: 0,
          attachments: [
            { name: 'starfield_optimization.ini', size: 2048 }
          ]
        }
      ]
    }
    
    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString()
    }
    
    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }
    
    const getStatusText = (status) => {
      const statusMap = {
        'approved': '已通过',
        'pending': '待审核',
        'rejected': '已拒绝'
      }
      return statusMap[status] || status
    }
    
    const filterComments = () => {
      currentPage.value = 1
    }
    
    const sortComments = () => {
      currentPage.value = 1
    }
    
    const viewComment = (comment) => {
      viewingComment.value = comment
    }
    
    const viewPost = (postId) => {
      // 在实际应用中，这里应该跳转到帖子详情页
      alert(`跳转到帖子 #${postId}`)
    }
    
    const closeCommentModal = () => {
      viewingComment.value = null
    }
    
    const approveComment = (comment) => {
      const index = commentsList.value.findIndex(item => item.id === comment.id)
      if (index !== -1) {
        commentsList.value[index].status = 'approved'
      }
    }
    
    const approveCommentFromModal = () => {
      if (viewingComment.value) {
        approveComment(viewingComment.value)
        closeCommentModal()
      }
    }
    
    const rejectComment = (comment) => {
      rejectingComment.value = comment
      rejectReason.value = ''
    }
    
    const rejectCommentFromModal = () => {
      if (viewingComment.value) {
        rejectComment(viewingComment.value)
        closeCommentModal()
      }
    }
    
    const confirmReject = () => {
      if (rejectingComment.value) {
        const index = commentsList.value.findIndex(item => item.id === rejectingComment.value.id)
        if (index !== -1) {
          commentsList.value[index].status = 'rejected'
          commentsList.value[index].rejectReason = rejectReason.value
        }
      }
      cancelReject()
    }
    
    const cancelReject = () => {
      rejectingComment.value = null
      rejectReason.value = ''
    }
    
    const revokeApproval = (comment) => {
      const index = commentsList.value.findIndex(item => item.id === comment.id)
      if (index !== -1) {
        commentsList.value[index].status = 'pending'
      }
    }
    
    const deleteComment = (comment) => {
      if (confirm(`确定要删除这条评论吗？此操作不可撤销。`)) {
        commentsList.value = commentsList.value.filter(item => item.id !== comment.id)
      }
    }
    
    // 生命周期
    onMounted(() => {
      fetchComments()
    })
    
    return {
      commentsList,
      searchQuery,
      currentTab,
      sortOption,
      currentPage,
      totalPages,
      paginatedComments,
      allCount,
      approvedCount,
      pendingCount,
      rejectedCount,
      reportedCount,
      viewingComment,
      rejectingComment,
      rejectReason,
      formatDate,
      formatFileSize,
      getStatusText,
      filterComments,
      sortComments,
      viewComment,
      viewPost,
      closeCommentModal,
      approveComment,
      approveCommentFromModal,
      rejectComment,
      rejectCommentFromModal,
      confirmReject,
      cancelReject,
      revokeApproval,
      deleteComment
    }
  }
}
</script>

<style scoped>
.comment-management {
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

.sort-dropdown select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.comments-list-container {
  margin-bottom: 20px;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.comment-item {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.comment-author {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-info h4 {
  margin: 0 0 5px 0;
  font-size: 16px;
  color: #333;
}

.comment-date {
  font-size: 14px;
  color: #666;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.approved {
  background-color: #e6f7e6;
  color: #2e7d32;
}

.status-badge.pending {
  background-color: #fff3e0;
  color: #e65100;
}

.status-badge.rejected {
  background-color: #ffebee;
  color: #c62828;
}

.comment-context {
  margin-bottom: 15px;
}

.post-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.post-info .label {
  color: #666;
}

.post-title {
  color: #4285f4;
  text-decoration: none;
}

.post-title:hover {
  text-decoration: underline;
}

.comment-body {
  margin-bottom: 15px;
}

.comment-body p {
  margin: 0;
  line-height: 1.5;
  color: #333;
}

.comment-attachments {
  margin-bottom: 15px;
}

.attachment-label {
  font-size: 14px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
}

.attachment-size {
  color: #666;
  font-size: 12px;
}

.comment-stats {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: #666;
}

.stat-item.reported {
  color: #e65100;
}

.comment-actions {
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
  background-color: #4285f4;
  color: white;
}

.btn-primary:hover {
  background-color: #3367d6;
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
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.modal-lg {
  max-width: 900px;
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

.comment-detail {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-header-detail {
  display: flex;
  align-items: center;
  gap: 15px;
}

.comment-context-detail {
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.comment-body-detail p {
  margin: 0;
  line-height: 1.6;
  white-space: pre-wrap;
}

.comment-attachments-detail h4 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #333;
}

.comment-stats-detail {
  display: flex;
  gap: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  resize: vertical;
}

/* 图标样式 */
.icon-search::before {
  content: "🔍";
}

.icon-like::before {
  content: "👍";
}

.icon-dislike::before {
  content: "👎";
}

.icon-report::before {
  content: "⚠️";
}

.icon-file::before {
  content: "📄";
}
</style>