<template>
  <div class="login-form-container">
    <div class="form-header">
      <h2 class="form-title">{{ isLogin ? '欢迎回来' : '创建账号' }}</h2>
      <p class="form-subtitle">{{ isLogin ? '登录您的游戏社区账号' : '加入我们的游戏社区' }}</p>
    </div>

    <form @submit.prevent="submitForm" class="login-form">
      <!-- 用户名输入 -->
      <div class="form-group">
        <label for="username" class="form-label">用户名</label>
        <div class="input-wrapper">
          <input
            id="username"
            v-model="formData.username"
            type="text"
            class="form-input"
            :class="{ 'error': errors.username }"
            placeholder="请输入用户名"
            @blur="validateField('username', formData.username)"
          />
        </div>
        <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
      </div>

      <!-- 邮箱输入（仅注册模式显示） -->
      <div v-if="!isLogin" class="form-group">
        <label for="email" class="form-label">邮箱</label>
        <div class="input-wrapper">
          <input
            id="email"
            v-model="formData.email"
            type="email"
            class="form-input"
            :class="{ 'error': errors.email }"
            placeholder="请输入邮箱"
            @blur="validateField('email', formData.email)"
          />
        </div>
        <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
      </div>

      <!-- 密码输入 -->
      <div class="form-group">
        <label for="password" class="form-label">密码</label>
        <div class="input-wrapper">
          <input
            id="password"
            v-model="formData.password"
            :type="passwordFieldType"
            class="form-input"
            :class="{ 'error': errors.password }"
            placeholder="请输入密码"
            @blur="validateField('password', formData.password)"
          />
          <button
            type="button"
            class="password-toggle"
            @click="togglePasswordVisibility"
          >
            {{ passwordIcon }}
          </button>
        </div>
        <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
      </div>

      <!-- 确认密码输入（仅注册模式显示） -->
      <div v-if="!isLogin" class="form-group">
        <label for="confirmPassword" class="form-label">确认密码</label>
        <div class="input-wrapper">
          <input
            id="confirmPassword"
            v-model="formData.confirmPassword"
            :type="passwordFieldType"
            class="form-input"
            :class="{ 'error': errors.confirmPassword }"
            placeholder="请再次输入密码"
            @blur="validateField('confirmPassword', formData.confirmPassword)"
          />
        </div>
        <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
      </div>

      <!-- 验证码（登录失败5次后显示） -->
      <div v-if="showCaptcha" class="form-group">
        <label for="captcha" class="form-label">验证码</label>
        <div class="captcha-wrapper">
          <input
            id="captcha"
            v-model="captchaInput"
            type="text"
            class="form-input captcha-input"
            placeholder="请输入验证码"
          />
          <div class="captcha-display" @click="generateCaptcha">
            {{ captchaText }}
          </div>
        </div>
      </div>

      <!-- 错误信息 -->
      <div v-if="errorMessage" class="error-message global-error">
        {{ errorMessage }}
      </div>

      <!-- 提交按钮 -->
      <button
        type="submit"
        class="submit-button"
        :disabled="loading"
      >
        <span v-if="loading" class="loading-spinner"></span>
        {{ submitButtonText }}
      </button>

      <!-- 切换登录/注册模式 -->
      <div class="toggle-mode">
        <button
          type="button"
          class="toggle-button"
          @click="toggleMode"
        >
          {{ toggleText }}
        </button>
      </div>
    </form>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { authAPI } from '@/utils/apiService'

