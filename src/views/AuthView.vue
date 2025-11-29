<template>
  <div class="auth-container">
    <div class="auth-background">
      <div class="auth-overlay"></div>
    </div>
    
    <div class="auth-content">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">次元回廊</h1>
          <p class="auth-subtitle">探索游戏世界，分享游戏体验</p>
        </div>
        
        <div class="auth-tabs">
          <button 
            class="auth-tab" 
            :class="{ active: activeTab === 'login' }"
            @click="activeTab = 'login'"
          >
            登录
          </button>
          <button 
            class="auth-tab" 
            :class="{ active: activeTab === 'register' }"
            @click="activeTab = 'register'"
          >
            注册
          </button>
        </div>
        
        <!-- 登录表单 -->
        <form v-if="activeTab === 'login'" class="auth-form" @submit.prevent="handleLogin">
          <div class="form-group">
            <label for="email">邮箱</label>
            <input 
              id="email" 
              type="email" 
              v-model="loginForm.email" 
              placeholder="请输入您的邮箱"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="password">密码</label>
            <input 
              id="password" 
              type="password" 
              v-model="loginForm.password" 
              placeholder="请输入您的密码"
              required
            />
          </div>
          
          <div class="form-options">
            <label class="checkbox-container">
              <input type="checkbox" v-model="loginForm.remember" />
              <span class="checkmark"></span>
              记住我
            </label>
            <a href="#" class="forgot-password">忘记密码?</a>
          </div>
          
          <button type="submit" class="auth-button" :disabled="isLoading">
            <span v-if="!isLoading">登录</span>
            <span v-else class="loading-spinner"></span>
          </button>
          
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>
        </form>
        
        <!-- 注册表单 -->
        <form v-if="activeTab === 'register'" class="auth-form" @submit.prevent="handleRegister">
          <div class="form-group">
            <label for="username">用户名</label>
            <input 
              id="username" 
              type="text" 
              v-model="registerForm.username" 
              placeholder="请输入用户名"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="reg-email">邮箱</label>
            <input 
              id="reg-email" 
              type="email" 
              v-model="registerForm.email" 
              placeholder="请输入您的邮箱"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="reg-password">密码</label>
            <input 
              id="reg-password" 
              type="password" 
              v-model="registerForm.password" 
              placeholder="请输入密码（至少6位）"
              minlength="6"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="confirm-password">确认密码</label>
            <input 
              id="confirm-password" 
              type="password" 
              v-model="registerForm.confirmPassword" 
              placeholder="请再次输入密码"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="avatar">选择头像</label>
            <div class="avatar-selector">
              <div 
                v-for="avatar in avatarOptions" 
                :key="avatar"
                class="avatar-option"
                :class="{ selected: registerForm.avatar === avatar }"
                @click="registerForm.avatar = avatar"
              >
                {{ avatar }}
              </div>
            </div>
          </div>
          
          <div class="form-options">
            <label class="checkbox-container">
              <input type="checkbox" v-model="registerForm.agreeTerms" required />
              <span class="checkmark"></span>
              我同意<a href="#" class="terms-link">用户协议</a>和<a href="#" class="terms-link">隐私政策</a>
            </label>
          </div>
          
          <button type="submit" class="auth-button" :disabled="isLoading">
            <span v-if="!isLoading">注册</span>
            <span v-else class="loading-spinner"></span>
          </button>
          
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>
        </form>
        
        <div class="social-auth">
          <p class="social-text">或使用以下方式登录</p>
          <div class="social-buttons">
            <button class="social-button steam">
              <i class="fab fa-steam"></i>
              Steam
            </button>
            <button class="social-button discord">
              <i class="fab fa-discord"></i>
              Discord
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

