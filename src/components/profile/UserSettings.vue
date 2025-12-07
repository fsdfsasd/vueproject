<template>
  <div class="settings-container">
    <h2>账户设置</h2>
    
    <div class="settings-section">
      <h3>隐私设置</h3>
      <div class="setting-item">
        <div class="setting-info">
          <h4>个人资料可见性</h4>
          <p>控制其他用户是否可以查看您的个人资料</p>
        </div>
        <select v-model="privacySettings.profileVisibility">
          <option value="public">公开</option>
          <option value="friends">仅好友</option>
          <option value="private">私密</option>
        </select>
      </div>
      
      <div class="setting-item">
        <div class="setting-info">
          <h4>游戏活动可见性</h4>
          <p>控制其他用户是否可以查看您的游戏活动</p>
        </div>
        <select v-model="privacySettings.activityVisibility">
          <option value="public">公开</option>
          <option value="friends">仅好友</option>
          <option value="private">私密</option>
        </select>
      </div>
    </div>
    
    <div class="settings-section">
      <h3>通知设置</h3>
      <div class="setting-item">
        <div class="setting-info">
          <h4>邮件通知</h4>
          <p>接收重要更新和活动的邮件通知</p>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" v-model="notificationSettings.email" />
          <span class="toggle-slider"></span>
        </label>
      </div>
      
      <div class="setting-item">
        <div class="setting-info">
          <h4>推送通知</h4>
          <p>在浏览器中接收推送通知</p>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" v-model="notificationSettings.push" />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>
    
    <div class="settings-section">
      <h3>账户安全</h3>
      <div class="setting-item">
        <div class="setting-info">
          <h4>修改密码</h4>
          <p>定期更改密码有助于保护账户安全</p>
        </div>
        <button class="btn-secondary" @click="handleChangePassword">修改密码</button>
      </div>
      
      <div class="setting-item">
        <div class="setting-info">
          <h4>两步验证</h4>
          <p>启用两步验证增强账户安全性</p>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" v-model="securitySettings.twoFactorAuth" />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>
    
    <div class="settings-actions">
      <button class="btn-primary" @click="saveSettings" :disabled="isSaving">
        {{ isSaving ? '保存中...' : '保存设置' }}
      </button>
      <button class="btn-secondary" @click="resetSettings">重置</button>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'

export default {
  name: 'UserSettings',
  setup() {
    const isSaving = ref(false)
    
    const privacySettings = reactive({
      profileVisibility: 'public',
      activityVisibility: 'public'
    })
    
    const notificationSettings = reactive({
      email: true,
      push: false
    })
    
    const securitySettings = reactive({
      twoFactorAuth: false
    })

    const handleChangePassword = () => {
      console.log('Change password')
    }

    const saveSettings = async () => {
      try {
        isSaving.value = true
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        localStorage.setItem('userSettings', JSON.stringify({
          privacy: privacySettings,
          notification: notificationSettings,
          security: securitySettings
        }))
        
        alert('设置保存成功')
      } catch (error) {
        console.error('保存设置失败:', error)
        alert('保存设置失败，请重试')
      } finally {
        isSaving.value = false
      }
    }

    const resetSettings = () => {
      privacySettings.profileVisibility = 'public'
      privacySettings.activityVisibility = 'public'
      notificationSettings.email = true
      notificationSettings.push = false
      securitySettings.twoFactorAuth = false
      
      alert('设置已重置')
    }

    onMounted(() => {
      const cachedSettings = localStorage.getItem('userSettings')
      if (cachedSettings) {
        const settings = JSON.parse(cachedSettings)
        if (settings.privacy) Object.assign(privacySettings, settings.privacy)
        if (settings.notification) Object.assign(notificationSettings, settings.notification)
        if (settings.security) Object.assign(securitySettings, settings.security)
      }
    })

    return {
      isSaving,
      privacySettings,
      notificationSettings,
      securitySettings,
      handleChangePassword,
      saveSettings,
      resetSettings
    }
  }
}
</script>

<style scoped>
.settings-container {
  width: 100%;
}

.settings-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 25px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 20px;
}

.settings-section h3 {
  color: white;
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 18px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.setting-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.setting-info h4 {
  color: white;
  margin: 0 0 5px 0;
}

.setting-info p {
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  margin: 0;
}

select {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.1);
  color: white;
  outline: none;
}

/* Toggle Switch */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.2);
  transition: .4s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .toggle-slider {
  background-color: #4a9eff;
}

input:checked + .toggle-slider:before {
  transform: translateX(26px);
}

.settings-actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

.btn-primary, .btn-secondary {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}
</style>
