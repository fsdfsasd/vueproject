<template>
  <div class="system-settings">
    <div class="page-header">
      <h1>系统设置</h1>
      <p>配置平台的基本设置和功能</p>
    </div>
    
    <div class="settings-container">
      <div class="settings-tabs">
        <button 
          class="tab" 
          :class="{ active: currentTab === 'basic' }"
          @click="currentTab = 'basic'"
        >
          基本设置
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'security' }"
          @click="currentTab = 'security'"
        >
          安全设置
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'notification' }"
          @click="currentTab = 'notification'"
        >
          通知设置
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'appearance' }"
          @click="currentTab = 'appearance'"
        >
          外观设置
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'backup' }"
          @click="currentTab = 'backup'"
        >
          备份设置
        </button>
      </div>
      
      <div class="settings-content">
        <!-- 基本设置 -->
        <div v-if="currentTab === 'basic'" class="settings-panel">
          <h2>基本设置</h2>
          <form @submit.prevent="saveBasicSettings">
            <div class="form-group">
              <label for="siteName">网站名称</label>
              <input type="text" id="siteName" v-model="basicSettings.siteName">
            </div>
            <div class="form-group">
              <label for="siteDescription">网站描述</label>
              <textarea id="siteDescription" v-model="basicSettings.siteDescription" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label for="siteKeywords">网站关键词</label>
              <input type="text" id="siteKeywords" v-model="basicSettings.siteKeywords">
            </div>
            <div class="form-group">
              <label for="adminEmail">管理员邮箱</label>
              <input type="email" id="adminEmail" v-model="basicSettings.adminEmail">
            </div>
            <div class="form-group">
              <label for="timezone">时区</label>
              <select id="timezone" v-model="basicSettings.timezone">
                <option value="UTC">UTC (协调世界时)</option>
                <option value="Asia/Shanghai">Asia/Shanghai (北京时间)</option>
                <option value="America/New_York">America/New_York (纽约时间)</option>
                <option value="Europe/London">Europe/London (伦敦时间)</option>
              </select>
            </div>
            <div class="form-group">
              <label for="language">默认语言</label>
              <select id="language" v-model="basicSettings.language">
                <option value="zh-CN">简体中文</option>
                <option value="zh-TW">繁体中文</option>
                <option value="en-US">English (US)</option>
                <option value="ja-JP">日本語</option>
              </select>
            </div>
            <div class="form-group">
              <label for="userRegistration">用户注册</label>
              <select id="userRegistration" v-model="basicSettings.userRegistration">
                <option value="open">开放注册</option>
                <option value="approval">需要管理员审批</option>
                <option value="invite">仅邀请注册</option>
                <option value="closed">关闭注册</option>
              </select>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">保存设置</button>
            </div>
          </form>
        </div>
        
        <!-- 安全设置 -->
        <div v-if="currentTab === 'security'" class="settings-panel">
          <h2>安全设置</h2>
          <form @submit.prevent="saveSecuritySettings">
            <div class="form-group">
              <label for="passwordPolicy">密码策略</label>
              <select id="passwordPolicy" v-model="securitySettings.passwordPolicy">
                <option value="low">低 (至少6位)</option>
                <option value="medium">中 (至少8位，包含字母和数字)</option>
                <option value="high">高 (至少10位，包含大小写字母、数字和特殊字符)</option>
              </select>
            </div>
            <div class="form-group">
              <label for="sessionTimeout">会话超时 (分钟)</label>
              <input type="number" id="sessionTimeout" v-model="securitySettings.sessionTimeout" min="5" max="1440">
            </div>
            <div class="form-group">
              <label for="maxLoginAttempts">最大登录尝试次数</label>
              <input type="number" id="maxLoginAttempts" v-model="securitySettings.maxLoginAttempts" min="3" max="10">
            </div>
            <div class="form-group">
              <label for="enableTwoFactor">启用双因素认证</label>
              <select id="enableTwoFactor" v-model="securitySettings.enableTwoFactor">
                <option value="disabled">禁用</option>
                <option value="optional">可选</option>
                <option value="required">管理员必须</option>
                <option value="all">所有用户必须</option>
              </select>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="securitySettings.enableCaptcha">
                启用验证码
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="securitySettings.enableIpWhitelist">
                启用IP白名单
              </label>
            </div>
            <div class="form-group" v-if="securitySettings.enableIpWhitelist">
              <label for="ipWhitelist">IP白名单 (每行一个IP或IP段)</label>
              <textarea id="ipWhitelist" v-model="securitySettings.ipWhitelist" rows="5"></textarea>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">保存设置</button>
            </div>
          </form>
        </div>
        
        <!-- 通知设置 -->
        <div v-if="currentTab === 'notification'" class="settings-panel">
          <h2>通知设置</h2>
          <form @submit.prevent="saveNotificationSettings">
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="notificationSettings.emailNotifications">
                启用邮件通知
              </label>
            </div>
            <div class="form-group" v-if="notificationSettings.emailNotifications">
              <label for="smtpServer">SMTP服务器</label>
              <input type="text" id="smtpServer" v-model="notificationSettings.smtpServer">
            </div>
            <div class="form-group" v-if="notificationSettings.emailNotifications">
              <label for="smtpPort">SMTP端口</label>
              <input type="number" id="smtpPort" v-model="notificationSettings.smtpPort">
            </div>
            <div class="form-group" v-if="notificationSettings.emailNotifications">
              <label for="smtpUsername">SMTP用户名</label>
              <input type="text" id="smtpUsername" v-model="notificationSettings.smtpUsername">
            </div>
            <div class="form-group" v-if="notificationSettings.emailNotifications">
              <label for="smtpPassword">SMTP密码</label>
              <input type="password" id="smtpPassword" v-model="notificationSettings.smtpPassword">
            </div>
            <div class="form-group" v-if="notificationSettings.emailNotifications">
              <label for="emailFrom">发件人邮箱</label>
              <input type="email" id="emailFrom" v-model="notificationSettings.emailFrom">
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="notificationSettings.newUserNotification">
                新用户注册通知
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="notificationSettings.newPostNotification">
                新帖子发布通知
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="notificationSettings.flaggedContentNotification">
                内容被标记通知
              </label>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">保存设置</button>
              <button type="button" class="btn btn-secondary" @click="testEmailNotification" v-if="notificationSettings.emailNotifications">
                测试邮件
              </button>
            </div>
          </form>
        </div>
        
        <!-- 外观设置 -->
        <div v-if="currentTab === 'appearance'" class="settings-panel">
          <h2>外观设置</h2>
          <form @submit.prevent="saveAppearanceSettings">
            <div class="form-group">
              <label for="theme">主题</label>
              <select id="theme" v-model="appearanceSettings.theme">
                <option value="light">浅色主题</option>
                <option value="dark">深色主题</option>
                <option value="auto">跟随系统</option>
              </select>
            </div>
            <div class="form-group">
              <label for="primaryColor">主色调</label>
              <div class="color-picker">
                <input type="color" id="primaryColor" v-model="appearanceSettings.primaryColor">
                <span>{{ appearanceSettings.primaryColor }}</span>
              </div>
            </div>
            <div class="form-group">
              <label for="logo">网站Logo</label>
              <div class="logo-upload">
                <img v-if="appearanceSettings.logoUrl" :src="appearanceSettings.logoUrl" alt="Logo" class="logo-preview">
                <div v-else class="logo-placeholder">暂无Logo</div>
                <button type="button" class="btn btn-secondary" @click="uploadLogo">上传Logo</button>
              </div>
            </div>
            <div class="form-group">
              <label for="favicon">网站图标</label>
              <div class="favicon-upload">
                <img v-if="appearanceSettings.faviconUrl" :src="appearanceSettings.faviconUrl" alt="Favicon" class="favicon-preview">
                <div v-else class="favicon-placeholder">暂无图标</div>
                <button type="button" class="btn btn-secondary" @click="uploadFavicon">上传图标</button>
              </div>
            </div>
            <div class="form-group">
              <label for="customCSS">自定义CSS</label>
              <textarea id="customCSS" v-model="appearanceSettings.customCSS" rows="10"></textarea>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">保存设置</button>
            </div>
          </form>
        </div>
        
        <!-- 备份设置 -->
        <div v-if="currentTab === 'backup'" class="settings-panel">
          <h2>备份设置</h2>
          <form @submit.prevent="saveBackupSettings">
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="backupSettings.autoBackup">
                启用自动备份
              </label>
            </div>
            <div class="form-group" v-if="backupSettings.autoBackup">
              <label for="backupFrequency">备份频率</label>
              <select id="backupFrequency" v-model="backupSettings.backupFrequency">
                <option value="daily">每天</option>
                <option value="weekly">每周</option>
                <option value="monthly">每月</option>
              </select>
            </div>
            <div class="form-group" v-if="backupSettings.autoBackup">
              <label for="backupRetention">保留备份数量</label>
              <input type="number" id="backupRetention" v-model="backupSettings.backupRetention" min="1" max="30">
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="backupSettings.includeFiles">
                包含文件 (图片、附件等)
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="backupSettings.compressBackup">
                压缩备份文件
              </label>
            </div>
            <div class="form-group">
              <label for="backupLocation">备份存储位置</label>
              <select id="backupLocation" v-model="backupSettings.backupLocation">
                <option value="local">本地存储</option>
                <option value="cloud">云存储</option>
                <option value="both">本地和云存储</option>
              </select>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">保存设置</button>
              <button type="button" class="btn btn-secondary" @click="createBackup">立即备份</button>
            </div>
          </form>
          
          <div class="backup-history">
            <h3>备份历史</h3>
            <div class="backup-list">
              <div v-for="backup in backupHistory" :key="backup.id" class="backup-item">
                <div class="backup-info">
                  <div class="backup-name">{{ backup.name }}</div>
                  <div class="backup-date">{{ formatDate(backup.date) }}</div>
                  <div class="backup-size">{{ backup.size }}</div>
                </div>
                <div class="backup-actions">
                  <button class="btn btn-sm btn-secondary" @click="downloadBackup(backup)">下载</button>
                  <button class="btn btn-sm btn-danger" @click="deleteBackup(backup)">删除</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 保存成功提示 -->
    <div v-if="showSaveSuccess" class="toast success">
      设置已成功保存！
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'

