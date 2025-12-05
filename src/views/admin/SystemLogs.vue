<template>
  <div class="system-logs">
    <div class="page-header">
      <h1>系统日志</h1>
      <p>查看和管理系统运行日志</p>
    </div>
    
    <div class="filters-container">
      <div class="filter-group">
        <label for="logLevel">日志级别:</label>
        <select id="logLevel" v-model="filters.level" @change="fetchLogs">
          <option value="">全部</option>
          <option value="error">错误</option>
          <option value="warn">警告</option>
          <option value="info">信息</option>
          <option value="debug">调试</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label for="logSource">日志来源:</label>
        <select id="logSource" v-model="filters.source" @change="fetchLogs">
          <option value="">全部</option>
          <option value="system">系统</option>
          <option value="auth">认证</option>
          <option value="admin">管理</option>
          <option value="api">API</option>
          <option value="database">数据库</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label for="dateRange">时间范围:</label>
        <select id="dateRange" v-model="filters.dateRange" @change="handleDateRangeChange">
          <option value="1h">最近1小时</option>
          <option value="24h">最近24小时</option>
          <option value="7d">最近7天</option>
          <option value="30d">最近30天</option>
          <option value="custom">自定义</option>
        </select>
      </div>
      
      <div v-if="filters.dateRange === 'custom'" class="filter-group date-range">
        <input 
          type="datetime-local" 
          v-model="filters.startDate" 
          @change="fetchLogs"
        >
        <span>至</span>
        <input 
          type="datetime-local" 
          v-model="filters.endDate" 
          @change="fetchLogs"
        >
      </div>
      
      <div class="filter-group search-box">
        <input 
          type="text" 
          placeholder="搜索日志内容..." 
          v-model="filters.search"
          @keyup.enter="fetchLogs"
        >
        <button class="btn btn-primary" @click="fetchLogs">搜索</button>
      </div>
      
      <div class="filter-group actions">
        <button class="btn btn-secondary" @click="refreshLogs">
          <i class="icon-refresh"></i> 刷新
        </button>
        <button class="btn btn-secondary" @click="exportLogs">
          <i class="icon-download"></i> 导出
        </button>
        <button class="btn btn-danger" @click="clearLogs" :disabled="!hasLogs">
          <i class="icon-trash"></i> 清空
        </button>
      </div>
    </div>
    
    <div class="logs-container">
      <div v-if="loading" class="loading-indicator">
        <div class="spinner"></div>
        <p>加载日志中...</p>
      </div>
      
      <div v-else-if="!hasLogs" class="empty-state">
        <i class="icon-empty"></i>
        <p>暂无日志记录</p>
      </div>
      
      <div v-else class="logs-list">
        <div 
          v-for="log in logs" 
          :key="log.id" 
          class="log-item"
          :class="['log-' + log.level]"
          @click="toggleLogDetail(log.id)"
        >
          <div class="log-header">
            <div class="log-level">
              <span :class="'badge-' + log.level">{{ getLevelText(log.level) }}</span>
            </div>
            <div class="log-time">{{ formatDateTime(log.timestamp) }}</div>
            <div class="log-source">{{ getSourceText(log.source) }}</div>
            <div class="log-actions">
              <button 
                class="btn-icon" 
                @click.stop="toggleLogDetail(log.id)"
                :title="expandedLogs.includes(log.id) ? '收起' : '展开'"
              >
                <i :class="expandedLogs.includes(log.id) ? 'icon-chevron-up' : 'icon-chevron-down'"></i>
              </button>
            </div>
          </div>
          
          <div class="log-summary">{{ log.message }}</div>
          
          <div v-if="expandedLogs.includes(log.id)" class="log-detail">
            <div class="log-detail-section">
              <h4>详细信息</h4>
              <pre>{{ log.details }}</pre>
            </div>
            
            <div v-if="log.stackTrace" class="log-detail-section">
              <h4>堆栈跟踪</h4>
              <pre>{{ log.stackTrace }}</pre>
            </div>
            
            <div v-if="log.context" class="log-detail-section">
              <h4>上下文信息</h4>
              <pre>{{ JSON.stringify(log.context, null, 2) }}</pre>
            </div>
            
            <div v-if="log.userId" class="log-detail-section">
              <h4>用户信息</h4>
              <p>用户ID: {{ log.userId }}</p>
              <p v-if="log.userName">用户名: {{ log.userName }}</p>
              <p v-if="log.userIp">IP地址: {{ log.userIp }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="hasLogs" class="pagination">
        <button 
          class="btn btn-secondary" 
          :disabled="currentPage === 1" 
          @click="currentPage--"
        >
          上一页
        </button>
        <span class="page-info">第 {{ currentPage }} 页，共 {{ totalPages }} 页 ({{ totalLogs }} 条记录)</span>
        <button 
          class="btn btn-secondary" 
          :disabled="currentPage === totalPages" 
          @click="currentPage++"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue'

export default {
  name: 'SystemLogs',
  setup() {
    // 数据
    const loading = ref(false)
    const logs = ref([])
    const expandedLogs = ref([])
    const currentPage = ref(1)
    const pageSize = ref(20)
    const totalLogs = ref(0)
    
    // 过滤器
    const filters = reactive({
      level: '',
      source: '',
      dateRange: '24h',
      startDate: '',
      endDate: '',
      search: ''
    })
    
    // 计算属性
    const hasLogs = computed(() => logs.value.length > 0)
    
    const totalPages = computed(() => Math.ceil(totalLogs.value / pageSize.value))
    
    // 方法
    const fetchLogs = async () => {
      loading.value = true
      
      try {
        // 在实际应用中，这里应该调用API获取日志数据
        // const response = await api.getLogs({ ...filters, page: currentPage.value, pageSize: pageSize.value })
        // logs.value = response.data.logs
        // totalLogs.value = response.data.total
        
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // 生成模拟日志数据
        const mockLogs = generateMockLogs()
        logs.value = mockLogs
        totalLogs.value = mockLogs.length
      } catch (error) {
        console.error('获取日志失败:', error)
      } finally {
        loading.value = false
      }
    }
    
    const generateMockLogs = () => {
      const levels = ['error', 'warn', 'info', 'debug']
      const sources = ['system', 'auth', 'admin', 'api', 'database']
      const messages = [
        '用户登录成功',
        '数据库连接失败',
        'API请求超时',
        '管理员操作: 删除用户',
        '系统启动完成',
        '文件上传失败',
        '权限验证失败',
        '缓存更新完成',
        '邮件发送成功',
        '密码重置请求'
      ]
      
      const mockLogs = []
      const now = new Date()
      
      for (let i = 0; i < 50; i++) {
        const timestamp = new Date(now.getTime() - i * 30 * 60 * 1000) // 每30分钟一条日志
        const level = levels[Math.floor(Math.random() * levels.length)]
        const source = sources[Math.floor(Math.random() * sources.length)]
        const message = messages[Math.floor(Math.random() * messages.length)]
        
        const log = {
          id: `log-${i + 1}`,
          level,
          source,
          timestamp: timestamp.toISOString(),
          message,
          details: `这是日志 ${i + 1} 的详细信息`,
          stackTrace: level === 'error' ? `Error: ${message}\n  at Function.example (file.js:10:5)\n  at Object.execute (script.js:25:10)` : null,
          context: level === 'error' || level === 'warn' ? {
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            requestId: `req-${Math.random().toString(36).substring(2, 10)}`,
            sessionId: `sess-${Math.random().toString(36).substring(2, 10)}`
          } : null,
          userId: Math.random() > 0.5 ? Math.floor(Math.random() * 1000) : null,
          userName: Math.random() > 0.5 ? `用户${Math.floor(Math.random() * 100)}` : null,
          userIp: Math.random() > 0.5 ? `192.168.1.${Math.floor(Math.random() * 255)}` : null
        }
        
        // 应用过滤器
        if (filters.level && log.level !== filters.level) continue
        if (filters.source && log.source !== filters.source) continue
        if (filters.search && !log.message.includes(filters.search)) continue
        
        mockLogs.push(log)
      }
      
      return mockLogs
    }
    
    const toggleLogDetail = (logId) => {
      const index = expandedLogs.value.indexOf(logId)
      if (index === -1) {
        expandedLogs.value.push(logId)
      } else {
        expandedLogs.value.splice(index, 1)
      }
    }
    
    const handleDateRangeChange = () => {
      if (filters.dateRange !== 'custom') {
        filters.startDate = ''
        filters.endDate = ''
        fetchLogs()
      }
    }
    
    const refreshLogs = () => {
      fetchLogs()
    }
    
    const exportLogs = () => {
      // 在实际应用中，这里应该调用API导出日志
      alert('导出日志功能')
    }
    
    const clearLogs = () => {
      if (confirm('确定要清空所有日志吗？此操作不可恢复。')) {
        // 在实际应用中，这里应该调用API清空日志
        logs.value = []
        totalLogs.value = 0
        alert('日志已清空')
      }
    }
    
    const getLevelText = (level) => {
      const levelMap = {
        error: '错误',
        warn: '警告',
        info: '信息',
        debug: '调试'
      }
      return levelMap[level] || level
    }
    
    const getSourceText = (source) => {
      const sourceMap = {
        system: '系统',
        auth: '认证',
        admin: '管理',
        api: 'API',
        database: '数据库'
      }
      return sourceMap[source] || source
    }
    
    const formatDateTime = (timestamp) => {
      const date = new Date(timestamp)
      return date.toLocaleString()
    }
    
    // 监听页码变化
    watch(currentPage, () => {
      fetchLogs()
    })
    
    // 生命周期
    onMounted(() => {
      fetchLogs()
    })
    
    return {
      loading,
      logs,
      expandedLogs,
      currentPage,
      pageSize,
      totalLogs,
      filters,
      hasLogs,
      totalPages,
      fetchLogs,
      toggleLogDetail,
      handleDateRangeChange,
      refreshLogs,
      exportLogs,
      clearLogs,
      getLevelText,
      getSourceText,
      formatDateTime
    }
  }
}
</script>

<style scoped>
.system-logs {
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

.filters-container {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-group label {
  font-weight: 500;
  white-space: nowrap;
}

.filter-group select,
.filter-group input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.date-range {
  flex: 1;
  min-width: 300px;
}

.search-box {
  flex: 1;
  min-width: 300px;
}

.search-box input {
  flex: 1;
}

.actions {
  margin-left: auto;
}

.logs-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4285f4;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #666;
}

.icon-empty::before {
  content: "📄";
  font-size: 48px;
  margin-bottom: 10px;
}

.logs-list {
  max-height: 600px;
  overflow-y: auto;
}

.log-item {
  border-bottom: 1px solid #eee;
  padding: 15px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.log-item:hover {
  background-color: #f9f9f9;
}

.log-item.log-error {
  border-left: 4px solid #f44336;
}

.log-item.log-warn {
  border-left: 4px solid #ff9800;
}

.log-item.log-info {
  border-left: 4px solid #2196f3;
}

.log-item.log-debug {
  border-left: 4px solid #9e9e9e;
}

.log-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.log-level span {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: white;
}

.badge-error {
  background-color: #f44336;
}

.badge-warn {
  background-color: #ff9800;
}

.badge-info {
  background-color: #2196f3;
}

.badge-debug {
  background-color: #9e9e9e;
}

.log-time {
  font-size: 14px;
  color: #666;
}

.log-source {
  font-size: 14px;
  color: #666;
  background-color: #f0f0f0;
  padding: 2px 6px;
  border-radius: 4px;
}

.log-actions {
  margin-left: auto;
}

.log-summary {
  font-size: 14px;
  margin-bottom: 0;
}

.log-detail {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.log-detail-section {
  margin-bottom: 15px;
}

.log-detail-section h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #333;
}

.log-detail-section pre {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
  overflow-x: auto;
  white-space: pre-wrap;
}

.log-detail-section p {
  margin: 4px 0;
  font-size: 14px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border-top: 1px solid #eee;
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
  display: inline-flex;
  align-items: center;
  gap: 5px;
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

.btn-danger:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  padding: 5px;
  color: #666;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.btn-icon:hover {
  background-color: #f0f0f0;
}

/* 图标样式 */
.icon-refresh::before {
  content: "🔄";
}

.icon-download::before {
  content: "⬇️";
}

.icon-trash::before {
  content: "🗑️";
}

.icon-chevron-up::before {
  content: "▲";
}

.icon-chevron-down::before {
  content: "▼";
}
</style>