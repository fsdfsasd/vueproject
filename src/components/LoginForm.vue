<template>
  <div class="login-form">
    <Form @submit="onSubmit" :validation-schema="schema" v-slot="{ errors, isSubmitting }">
      <div class="form-group">
        <label for="username">用户名/手机号</label>
        <Field
          id="username"
          name="username"
          type="text"
          v-model="username"
          placeholder="请输入用户名或手机号"
          :class="{ 'error': errors.username }"
        />
        <ErrorMessage name="username" class="error-message" />
      </div>
      
      <div class="form-group">
        <label for="password">密码</label>
        <div class="password-input-wrapper">
          <Field
            id="password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            v-model="password"
            placeholder="请输入密码"
            :class="{ 'error': errors.password }"
          />
          <button type="button" class="toggle-password" @click="togglePassword">
            {{ showPassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <ErrorMessage name="password" class="error-message" />
      </div>
      
      <div class="form-group">
        <Captcha 
          v-model="captcha" 
          @validation="onCaptchaValidation"
          ref="captchaRef"
        />
      </div>
      
      <div class="form-options">
        <label class="checkbox-container">
          <Field name="remember" type="checkbox" v-model="remember" />
          <span class="checkmark"></span>
          记住我
        </label>
        <a href="#" class="forgot-password">忘记密码?</a>
      </div>
      
      <button type="submit" class="auth-button" :disabled="isSubmitting || !captchaValid">
        <span v-if="!isSubmitting">登录</span>
        <span v-else class="loading-spinner"></span>
      </button>
      
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
    </Form>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { Form, Field, ErrorMessage } from 'vee-validate'
import * as yup from 'yup'
import Captcha from './Captcha.vue'

export default {
  name: 'LoginForm',
  components: {
    Form,
    Field,
    ErrorMessage,
    Captcha
  },
  emits: ['login-success', 'login-error'],
  setup(props, { emit }) {
    const username = ref('')
    const password = ref('')
    const captcha = ref('')
    const remember = ref(false)
    const showPassword = ref(false)
    const captchaValid = ref(false)
    const errorMessage = ref('')
    const captchaRef = ref(null)
    
    // 表单验证规则
    const schema = yup.object({
      username: yup
        .string()
        .required('请输入用户名或手机号')
        .test(
          'username-or-phone',
          '请输入有效的用户名或手机号',
          (value) => {
            // 用户名验证：4-16位字母数字组合
            const usernameRegex = /^[a-zA-Z0-9]{4,16}$/
            // 手机号验证：1开头的11位数字
            const phoneRegex = /^1[3-9]\d{9}$/
            
            return usernameRegex.test(value) || phoneRegex.test(value)
          }
        ),
      password: yup
        .string()
        .required('请输入密码')
        .min(8, '密码至少需要8位')
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])/,
          '密码必须包含大小写字母、数字和特殊符号'
        ),
      remember: yup.boolean()
    })
    
    // 切换密码显示状态
    const togglePassword = () => {
      showPassword.value = !showPassword.value
    }
    
    // 验证码验证回调
    const onCaptchaValidation = (isValid) => {
      captchaValid.value = isValid
    }
    
    // 表单提交
    const onSubmit = async (values, { setSubmitting }) => {
      if (!captchaValid.value) {
        errorMessage.value = '请输入正确的验证码'
        setSubmitting(false)
        return
      }
      
      errorMessage.value = ''
      
      try {
        // 调用用户存储的登录方法
        const { useUserStore } = await import('@/stores/userStore')
        const userStore = useUserStore()
        
        const result = await userStore.login({
          username: values.username,
          password: values.password,
          remember: values.remember
        })
        
        if (result.success) {
          emit('login-success', {
            username: values.username,
            remember: values.remember
          })
        } else {
          errorMessage.value = result.message || '登录失败，请稍后再试'
          // 刷新验证码
          if (captchaRef.value) {
            captchaRef.value.refreshCaptcha()
          }
        }
        
        setSubmitting(false)
      } catch (error) {
        errorMessage.value = error.message || '登录失败，请稍后再试'
        // 刷新验证码
        if (captchaRef.value) {
          captchaRef.value.refreshCaptcha()
        }
        setSubmitting(false)
      }
    }
    
    return {
      username,
      password,
      captcha,
      remember,
      showPassword,
      captchaValid,
      errorMessage,
      captchaRef,
      schema,
      togglePassword,
      onCaptchaValidation,
      onSubmit
    }
  }
}
</script>

<style scoped>
.login-form {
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

.form-group input.error {
  border-color: #f87171;
}

.password-input-wrapper {
  position: relative;
}

.password-input-wrapper input {
  padding-right: 45px;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.toggle-password:hover {
  opacity: 1;
}

.error-message {
  color: #f87171;
  font-size: 0.875rem;
  margin-top: 8px;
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

.forgot-password {
  color: #8b5cf6;
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s;
}

.forgot-password:hover {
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
</style>