export default {
  name: 'SystemSettings',
  setup() {
    // 数据
    const currentTab = ref('basic')
    const showSaveSuccess = ref(false)
    
    // 基本设置
    const basicSettings = reactive({
      siteName: '游戏论坛',
      siteDescription: '一个专注于游戏讨论和分享的社区平台',
      siteKeywords: '游戏,论坛,社区,讨论,攻略',
      adminEmail: 'admin@example.com',
      timezone: 'Asia/Shanghai',
      language: 'zh-CN',
      userRegistration: 'open'
    })
    
    // 安全设置
    const securitySettings = reactive({
      passwordPolicy: 'medium',
      sessionTimeout: 60,
      maxLoginAttempts: 5,
      enableTwoFactor: 'optional',
      enableCaptcha: true,
      enableIpWhitelist: false,
      ipWhitelist: ''
    })
    
    // 通知设置
    const notificationSettings = reactive({
      emailNotifications: true,
      smtpServer: 'smtp.example.com',
      smtpPort: 587,
      smtpUsername: 'noreply@example.com',
      smtpPassword: '',
      emailFrom: 'noreply@example.com',
      newUserNotification: true,
      newPostNotification: false,
      flaggedContentNotification: true
    })
    
    // 外观设置
    const appearanceSettings = reactive({
      theme: 'light',
      primaryColor: '#4caf50',
      logoUrl: '',
      faviconUrl: '',
      customCSS: ''
    })
    
    // 备份设置
    const backupSettings = reactive({
      autoBackup: true,
      backupFrequency: 'weekly',
      backupRetention: 7,
      includeFiles: true,
      compressBackup: true,
      backupLocation: 'local'
    })
    
    // 备份历史
    const backupHistory = ref([
      {
        id: 1,
        name: 'backup_20230530.zip',
        date: '2023-05-30',
        size: '15.2 MB'
      },
      {
        id: 2,
        name: 'backup_20230523.zip',
        date: '2023-05-23',
        size: '14.8 MB'
      },
      {
        id: 3,
        name: 'backup_20230516.zip',
        date: '2023-05-16',
        size: '14.5 MB'
      }
    ])
    
    // 方法
    const fetchSettings = () => {
      // 在实际应用中，这里应该从API获取设置
      // 这里使用默认值
    }
    
    const saveBasicSettings = () => {
      // 在实际应用中，这里应该调用API保存设置
      showSaveSuccessMessage()
    }
    
    const saveSecuritySettings = () => {
      // 在实际应用中，这里应该调用API保存设置
      showSaveSuccessMessage()
    }
    
    const saveNotificationSettings = () => {
      // 在实际应用中，这里应该调用API保存设置
      showSaveSuccessMessage()
    }
    
    const saveAppearanceSettings = () => {
      // 在实际应用中，这里应该调用API保存设置
      showSaveSuccessMessage()
    }
    
    const saveBackupSettings = () => {
      // 在实际应用中，这里应该调用API保存设置
      showSaveSuccessMessage()
    }
    
    const showSaveSuccessMessage = () => {
      showSaveSuccess.value = true
      setTimeout(() => {
        showSaveSuccess.value = false
      }, 3000)
    }
    
    const testEmailNotification = () => {
      // 在实际应用中，这里应该调用API测试邮件发送
      alert('测试邮件已发送到管理员邮箱！')
    }
    
    const uploadLogo = () => {
      // 在实际应用中，这里应该实现文件上传
      alert('Logo上传功能将在后续版本中实现！')
    }
    
    const uploadFavicon = () => {
      // 在实际应用中，这里应该实现文件上传
      alert('图标上传功能将在后续版本中实现！')
    }
    
    const createBackup = () => {
      // 在实际应用中，这里应该调用API创建备份
      const newBackup = {
        id: Date.now(),
        name: `backup_${new Date().toISOString().split('T')[0]}.zip`,
        date: new Date().toISOString().split('T')[0],
        size: `${(Math.random() * 10 + 10).toFixed(1)} MB`
      }
      backupHistory.value.unshift(newBackup)
      alert('备份已创建成功！')
    }
    
    const downloadBackup = (backup) => {
      // 在实际应用中，这里应该实现备份下载
      alert(`正在下载备份文件: ${backup.name}`)
    }
    
    const deleteBackup = (backup) => {
      if (confirm(`确定要删除备份 "${backup.name}" 吗？`)) {
        backupHistory.value = backupHistory.value.filter(b => b.id !== backup.id)
        alert('备份已删除！')
      }
    }
    
    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString()
    }
    
    // 生命周期
    onMounted(() => {
      fetchSettings()
    })
    
    return {
      currentTab,
      showSaveSuccess,
      basicSettings,
      securitySettings,
      notificationSettings,
      appearanceSettings,
      backupSettings,
      backupHistory,
      saveBasicSettings,
      saveSecuritySettings,
      saveNotificationSettings,
      saveAppearanceSettings,
      saveBackupSettings,
      testEmailNotification,
      uploadLogo,
      uploadFavicon,
      createBackup,
      downloadBackup,
      deleteBackup,
      formatDate
    }
  }
}
</script>

