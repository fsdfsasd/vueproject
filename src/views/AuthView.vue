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
        <LoginForm 
          v-if="activeTab === 'login'" 
          @login-success="handleLoginSuccess" 
          @login-error="handleLoginError" 
        />
        
        <!-- 注册表单 -->
        <RegisterForm 
          v-if="activeTab === 'register'" 
          @register-success="handleRegisterSuccess" 
          @register-error="handleRegisterError" 
        />
        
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
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import LoginForm from '@/components/LoginForm.vue'
import RegisterForm from '@/components/RegisterForm.vue'

export default {
  name: 'AuthView',
  components: {
    LoginForm,
    RegisterForm
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const route = useRoute()
    
    // 根据路由决定默认显示的选项卡
    const activeTab = ref(route.path === '/register' ? 'register' : 'login')
    
    // 处理登录成功
    const handleLoginSuccess = async (loginData) => {
      try {
        // 登录已经在LoginForm中处理，这里只需要跳转
        console.log('登录成功:', loginData)
        
        // 检查是否有重定向路径
        const redirectPath = userStore.getRedirectAfterLogin()
        userStore.clearRedirectAfterLogin()
        
        // 跳转到重定向路径或首页
        router.push(redirectPath || '/')
      } catch (error) {
        console.error('登录跳转失败:', error)
      }
    }
    
    // 处理登录错误
    const handleLoginError = (error) => {
      console.error('登录错误:', error)
      // 这里可以显示全局错误提示
    }
    
    // 处理注册成功
    const handleRegisterSuccess = async (registerData) => {
      try {
        // 注册已经在RegisterForm中处理，这里只需要跳转
        console.log('注册成功:', registerData)
        
        // 检查是否有重定向路径
        const redirectPath = userStore.getRedirectAfterLogin()
        userStore.clearRedirectAfterLogin()
        
        // 跳转到重定向路径或首页
        router.push(redirectPath || '/')
      } catch (error) {
        console.error('注册跳转失败:', error)
      }
    }
    
    // 处理注册错误
    const handleRegisterError = (error) => {
      console.error('注册错误:', error)
      // 这里可以显示全局错误提示
    }
    
    return {
      activeTab,
      handleLoginSuccess,
      handleLoginError,
      handleRegisterSuccess,
      handleRegisterError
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