export default {
  name: 'AuthView',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    
    const activeTab = ref('login')
    const isLoading = ref(false)
    const errorMessage = ref('')
    
    // 登录表单
    const loginForm = reactive({
      email: '',
      password: '',
      remember: false
    })
    
    // 注册表单
    const registerForm = reactive({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      avatar: '👤',
      agreeTerms: false
    })
    
    // 头像选项
    const avatarOptions = [
      '👤', '😎', '🦴', '⚔️', '🐰', '🌟', '🌻', '🌃', '🤖', '🎮', '🎯', '🎲'
    ]
    
    // 处理登录
    const handleLogin = async () => {
      if (!loginForm.email || !loginForm.password) {
        errorMessage.value = '请填写所有必填字段'
        return
      }
      
      isLoading.value = true
      errorMessage.value = ''
      
      try {
        const result = await userStore.login(loginForm.email, loginForm.password)
        
        if (result.success) {
          // 登录成功，跳转到首页
          router.push('/')
        } else {
          errorMessage.value = result.error || '登录失败，请检查您的邮箱和密码'
        }
      } catch (error) {
        errorMessage.value = error.message || '登录过程中发生错误'
      } finally {
        isLoading.value = false
      }
    }
    
    // 处理注册
    const handleRegister = async () => {
      if (!registerForm.username || !registerForm.email || !registerForm.password) {
        errorMessage.value = '请填写所有必填字段'
        return
      }
      
      if (registerForm.password !== registerForm.confirmPassword) {
        errorMessage.value = '两次输入的密码不一致'
        return
      }
      
      if (!registerForm.agreeTerms) {
        errorMessage.value = '请同意用户协议和隐私政策'
        return
      }
      
      isLoading.value = true
      errorMessage.value = ''
      
      try {
        const result = await userStore.register({
          username: registerForm.username,
          email: registerForm.email,
          password: registerForm.password,
          avatar: registerForm.avatar
        })
        
        if (result.success) {
          // 注册成功，跳转到首页
          router.push('/')
        } else {
          errorMessage.value = result.error || '注册失败，请稍后再试'
        }
      } catch (error) {
        errorMessage.value = error.message || '注册过程中发生错误'
      } finally {
        isLoading.value = false
      }
    }
    
    return {
      activeTab,
      isLoading,
      errorMessage,
      loginForm,
      registerForm,
      avatarOptions,
      handleLogin,
      handleRegister
    }
  }
}
</script>

<style scoped>
.auth-container {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.auth-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('https://picsum.photos/seed/gaming-auth/1920/1080.jpg') center/cover no-repeat;
  z-index: -2;
}

.auth-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.85);
  z-index: -1;
}

.auth-content {
  width: 100%;
  max-width: 450px;
  padding: 20px;
  z-index: 1;
}

.auth-card {
  background: rgba(30, 41, 59, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(148, 163, 184, 0.1);
  padding: 40px;
  width: 100%;
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-title {
  font-size: 2.5rem;
  font-weight: 800;
  margin-bottom: 8px;
  background: linear-gradient(to right, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.auth-subtitle {
  color: #94a3b8;
  font-size: 1rem;
}

.auth-tabs {
  display: flex;
  margin-bottom: 30px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.auth-tab {
  flex: 1;
  padding: 12px 0;
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}

.auth-tab.active {
  color: #f1f5f9;
}

.auth-tab.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(to right, #8b5cf6, #ec4899);
}

.auth-form {
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #e2e8f0;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  color: #f1f5f9;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.checkbox-container {
  display: flex;
  align-items: center;
  color: #94a3b8;
  font-size: 0.875rem;
  cursor: pointer;
}

.checkbox-container input {
  display: none;
}

.checkmark {
  width: 18px;
  height: 18px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 4px;
  margin-right: 8px;
  position: relative;
  transition: background-color 0.2s, border-color 0.2s;
}

.checkbox-container input:checked + .checkmark {
  background: #8b5cf6;
  border-color: #8b5cf6;
}

.checkbox-container input:checked + .checkmark::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 6px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.forgot-password, .terms-link {
  color: #8b5cf6;
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s;
}

.forgot-password:hover, .terms-link:hover {
  color: #a78bfa;
}

.auth-button {
  width: 100%;
  padding: 14px;
  background: linear-gradient(to right, #8b5cf6, #ec4899);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.auth-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px -5px rgba(139, 92, 246, 0.5);
}

.auth-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.loading-spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-message {
  margin-top: 16px;
  padding: 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
  color: #f87171;
  font-size: 0.875rem;
}

.avatar-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

.avatar-option {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  font-size: 1.5rem;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
}

.avatar-option:hover {
  background: rgba(139, 92, 246, 0.1);
  border-color: rgba(139, 92, 246, 0.3);
}

.avatar-option.selected {
  background: rgba(139, 92, 246, 0.2);
  border-color: #8b5cf6;
}

.social-auth {
  margin-top: 30px;
  text-align: center;
}

.social-text {
  color: #94a3b8;
  font-size: 0.875rem;
  margin-bottom: 16px;
  position: relative;
}

.social-text::before,
.social-text::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 30%;
  height: 1px;
  background: rgba(148, 163, 184, 0.1);
}

.social-text::before {
  left: 0;
}

.social-text::after {
  right: 0;
}

.social-buttons {
  display: flex;
  gap: 12px;
}

.social-button {
  flex: 1;
  padding: 10px;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  color: #e2e8f0;
  font-size: 0.875rem;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.social-button:hover {
  background: rgba(15, 23, 42, 0.8);
  border-color: rgba(148, 163, 184, 0.3);
}

@media (max-width: 640px) {
  .auth-card {
    padding: 30px 20px;
  }
  
  .auth-title {
    font-size: 2rem;
  }
  
  .social-buttons {
    flex-direction: column;
  }
}
</style>