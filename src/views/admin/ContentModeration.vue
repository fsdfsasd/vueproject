<template>
  <div class="content-moderation">
    <div class="page-header">
      <h1>内容审核</h1>
      <p>管理平台上的用户内容和举报</p>
    </div>
    
    <div class="actions-bar">
      <div class="filter-tabs">
        <button 
          class="tab" 
          :class="{ active: currentTab === 'pending' }"
          @click="currentTab = 'pending'"
        >
          待审核 ({{ pendingCount }})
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
          :class="{ active: currentTab === 'rejected' }"
          @click="currentTab = 'rejected'"
        >
          已拒绝 ({{ rejectedCount }})
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'reports' }"
          @click="currentTab = 'reports'"
        >
          举报 ({{ reportCount }})
        </button>
      </div>
      <div class="search-box">
        <input 
          type="text" 
          placeholder="搜索内容..." 
          v-model="searchQuery"
          @input="filterContent"
        >
        <i class="icon-search"></i>
      </div>
    </div>
    
    <!-- 内容列表 -->
    <div class="content-list-container">
      <div v-if="currentTab !== 'reports'" class="content-list">
        <div 
          v-for="content in paginatedContent" 
          :key="content.id" 
          class="content-item"
        >
          <div class="content-header">
            <div class="content-type">
              <span class="type-badge" :class="content.type">
                {{ getTypeText(content.type) }}
              </span>
            </div>
            <div class="content-meta">
              <span class="author">作者: {{ content.author }}</span>
              <span class="date">{{ formatDate(content.createdAt) }}</span>
            </div>
          </div>
          
          <div class="content-body">
            <h3 v-if="content.type === 'post'">{{ content.title }}</h3>
            <div class="content-preview">
              {{ content.content.substring(0, 200) }}{{ content.content.length > 200 ? '...' : '' }}
            </div>
            <div v-if="content.attachments && content.attachments.length > 0" class="attachments">
              <span class="attachment-label">附件:</span>
              <span v-for="(attachment, index) in content.attachments" :key="index" class="attachment">
                {{ attachment.name }}
              </span>
            </div>
          </div>
          
          <div class="content-actions">
            <button 
              class="btn btn-sm btn-secondary" 
              @click="viewContent(content)"
            >
              查看详情
            </button>
            <button 
              v-if="currentTab === 'pending'" 
              class="btn btn-sm btn-success" 
              @click="approveContent(content)"
            >
              通过
            </button>
            <button 
              v-if="currentTab === 'pending'" 
              class="btn btn-sm btn-danger" 
              @click="rejectContent(content)"
            >
              拒绝
            </button>
            <button 
              v-if="currentTab === 'approved'" 
              class="btn btn-sm btn-warning" 
              @click="revokeApproval(content)"
            >
              撤销通过
            </button>
            <button 
              class="btn btn-sm btn-danger" 
              @click="deleteContent(content)"
            >
              删除
            </button>
          </div>
        </div>
      </div>
      
      <!-- 举报列表 -->
      <div v-else class="reports-list">
        <div 
          v-for="report in paginatedReports" 
          :key="report.id" 
          class="report-item"
        >
          <div class="report-header">
            <div class="report-info">
              <span class="report-id">#{{ report.id }}</span>
              <span class="report-type">{{ getReportTypeText(report.type) }}</span>
              <span class="report-date">{{ formatDate(report.createdAt) }}</span>
            </div>
            <div class="report-status">
              <span 
                class="status-badge" 
                :class="report.status"
              >
                {{ getReportStatusText(report.status) }}
              </span>
            </div>
          </div>
          
          <div class="report-body">
            <div class="reported-content">
              <h4>被举报内容</h4>
              <div class="content-info">
                <span class="content-type">
                  {{ getTypeText(report.contentType) }}
                </span>
                <span class="content-author">作者: {{ report.contentAuthor }}</span>
                <span class="content-date">{{ formatDate(report.contentCreatedAt) }}</span>
              </div>
              <div class="content-preview">
                {{ report.contentPreview }}
              </div>
            </div>
            
            <div class="report-details">
              <h4>举报详情</h4>
              <div class="reporter-info">
                <span>举报人: {{ report.reporter }}</span>
                <span>举报理由: {{ report.reason }}</span>
              </div>
              <div v-if="report.description" class="report-description">
                {{ report.description }}
              </div>
            </div>
          </div>
          
          <div class="report-actions">
            <button 
              class="btn btn-sm btn-secondary" 
              @click="viewReportedContent(report)"
            >
              查看内容
            </button>
            <button 
              v-if="report.status === 'pending'" 
              class="btn btn-sm btn-success" 
              @click="dismissReport(report)"
            >
              忽略举报
            </button>
            <button 
              v-if="report.status === 'pending'" 
              class="btn btn-sm btn-warning" 
              @click="warnUser(report)"
            >
              警告用户
            </button>
            <button 
              v-if="report.status === 'pending'" 
              class="btn btn-sm btn-danger" 
              @click="removeContent(report)"
            >
              删除内容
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
    
    <!-- 查看内容模态框 -->
    <div v-if="viewingContent" class="modal-overlay" @click="closeContentModal">
      <div class="modal-content modal-lg" @click.stop>
        <div class="modal-header">
          <h2>查看内容详情</h2>
          <button class="close-btn" @click="closeContentModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="content-detail">
            <div class="content-meta">
              <span class="type-badge" :class="viewingContent.type">
                {{ getTypeText(viewingContent.type) }}
              </span>
              <span>作者: {{ viewingContent.author }}</span>
              <span>{{ formatDate(viewingContent.createdAt) }}</span>
            </div>
            <h3 v-if="viewingContent.type === 'post'">{{ viewingContent.title }}</h3>
            <div class="content-full">
              {{ viewingContent.content }}
            </div>
            <div v-if="viewingContent.attachments && viewingContent.attachments.length > 0" class="attachments-full">
              <h4>附件</h4>
              <ul>
                <li v-for="(attachment, index) in viewingContent.attachments" :key="index">
                  {{ attachment.name }} ({{ formatFileSize(attachment.size) }})
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeContentModal">关闭</button>
          <button 
            v-if="viewingContent.status === 'pending'" 
            class="btn btn-success" 
            @click="approveContentFromModal"
          >
            通过
          </button>
          <button 
            v-if="viewingContent.status === 'pending'" 
            class="btn btn-danger" 
            @click="rejectContentFromModal"
          >
            拒绝
          </button>
        </div>
      </div>
    </div>
    
    <!-- 拒绝内容模态框 -->
    <div v-if="rejectingContent" class="modal-overlay" @click="cancelReject">
      <div class="modal-content modal-sm" @click.stop>
        <div class="modal-header">
          <h2>拒绝内容</h2>
        </div>
        <div class="modal-body">
          <p>确定要拒绝这条内容吗？</p>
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
  name: 'ContentModeration',
  setup() {
    // 数据
    const contentList = ref([])
    const reportsList = ref([])
    const searchQuery = ref('')
    const currentTab = ref('pending')
    const currentPage = ref(1)
    const itemsPerPage = 10
    const viewingContent = ref(null)
    const rejectingContent = ref(null)
    const rejectReason = ref('')
    
    // 计算属性
    const filteredContent = computed(() => {
      let result = contentList.value
      
      // 按标签页过滤
      if (currentTab.value === 'pending') {
        result = result.filter(item => item.status === 'pending')
      } else if (currentTab.value === 'approved') {
        result = result.filter(item => item.status === 'approved')
      } else if (currentTab.value === 'rejected') {
        result = result.filter(item => item.status === 'rejected')
      }
      
      // 按搜索查询过滤
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(item => 
          (item.title && item.title.toLowerCase().includes(query)) ||
          item.content.toLowerCase().includes(query) ||
          item.author.toLowerCase().includes(query)
        )
      }
      
      return result
    })
    
    const filteredReports = computed(() => {
      let result = reportsList.value
      
      // 按搜索查询过滤
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(report => 
          report.contentPreview.toLowerCase().includes(query) ||
          report.contentAuthor.toLowerCase().includes(query) ||
          report.reporter.toLowerCase().includes(query) ||
          report.reason.toLowerCase().includes(query)
        )
      }
      
      return result
    })
    
    const totalPages = computed(() => {
      if (currentTab.value === 'reports') {
        return Math.ceil(filteredReports.value.length / itemsPerPage)
      }
      return Math.ceil(filteredContent.value.length / itemsPerPage)
    })
    
    const paginatedContent = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return filteredContent.value.slice(start, end)
    })
    
    const paginatedReports = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return filteredReports.value.slice(start, end)
    })
    
    const pendingCount = computed(() => {
      return contentList.value.filter(item => item.status === 'pending').length
    })
    
    const approvedCount = computed(() => {
      return contentList.value.filter(item => item.status === 'approved').length
    })
    
    const rejectedCount = computed(() => {
      return contentList.value.filter(item => item.status === 'rejected').length
    })
    
    const reportCount = computed(() => {
      return reportsList.value.filter(report => report.status === 'pending').length
    })
    
    // 方法
    const fetchContent = () => {
      // 模拟从API获取内容数据
      contentList.value = [
        {
          id: 1,
          type: 'post',
          title: '《艾尔登法环》全Boss攻略指南',
          content: '这是一篇关于《艾尔登法环》全Boss攻略的详细指南，包含所有Boss的打法技巧和注意事项...',
          author: '游戏达人',
          createdAt: '2023-05-15',
          status: 'pending',
          attachments: [
            { name: 'elden_ring_boss_guide.pdf', size: 2048576 }
          ]
        },
        {
          id: 2,
          type: 'comment',
          content: '这个攻略写得很好，但是我觉得有些Boss的打法还可以优化，比如玛莲妮亚的第二阶段...',
          author: '资深玩家',
          createdAt: '2023-05-16',
          status: 'approved'
        },
        {
          id: 3,
          type: 'post',
          title: '《塞尔达传说：王国之泪》深度评测',
          content: '《塞尔达传说：王国之泪》是任天堂最新推出的开放世界冒险游戏，本作在前作的基础上增加了许多新元素...',
          author: '游戏评论家',
          createdAt: '2023-05-20',
          status: 'approved'
        },
        {
          id: 4,
          type: 'comment',
          content: '垃圾游戏，不推荐任何人玩！浪费时间和金钱！',
          author: '愤怒玩家',
          createdAt: '2023-05-21',
          status: 'rejected'
        }
      ]
    }
    
    const fetchReports = () => {
      // 模拟从API获取举报数据
      reportsList.value = [
        {
          id: 1,
          type: 'spam',
          status: 'pending',
          reporter: '热心用户',
          reason: '垃圾信息',
          description: '这个用户在多个帖子下发布相同的广告链接，明显是垃圾信息',
          contentType: 'comment',
          contentAuthor: '广告机器人',
          contentPreview: '快来访问我的网站，免费领取游戏道具！http://spam.example.com',
          contentCreatedAt: '2023-05-25',
          createdAt: '2023-05-26'
        },
        {
          id: 2,
          type: 'inappropriate',
          status: 'pending',
          reporter: '普通用户',
          reason: '不当言论',
          description: '该用户在评论中使用了攻击性语言',
          contentType: 'comment',
          contentAuthor: '暴躁玩家',
          contentPreview: '你们这群菜鸟，连这个Boss都打不过，真丢人！',
          contentCreatedAt: '2023-05-24',
          createdAt: '2023-05-25'
        },
        {
          id: 3,
          type: 'copyright',
          status: 'resolved',
          reporter: '版权所有者',
          reason: '版权侵权',
          description: '该帖子未经授权转载了我的原创内容',
          contentType: 'post',
          contentAuthor: '转载者',
          contentPreview: '以下是我整理的《艾尔登法环》全Boss攻略...',
          contentCreatedAt: '2023-05-20',
          createdAt: '2023-05-22'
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
    
    const getTypeText = (type) => {
      const typeMap = {
        'post': '帖子',
        'comment': '评论',
        'message': '私信'
      }
      return typeMap[type] || type
    }
    
    const getReportTypeText = (type) => {
      const typeMap = {
        'spam': '垃圾信息',
        'inappropriate': '不当言论',
        'copyright': '版权侵权',
        'harassment': '骚扰',
        'other': '其他'
      }
      return typeMap[type] || type
    }
    
    const getReportStatusText = (status) => {
      const statusMap = {
        'pending': '待处理',
        'resolved': '已处理',
        'dismissed': '已忽略'
      }
      return statusMap[status] || status
    }
    
    const filterContent = () => {
      currentPage.value = 1
    }
    
    const viewContent = (content) => {
      viewingContent.value = content
    }
    
    const viewReportedContent = (report) => {
      // 在实际应用中，这里应该获取完整的内容信息
      const content = {
        id: report.contentId,
        type: report.contentType,
        author: report.contentAuthor,
        createdAt: report.contentCreatedAt,
        content: report.contentFull || report.contentPreview,
        status: 'pending'
      }
      
      if (report.contentType === 'post') {
        content.title = report.contentTitle || '帖子标题'
      }
      
      viewingContent.value = content
    }
    
    const closeContentModal = () => {
      viewingContent.value = null
    }
    
    const approveContent = (content) => {
      const index = contentList.value.findIndex(item => item.id === content.id)
      if (index !== -1) {
        contentList.value[index].status = 'approved'
      }
    }
    
    const approveContentFromModal = () => {
      if (viewingContent.value) {
        approveContent(viewingContent.value)
        closeContentModal()
      }
    }
    
    const rejectContent = (content) => {
      rejectingContent.value = content
      rejectReason.value = ''
    }
    
    const rejectContentFromModal = () => {
      if (viewingContent.value) {
        rejectContent(viewingContent.value)
        closeContentModal()
      }
    }
    
    const confirmReject = () => {
      if (rejectingContent.value) {
        const index = contentList.value.findIndex(item => item.id === rejectingContent.value.id)
        if (index !== -1) {
          contentList.value[index].status = 'rejected'
          contentList.value[index].rejectReason = rejectReason.value
        }
      }
      cancelReject()
    }
    
    const cancelReject = () => {
      rejectingContent.value = null
      rejectReason.value = ''
    }
    
    const revokeApproval = (content) => {
      const index = contentList.value.findIndex(item => item.id === content.id)
      if (index !== -1) {
        contentList.value[index].status = 'pending'
      }
    }
    
    const deleteContent = (content) => {
      if (confirm(`确定要删除这条内容吗？此操作不可撤销。`)) {
        contentList.value = contentList.value.filter(item => item.id !== content.id)
      }
    }
    
    const dismissReport = (report) => {
      const index = reportsList.value.findIndex(r => r.id === report.id)
      if (index !== -1) {
        reportsList.value[index].status = 'dismissed'
      }
    }
    
    const warnUser = (report) => {
      if (confirm(`确定要警告用户 "${report.contentAuthor}" 吗？`)) {
        // 在实际应用中，这里应该发送警告给用户
        alert(`已向用户 "${report.contentAuthor}" 发送警告`)
        
        const index = reportsList.value.findIndex(r => r.id === report.id)
        if (index !== -1) {
          reportsList.value[index].status = 'resolved'
        }
      }
    }
    
    const removeContent = (report) => {
      if (confirm(`确定要删除被举报的内容吗？此操作不可撤销。`)) {
        // 在实际应用中，这里应该删除被举报的内容
        alert('已删除被举报的内容')
        
        const index = reportsList.value.findIndex(r => r.id === report.id)
        if (index !== -1) {
          reportsList.value[index].status = 'resolved'
        }
      }
    }
    
    // 生命周期
    onMounted(() => {
      fetchContent()
      fetchReports()
    })
    
    return {
      contentList,
      reportsList,
      searchQuery,
      currentTab,
      currentPage,
      totalPages,
      paginatedContent,
      paginatedReports,
      pendingCount,
      approvedCount,
      rejectedCount,
      reportCount,
      viewingContent,
      rejectingContent,
      rejectReason,
      formatDate,
      formatFileSize,
      getTypeText,
      getReportTypeText,
      getReportStatusText,
      filterContent,
      viewContent,
      viewReportedContent,
      closeContentModal,
      approveContent,
      approveContentFromModal,
      rejectContent,
      rejectContentFromModal,
      confirmReject,
      cancelReject,
      revokeApproval,
      deleteContent,
      dismissReport,
      warnUser,
      removeContent
    }
  }
}
</script>

<style scoped>
.content-moderation {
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

.content-list-container {
  margin-bottom: 20px;
}

.content-list,
.reports-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.content-item,
.report-item {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.content-header,
.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.type-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.type-badge.post {
  background-color: #e3f2fd;
  color: #1565c0;
}

.type-badge.comment {
  background-color: #f3e5f5;
  color: #7b1fa2;
}

.type-badge.message {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.content-meta,
.report-info {
  display: flex;
  gap: 15px;
  font-size: 14px;
  color: #666;
}

.content-body,
.report-body {
  margin-bottom: 15px;
}

.content-body h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
  color: #333;
}

.content-preview {
  color: #555;
  line-height: 1.5;
  margin-bottom: 10px;
}

.attachments {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.attachment-label {
  font-weight: 500;
  color: #666;
}

.attachment {
  background-color: #f5f5f5;
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 12px;
}

.content-actions,
.report-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.report-body {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.reported-content,
.report-details {
  padding: 15px;
  border-radius: 4px;
}

.reported-content {
  background-color: #f9f9f9;
}

.report-details {
  background-color: #fff8e1;
}

.reported-content h4,
.report-details h4 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #333;
}

.content-info {
  display: flex;
  gap: 15px;
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.reporter-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 14px;
}

.report-description {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 10px;
  border-radius: 4px;
  font-style: italic;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.pending {
  background-color: #fff3e0;
  color: #e65100;
}

.status-badge.resolved {
  background-color: #e6f7e6;
  color: #2e7d32;
}

.status-badge.dismissed {
  background-color: #f3f3f3;
  color: #757575;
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

.content-detail {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.content-detail .content-meta {
  display: flex;
  gap: 15px;
  font-size: 14px;
  color: #666;
}

.content-detail h3 {
  margin: 0;
  font-size: 20px;
  color: #333;
}

.content-full {
  line-height: 1.6;
  white-space: pre-wrap;
}

.attachments-full h4 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #333;
}

.attachments-full ul {
  margin: 0;
  padding-left: 20px;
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
</style>