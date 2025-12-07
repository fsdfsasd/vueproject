<template>
  <div class="register-form-container">
    <div class="form-header">
      <h2 class="form-title">创建账号</h2>
      <p class="form-subtitle">加入我们的游戏社区</p>
    </div>

    <Form @submit="onSubmit" :validation-schema="schema" class="register-form" v-slot="{ errors, isSubmitting }">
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
            placeholder="请输入用户名（4-16位字母数字组合）"
          />
        </div>
        <ErrorMessage name="username" class="error-message" />
      </div>
      
      <!-- 手机号输入 -->
      <div class="form-group">
        <label for="phone" class="form-label">手机号</label>
        <div class="input-wrapper">
          <Field
            id="phone"
            name="phone"
            type="text"
            class="form-input"
            :class="{ 'error': errors.phone }"
            placeholder="请输入手机号"
          />
        </div>
        <ErrorMessage name="phone" class="error-message" />
      </div>
      
      <!-- 邮箱输入 -->
      <div class="form-group">
        <label for="email" class="form-label">邮箱</label>
        <div class="input-wrapper">
          <Field
            id="email"
            name="email"
            type="email"
            class="form-input"
            :class="{ 'error': errors.email }"
            placeholder="请输入您的邮箱"
          />
        </div>
        <ErrorMessage name="email" class="error-message" />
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
            placeholder="至少8位含大小写字母与特殊符号"
            @input="updatePasswordStrength"
            v-model="passwordValue"
          />
          <button type="button" class="password-toggle" @click="showPassword = !showPassword">
            {{ showPassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <ErrorMessage name="password" class="error-message" />
        
        <!-- Password Strength Meter -->
        <div class="password-strength" v-if="passwordValue">
          <div class="strength-bar">
            <div 
              class="strength-fill" 
              :class="passwordStrengthClass"
              :style="{ width: passwordStrengthPercentage + '%' }"
            ></div>
          </div>
          <span class="strength-text">{{ passwordStrengthText }}</span>
        </div>
      </div>
      
      <!-- 确认密码输入 -->
      <div class="form-group">
        <label for="confirmPassword" class="form-label">确认密码</label>
        <div class="input-wrapper">
          <Field
            id="confirmPassword"
            name="confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            class="form-input"
            :class="{ 'error': errors.confirmPassword }"
            placeholder="请再次输入密码"
          />
          <button type="button" class="password-toggle" @click="showConfirmPassword = !showConfirmPassword">
            {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <ErrorMessage name="confirmPassword" class="error-message" />
      </div>

      <!-- 头像选择 -->
      <div class="form-group">
        <label class="form-label">选择头像</label>
        <div class="avatar-selector">
          <div 
            v-for="avatar in avatarOptions" 
            :key="avatar"
            class="avatar-option"
            :class="{ selected: selectedAvatar === avatar }"
            @click="selectedAvatar = avatar"
          >
            {{ avatar }}
          </div>
        </div>
      </div>
      
      <!-- Captcha -->
      <div class="form-group">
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
        注册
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
import { 
  usernameSchema, 
  passwordSchema, 
  phoneSchema, 
  emailSchema 
} from '@/utils/validationRules'

const emit = defineEmits(['register-success', 'register-error'])

const userStore = useUserStore()
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const passwordValue = ref('')
const captchaValue = ref('')
const captchaValid = ref(false)
const captchaRef = ref(null)
const selectedAvatar = ref('👤')

const avatarOptions = [
  '👤', '😎', '🦴', '⚔️', '🐰', '🌟', '🌻', '🌃', '🤖', '🎮', '🎯', '🎲'
]

// Validation Schema
const schema = yup.object({
  username: usernameSchema,
  phone: phoneSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: yup.string()
    .required('请确认密码')
    .oneOf([yup.ref('password')], '两次输入的密码不一致')
})

const onCaptchaValidation = (isValid) => {
  captchaValid.value = isValid
}

// Password Strength Logic
const passwordStrengthPercentage = ref(0)
const passwordStrengthClass = ref('')
const passwordStrengthText = ref('')

const updatePasswordStrength = () => {
  const val = passwordValue.value
  let score = 0
  if (!val) {
    passwordStrengthPercentage.value = 0
    return
  }
  
  if (val.length >= 8) score += 20
  if (/[A-Z]/.test(val)) score += 20
  if (/[a-z]/.test(val)) score += 20
  if (/[0-9]/.test(val)) score += 20
  if (/[^A-Za-z0-9]/.test(val)) score += 20
  
  passwordStrengthPercentage.value = score
  
  if (score < 40) {
    passwordStrengthClass.value = 'weak'
    passwordStrengthText.value = '弱'
  } else if (score < 80) {
    passwordStrengthClass.value = 'medium'
    passwordStrengthText.value = '中'
  } else {
    passwordStrengthClass.value = 'strong'
    passwordStrengthText.value = '强'
  }
}

const onSubmit = async (values, { setErrors }) => {
  if (!captchaValid.value) {
    if (captchaRef.value) captchaRef.value.validateCaptcha()
    return
  }

  try {
    const registerData = {
      ...values,
      avatar: selectedAvatar.value
    }
    
    const result = await userStore.register(registerData)
    
    if (result.success) {
      emit('register-success', result.data)
    } else {
      setErrors({ apiError: result.message })
      emit('register-error', result.message)
      // Refresh captcha on error
      if (captchaRef.value) captchaRef.value.refreshCaptcha()
    }
  } catch (error) {
    console.error('Register error:', error)
    setErrors({ apiError: '注册发生错误，请稍后重试' })
  }
}
</script>

<style scoped>
.register-form-container {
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

/* Password Strength */
.password-strength {
  margin-top: 8px;
}

.strength-bar {
  height: 4px;
  background: var(--color-bg-tertiary);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 4px;
}

.strength-fill {
  height: 100%;
  transition: width 0.3s ease, background-color 0.3s ease;
}

.strength-fill.weak { background-color: var(--color-error); }
.strength-fill.medium { background-color: var(--color-warning); }
.strength-fill.strong { background-color: var(--color-success); }

.strength-text {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

/* Avatar Selector */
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
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: 1.5rem;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s;
}

.avatar-option:hover {
  background: var(--color-bg-secondary);
  border-color: var(--color-primary-light);
}

.avatar-option.selected {
  background: var(--color-primary-light);
  border-color: var(--color-primary);
}
</style>
