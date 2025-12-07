<template>
  <div class="login-form-container">
    <div class="form-header">
      <h2 class="form-title">欢迎回来</h2>
      <p class="form-subtitle">登录您的游戏社区账号</p>
    </div>

    <Form @submit="onSubmit" :validation-schema="schema" class="login-form" v-slot="{ errors, isSubmitting }">
      <!-- 用户名输入 -->
      <div class="form-group">
        <label for="username" class="form-label">用户名</label>
        <div class="input-wrapper">
          <Field
            id="username"
            name="username"
            type="text"
            class="form-input"
            :class="{ 'error': errors.username }"
            placeholder="请输入用户名"
          />
        </div>
        <ErrorMessage name="username" class="error-message" />
      </div>

      <!-- 密码输入 -->
      <div class="form-group">
        <label for="password" class="form-label">密码</label>
        <div class="input-wrapper">
          <Field
            id="password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            class="form-input"
            :class="{ 'error': errors.password }"
            placeholder="请输入密码"
          />
          <button
            type="button"
            class="password-toggle"
            @click="showPassword = !showPassword"
          >
            {{ showPassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <ErrorMessage name="password" class="error-message" />
      </div>

      <!-- 验证码（登录失败5次后显示） -->
      <div v-if="failedAttempts >= 5" class="form-group">
        <Captcha 
          v-model="captchaValue" 
          @validation="onCaptchaValidation"
          :required="true"
          ref="captchaRef"
        />
      </div>

      <!-- 提交按钮 -->
      <GlobalButton 
        type="submit" 
        class="submit-button" 
        :loading="isSubmitting"
        :disabled="isSubmitting"
      >
        登录
      </GlobalButton>
    </Form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Form, Field, ErrorMessage } from 'vee-validate'
import * as yup from 'yup'
import { useUserStore } from '@/stores/userStore'
import Captcha from './Captcha.vue'
import { usernameSchema } from '@/utils/validationRules'

const emit = defineEmits(['login-success', 'login-error'])

const userStore = useUserStore()

const showPassword = ref(false)
const failedAttempts = ref(0)
const captchaValue = ref('')
const captchaValid = ref(false)
const captchaRef = ref(null)

// Validation Schema
const schema = yup.object({
  username: usernameSchema,
  password: yup.string().required('请输入密码')
})

const onCaptchaValidation = (isValid) => {
  captchaValid.value = isValid
}

const onSubmit = async (values, { setErrors }) => {
  // Check captcha if needed
  if (failedAttempts.value >= 5 && !captchaValid.value) {
    if (captchaRef.value) captchaRef.value.validateCaptcha()
    return
  }

  try {
    const result = await userStore.login(values)
    
    if (result.success) {
      failedAttempts.value = 0
      emit('login-success', result.data)
    } else {
      failedAttempts.value++
      // If we just hit 5 attempts, clear captcha to force generation
      if (failedAttempts.value === 5) {
        // Wait for DOM update so captchaRef is available
        setTimeout(() => {
          if (captchaRef.value) captchaRef.value.refreshCaptcha()
        }, 0)
      }
      
      setErrors({ apiError: result.message })
      emit('login-error', result.message)
      
      // Also refresh captcha on failure if it's visible
      if (failedAttempts.value >= 5 && captchaRef.value) {
        captchaRef.value.refreshCaptcha()
      }
    }
  } catch (error) {
    failedAttempts.value++
    console.error('Login error:', error)
    setErrors({ apiError: '登录发生错误，请稍后重试' })
  }
}
</script>

<style scoped>
.login-form-container {
  width: 100%;
}

.form-header {
  text-align: center;
  margin-bottom: 24px;
}

.form-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 8px;
}

.form-subtitle {
  color: var(--color-text-secondary);
  font-size: 0.95rem;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  color: var(--color-text-primary);
  font-weight: 500;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: var(--color-text-primary);
  font-size: 1rem;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}

.form-input.error {
  border-color: var(--color-error);
}

.password-toggle {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  color: var(--color-text-secondary);
  padding: 4px;
}

.error-message {
  margin-top: 6px;
  color: var(--color-error);
  font-size: 0.875rem;
}

.submit-button {
  width: 100%;
  margin-top: 10px;
}
</style>