<style scoped>
.system-settings {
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

.settings-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settings-tabs {
  display: flex;
  border-bottom: 1px solid #ddd;
  overflow-x: auto;
}

.tab {
  padding: 12px 20px;
  background: none;
  border: none;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  transition: all 0.2s;
  white-space: nowrap;
}

.tab:hover {
  background-color: #f5f5f5;
}

.tab.active {
  border-bottom-color: #4caf50;
  color: #4caf50;
  font-weight: 500;
}

.settings-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.settings-panel {
  padding: 20px;
}

.settings-panel h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
  font-size: 20px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.settings-panel h3 {
  margin-top: 30px;
  margin-bottom: 15px;
  color: #333;
  font-size: 18px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group textarea {
  resize: vertical;
  font-family: monospace;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  margin-bottom: 10px;
}

.color-picker {
  display: flex;
  align-items: center;
  gap: 10px;
}

.color-picker input[type="color"] {
  width: 50px;
  height: 40px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.logo-upload,
.favicon-upload {
  display: flex;
  align-items: center;
  gap: 15px;
}

.logo-preview {
  width: 120px;
  height: 60px;
  object-fit: contain;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.logo-placeholder {
  width: 120px;
  height: 60px;
  border: 1px dashed #ddd;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 14px;
}

.favicon-preview {
  width: 32px;
  height: 32px;
  object-fit: contain;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.favicon-placeholder {
  width: 32px;
  height: 32px;
  border: 1px dashed #ddd;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 12px;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

.backup-history {
  margin-top: 30px;
}

.backup-list {
  margin-top: 15px;
}

.backup-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #eee;
  border-radius: 4px;
  margin-bottom: 10px;
}

.backup-info {
  flex: 1;
}

.backup-name {
  font-weight: 500;
  margin-bottom: 5px;
}

.backup-date,
.backup-size {
  color: #666;
  font-size: 14px;
}

.backup-actions {
  display: flex;
  gap: 8px;
}

/* 按钮样式 */
.btn {
  padding: 10px 16px;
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

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

/* 提示消息样式 */
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 15px 20px;
  border-radius: 4px;
  color: white;
  font-weight: 500;
  z-index: 1000;
  animation: fadeInOut 3s ease-in-out;
}

.toast.success {
  background-color: #4caf50;
}

@keyframes fadeInOut {
  0% { opacity: 0; transform: translateY(-20px); }
  10% { opacity: 1; transform: translateY(0); }
  90% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-20px); }
}
</style>