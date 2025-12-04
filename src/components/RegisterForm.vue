<template>
  <div class="register-form">
    <Form @submit="onSubmit" :validation-schema="schema" v-slot="{ errors, isSubmitting }">
      <div class="form-group">
        <label for="username">用户名</label>
        <Field
          id="username"
          name="username"
          type="text"
          v-model="username"
          placeholder="请输入用户名（4-16位字母数字组合）"
          :class="{ 'error': errors.username }"
        />
        <ErrorMessage name="username" class="error-message" />
      </div>
      
      <div class="form-group">
        <label for="phone">手机号</label>
        <Field
          id="phone"
          name="phone"
          type="text"
          v-model="phone"
          placeholder="请输入手机号"
          :class="{ 'error': errors.phone }"
        />
        <ErrorMessage name="phone" class="error-message" />
      </div>
      
      <div class="form-group">
        <label for="email">邮箱</label>
        <Field
          id="email"
          name="email"
          type="email"
          v-model="email"
          placeholder="请输入您的邮箱"
          :class="{ 'error': errors.email }"
        />
        <ErrorMessage name="email" class="error-message" />
      </div>
      
      <div class="form-group">
        <label for="password">密码</label>
        <div class="password-input-wrapper">
          <Field
            id="password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            v-model="password"
            placeholder="请输入密码（至少8位含大小写字母与特殊符号）"
            :class="{ 'error': errors.password }"
          />
          <button type="button" class="toggle-password" @click="togglePassword">
            {{ showPassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <ErrorMessage name="password" class="error-message" />
        <div class="password-strength" v-if="password">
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
      
      <div class="form-group">
        <label for="confirmPassword">确认密码</label>
        <div class="password-input-wrapper">
          <Field
            id="confirmPassword"
            name="confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            v-model="confirmPassword"
            placeholder="请再次输入密码"
            :class="{ 'error': errors.confirmPassword }"
          />
          <button type="button" class="toggle-password" @click="toggleConfirmPassword">
            {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <ErrorMessage name="confirmPassword" class="error-message" />
      </div>
      
      <div class="form-group">
        <Captcha 
          v-model="captcha" 
          @validation="onCaptchaValidation"
          ref="captchaRef"
        />
      </div>
      
      <div class="form-group">
        <label for="avatar">选择头像</label>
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
      
      <div class="form-options">
        <label class="checkbox-container">
          <Field name="agreeTerms" type="checkbox" v-model="agreeTerms" />
          <span class="checkmark"></span>
          我同意<a href="#" class="terms-link">用户协议</a>和<a href="#" class="terms-link">隐私政策</a>
        </label>
      </div>
      
      <button type="submit" class="auth-button" :disabled="isSubmitting || !captchaValid">
        <span v-if="!isSubmitting">注册</span>
        <span v-else class="loading-spinner"></span>
      </button>
      
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
    </Form>
  </div>
</template>

<script>
import { ref, reactive, computed, watch } from 'vue'
import { Form, Field, ErrorMessage } from 'vee-validate'
import * as yup from 'yup'
import Captcha from './Captcha.vue'

export default {
  name: 'RegisterForm',
  components: {
    Form,
    Field,
    ErrorMessage,
    Captcha
  },
  emits: ['register-success', 'register-error'],
  setup(props, { emit }) {
    const username = ref('')
    const phone = ref('')
    const email = ref('')
    const password = ref('')
    const confirmPassword = ref('')
    const captcha = ref('')
    const selectedAvatar = ref('👤')
    const agreeTerms = ref(false)
    const showPassword = ref(false)
    const showConfirmPassword = ref(false)
    const captchaValid = ref(false)
    const errorMessage = ref('')
    const captchaRef = ref(null)
    
    // 头像选项
    const avatarOptions = [
      '👤', '😎', '🦴', '⚔️', '🐰', '🌟', '🌻', '🌃', '🤖', '🎮', '🎯', '🎲'
    ]
    
    // 密码强度计算
    const passwordStrength = computed(() => {
      if (!password.value) return 0
      
      let strength = 0
      
      // 长度检查
      if (password.value.length >= 8) strength += 20
      if (password.value.length >= 12) strength += 10
      
      // 包含小写字母
      if (/[a-z]/.test(password.value)) strength += 20
      
      // 包含大写字母
      if (/[A-Z]/.test(password.value)) strength += 20
      
      // 包含数字
      if (/[0-9]/.test(password.value)) strength += 15
      
      // 包含特殊字符
      if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password.value)) strength += 15
      
      return Math.min(strength, 100)
    })
    
    // 密码强度百分比
    const passwordStrengthPercentage = computed(() => passwordStrength.value)
    
    // 密码强度类名
    const passwordStrengthClass = computed(() => {
      if (passwordStrength.value < 40) return 'weak'
      if (passwordStrength.value < 70) return 'medium'
      return 'strong'
    })
    
    // 密码强度文本
    const passwordStrengthText = computed(() => {
      if (passwordStrength.value < 40) return '弱'
      if (passwordStrength.value < 70) return '中等'
      return '强'
    })
    
    // 表单验证规则
    const schema = yup.object({
      username: yup
        .string()
        .required('请输入用户名')
        .matches(/^[a-zA-Z0-9]{4,16}$/, '用户名必须是4-16位字母数字组合'),
      phone: yup
        .string()
        .required('请输入手机号')
        .matches(/^1[3-9]\d{9}$/, '请输入有效的手机号'),
      email: yup
        .string()
        .required('请输入邮箱')
        .email('请输入有效的邮箱地址'),
      password: yup
        .string()
        .required('请输入密码')
        .min(8, '密码至少需要8位')
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])/,
          '密码必须包含大小写字母、数字和特殊符号'
        ),
      confirmPassword: yup
        .string()
        .required('请确认密码')
        .oneOf([yup.ref('password'), null], '两次输入的密码不一致'),
      agreeTerms: yup
        .boolean()
        .oneOf([true], '请同意用户协议和隐私政策')
    })
    
    // 切换密码显示状态
    const togglePassword = () => {
      showPassword.value = !showPassword.value
    }
    
    const toggleConfirmPassword = () => {
      showConfirmPassword.value = !showConfirmPassword.value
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
        // 调用用户存储的注册方法
        const { useUserStore } = await import('@/stores/userStore')
        const userStore = useUserStore()
        
        const result = await userStore.register({
          username: values.username,
          phone: values.phone,
          email: values.email,
          password: values.password,
          avatar: selectedAvatar.value
        })
        
        if (result.success) {
          emit('register-success', {
            username: values.username,
            phone: values.phone,
            email: values.email,
            avatar: selectedAvatar.value
          })
        } else {
          errorMessage.value = result.message || '注册失败，请稍后再试'
          // 刷新验证码
          if (captchaRef.value) {
            captchaRef.value.refreshCaptcha()
          }
        }
        
        setSubmitting(false)
      } catch (error) {
        errorMessage.value = error.message || '注册失败，请稍后再试'
        // 刷新验证码
        if (captchaRef.value) {
          captchaRef.value.refreshCaptcha()
        }
        setSubmitting(false)
      }
    }
    
    return {
      username,
      phone,
      email,
      password,
      confirmPassword,
      captcha,
      selectedAvatar,
      agreeTerms,
      showPassword,
      showConfirmPassword,
      captchaValid,
      errorMessage,
      captchaRef,
      avatarOptions,
      passwordStrengthPercentage,
      passwordStrengthClass,
      passwordStrengthText,
      schema,
      togglePassword,
      toggleConfirmPassword,
      onCaptchaValidation,
      onSubmit
    }
  }
}
</script>

<style scoped>
.register-form {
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

.password-strength {
  margin-top: 8px;
}

.strength-bar {
  height: 4px;
  background: rgba(148, 163, 184, 0.2);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 4px;
}

.strength-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.strength-fill.weak {
  background-color: #f87171;
}

.strength-fill.medium {
  background-color: #fbbf24;
}

.strength-fill.strong {
  background-color: #34d399;
}

.strength-text {
  font-size: 0.75rem;
  color: #94a3b8;
}

.error-message {
  color: #f87171;
  font-size: 0.875rem;
  margin-top: 8px;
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

.form-options {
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

.terms-link {
  color: #8b5cf6;
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s;
}

.terms-link:hover {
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