export default {
  name: 'LoginForm',
  emits: ['login-success', 'login-error', 'register-success', 'register-error'],
  setup(props, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const userStore = useUserStore()
    
    // 表单数据
    const formData = reactive({
      username: '',
      password: '',
      email: '',
      confirmPassword: ''
    })
    
    // 表单状态
    const isLogin = ref(true)
    const loading = ref(false)
    const errorMessage = ref('')
    const errors = reactive({})
    
    // 密码可见性
    const passwordVisible = ref(false)
    const passwordFieldType = computed(() => passwordVisible.value ? 'text' : 'password')
    const passwordIcon = computed(() => passwordVisible.value ? '👁️' : '🔒')
    
    // 验证码
    const showCaptcha = ref(false)
    const captchaText = ref('')
    const captchaInput = ref('')
    const loginAttempts = ref(0)
    
    // 计算属性
    const submitButtonText = computed(() => {
      return isLogin.value ? '登录' : '注册'
    })
    
    const toggleText = computed(() => {
      return isLogin.value ? '没有账号？立即注册' : '已有账号？立即登录'
    })
    
    // 切换登录/注册模式
    const toggleMode = () => {
      isLogin.value = !isLogin.value
      clearForm()
      clearErrors()
    }
    
    // 清除表单
    const clearForm = () => {
      formData.username = ''
      formData.password = ''
      formData.email = ''
      formData.confirmPassword = ''
      captchaInput.value = ''
    }
    
    // 清除错误
    const clearErrors = () => {
      Object.keys(errors).forEach(key => {
        delete errors[key]
      })
      errorMessage.value = ''
    }
    
    // 切换密码可见性
    const togglePasswordVisibility = () => {
      passwordVisible.value = !passwordVisible.value
    }
    
    // 生成验证码
    const generateCaptcha = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
      let result = ''
      for (let i = 0; i < 4; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      captchaText.value = result
    }
    
    // 验证字段
    const validateField = (field, value) => {
      delete errors[field]
      
      if (!value) {
        errors[field] = '此字段不能为空'
        return false
      }
      
      switch (field) {
        case 'username':
          if (value.length < 3) {
            errors[field] = '用户名至少需要3个字符'
            return false
          }
          if (!/^[a-zA-Z0-9_]+$/.test(value) && !/^1[3-9]\d{9}$/.test(value)) {
            errors[field] = '用户名只能包含字母、数字和下划线，或者是有效的手机号'
            return false
          }
          break
          
        case 'email':
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            errors[field] = '请输入有效的邮箱地址'
            return false
          }
          break
          
        case 'password':
          if (value.length < 8) {
            errors[field] = '密码至少需要8个字符'
            return false
          }
          if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(value)) {
            errors[field] = '密码必须包含大小写字母、数字和特殊字符'
            return false
          }
          break
          
        case 'confirmPassword':
          if (value !== formData.password) {
            errors[field] = '两次输入的密码不一致'
            return false
          }
          break
      }
      
      return true
    }
    
    // 验证整个表单
    const validateForm = () => {
      let isValid = true
      
      // 验证用户名
      if (!validateField('username', formData.username)) {
        isValid = false
      }
      
      // 验证密码
      if (!validateField('password', formData.password)) {
        isValid = false
      }
      
      // 注册模式下验证邮箱和确认密码
      if (!isLogin.value) {
        if (!validateField('email', formData.email)) {
          isValid = false
        }
        
        if (!validateField('confirmPassword', formData.confirmPassword)) {
          isValid = false
        }
      }
      
      // 验证验证码
      if (showCaptcha.value && captchaInput.value.toLowerCase() !== captchaText.value.toLowerCase()) {
        errorMessage.value = '验证码不正确'
        isValid = false
      }
      
      return isValid
    }
    
    // 提交表单
    const submitForm = async () => {
      if (!validateForm()) {
        return
      }
      
      loading.value = true
      errorMessage.value = ''
      
      try {
        let response
        
        if (isLogin.value) {
          // 登录
          response = await userStore.login({
            username: formData.username,
            password: formData.password
          })
          
          if (response.success) {
            // 登录成功
            emit('login-success', response.data)
            
            // 重置登录尝试次数
            loginAttempts.value = 0
            showCaptcha.value = false
            
            // 不在这里直接跳转，而是让父组件处理重定向
            // 这样可以确保使用userStore中的重定向方法
          } else {
            // 登录失败
            errorMessage.value = response.message || '登录失败，请检查用户名和密码'
            emit('login-error', response.message)
            
            // 增加登录尝试次数
            loginAttempts.value++
            
            // 如果登录失败5次，显示验证码
            if (loginAttempts.value >= 5) {
              showCaptcha.value = true
              generateCaptcha()
            }
          }
        } else {
          // 注册
          response = await userStore.register({
            username: formData.username,
            email: formData.email,
            password: formData.password
          })
          
          if (response.success) {
            // 注册成功
            emit('register-success', response.data)
            
            // 不在这里直接跳转，而是让父组件处理重定向
            // 这样可以确保使用userStore中的重定向方法
          } else {
            // 注册失败
            errorMessage.value = response.message || '注册失败，请稍后再试'
            emit('register-error', response.message)
          }
        }
      } catch (error) {
        console.error('提交表单错误:', error)
        errorMessage.value = error.message || '操作失败，请稍后再试'
        
        if (isLogin.value) {
          emit('login-error', error.message)
        } else {
          emit('register-error', error.message)
        }
      } finally {
        loading.value = false
      }
    }
    
    // 组件挂载时初始化
    onMounted(() => {
      // 如果URL中有mode参数且值为register，则设置为注册模式
      if (route.query.mode === 'register') {
        isLogin.value = false
      }
    })
    
    return {
      formData,
      isLogin,
      loading,
      errorMessage,
      errors,
      passwordVisible,
      passwordFieldType,
      passwordIcon,
      showCaptcha,
      captchaText,
      captchaInput,
      submitButtonText,
      toggleText,
      toggleMode,
      togglePasswordVisibility,
      generateCaptcha,
      validateField,
      submitForm
    }
  }
}
</script>

<style scoped>
.login-form-container {
  max-width: 400px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #1a1a2e;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  border: 1px solid #16213e;
}

.form-header {
  text-align: center;
  margin-bottom: 2rem;
}

.form-title {
  color: #fff;
  font-size: 1.8rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.form-subtitle {
  color: #94a3b8;
  font-size: 0.9rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  color: #e2e8f0;
  font-weight: 500;
  font-size: 0.9rem;
}

.input-wrapper {
  position: relative;
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  background-color: #0f172a;
  border: 1px solid #334155;
  border-radius: 8px;
  color: #e2e8f0;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input.error {
  border-color: #ef4444;
}

.password-toggle {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.25rem;
}

.captcha-wrapper {
  display: flex;
  gap: 0.5rem;
}

.captcha-input {
  flex: 1;
}

.captcha-display {
  width: 120px;
  height: 46px;
  background-color: #0f172a;
  border: 1px solid #334155;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #e2e8f0;
  font-weight: bold;
  letter-spacing: 2px;
  cursor: pointer;
  user-select: none;
  transition: all 0.2s ease;
}

.captcha-display:hover {
  background-color: #1e293b;
}

.error-message {
  color: #ef4444;
  font-size: 0.85rem;
  margin-top: 0.25rem;
}

.global-error {
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 6px;
  padding: 0.75rem;
  margin-top: 0.5rem;
}

.submit-button {
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.submit-button:hover:not(:disabled) {
  background-color: #2563eb;
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.toggle-mode {
  text-align: center;
  margin-top: 1rem;
}

.toggle-button {
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  font-size: 0.9rem;
  text-decoration: underline;
  padding: 0.5rem;
}

.toggle-button:hover {
  color: #2563eb;
}

@media (max-width: 640px) {
  .login-form-container {
    padding: 1.5rem;
    margin: 0 1rem;
  }
  
  .form-title {
    font-size: 1.5rem;
  }
}
</style>