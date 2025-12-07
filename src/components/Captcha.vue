<template>
  <div class="captcha-container">
    <div class="captcha-input-group">
      <label for="captcha">验证码</label>
      <div class="captcha-input-wrapper">
        <input
          id="captcha"
          v-model="captchaInput"
          type="text"
          placeholder="请输入验证码"
          @input="handleInput"
          @blur="handleBlur"
        />
        <div class="captcha-display" @click="refreshCaptcha" title="点击刷新">
          <canvas ref="captchaCanvas" width="120" height="40"></canvas>
        </div>
      </div>
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  required: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'validation'])

const captchaCanvas = ref(null)
const captchaInput = ref(props.modelValue)
const captchaCode = ref('')
const errorMessage = ref('')

// Generate random captcha code
const generateCaptcha = () => {
  const chars = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  captchaCode.value = code
  drawCaptcha()
  return code
}

// Draw captcha on canvas
const drawCaptcha = () => {
  if (!captchaCanvas.value) return
  
  const ctx = captchaCanvas.value.getContext('2d')
  const width = captchaCanvas.value.width
  const height = captchaCanvas.value.height
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height)
  
  // Background
  ctx.fillStyle = '#f0f0f0'
  ctx.fillRect(0, 0, width, height)
  
  // Interference lines
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`
    ctx.beginPath()
    ctx.moveTo(Math.random() * width, Math.random() * height)
    ctx.lineTo(Math.random() * width, Math.random() * height)
    ctx.stroke()
  }
  
  // Interference dots
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`
    ctx.beginPath()
    ctx.arc(Math.random() * width, Math.random() * height, 1, 0, Math.PI * 2)
    ctx.fill()
  }
  
  // Draw text
  ctx.font = 'bold 24px Arial'
  ctx.textBaseline = 'middle'
  
  for (let i = 0; i < captchaCode.value.length; i++) {
    const char = captchaCode.value[i]
    const x = 20 + i * 25
    const y = 20 + Math.random() * 10 - 5
    const rotation = (Math.random() - 0.5) * 0.4
    
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rotation)
    ctx.fillStyle = `rgba(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100}, 0.9)`
    ctx.fillText(char, 0, 0)
    ctx.restore()
  }
}

// Refresh captcha
const refreshCaptcha = () => {
  generateCaptcha()
  captchaInput.value = ''
  emit('update:modelValue', '')
  // Don't validate immediately on refresh, just clear
  errorMessage.value = ''
  emit('validation', false)
}

// Validate captcha
const validateCaptcha = () => {
  if (props.required && !captchaInput.value) {
    errorMessage.value = '请输入验证码'
    emit('validation', false)
    return false
  }
  
  if (captchaInput.value.toLowerCase() !== captchaCode.value.toLowerCase()) {
    errorMessage.value = '验证码不正确'
    emit('validation', false)
    return false
  }
  
  errorMessage.value = ''
  emit('validation', true)
  return true
}

// Handle input
const handleInput = () => {
  emit('update:modelValue', captchaInput.value)
  // Real-time validation if length matches
  if (captchaInput.value.length === 4) {
    validateCaptcha()
  } else {
    emit('validation', false)
  }
}

// Handle blur
const handleBlur = () => {
  validateCaptcha()
}

// Watch prop changes
watch(() => props.modelValue, (newValue) => {
  captchaInput.value = newValue
})

// Generate on mount
onMounted(() => {
  generateCaptcha()
})

// Expose refresh method for parent components
defineExpose({
  refreshCaptcha,
  validateCaptcha
})
</script>

<style scoped>
.captcha-container {
  margin-bottom: 20px;
}

.captcha-input-group label {
  display: block;
  margin-bottom: 8px;
  color: var(--color-text-primary);
  font-weight: 500;
}

.captcha-input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.captcha-input-wrapper input {
  flex: 1;
  padding: 12px 16px;
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: var(--color-text-primary);
  font-size: 1rem;
  transition: border-color 0.2s;
}

.captcha-input-wrapper input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}

.captcha-display {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s;
  height: 40px;
  border: 1px solid var(--color-border);
}

.captcha-display:hover {
  transform: scale(1.02);
}

.captcha-display canvas {
  display: block;
}

.error-message {
  margin-top: 8px;
  color: var(--color-error);
  font-size: 0.875rem;
}
</style>