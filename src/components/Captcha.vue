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
        <div class="captcha-display" @click="refreshCaptcha">
          <canvas ref="captchaCanvas" width="120" height="40"></canvas>
          <div class="refresh-icon">🔄</div>
        </div>
      </div>
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'

export default {
  name: 'Captcha',
  emits: ['update:modelValue', 'validation'],
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    required: {
      type: Boolean,
      default: true
    }
  },
  setup(props, { emit }) {
    const captchaCanvas = ref(null)
    const captchaInput = ref(props.modelValue)
    const captchaCode = ref('')
    const errorMessage = ref('')
    
    // 生成随机验证码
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
    
    // 绘制验证码
    const drawCaptcha = () => {
      if (!captchaCanvas.value) return
      
      const ctx = captchaCanvas.value.getContext('2d')
      const width = captchaCanvas.value.width
      const height = captchaCanvas.value.height
      
      // 清空画布
      ctx.clearRect(0, 0, width, height)
      
      // 设置背景
      ctx.fillStyle = '#f0f0f0'
      ctx.fillRect(0, 0, width, height)
      
      // 绘制干扰线
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`
        ctx.beginPath()
        ctx.moveTo(Math.random() * width, Math.random() * height)
        ctx.lineTo(Math.random() * width, Math.random() * height)
        ctx.stroke()
      }
      
      // 绘制干扰点
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`
        ctx.beginPath()
        ctx.arc(Math.random() * width, Math.random() * height, 1, 0, Math.PI * 2)
        ctx.fill()
      }
      
      // 绘制验证码文字
      ctx.font = '20px Arial'
      ctx.textBaseline = 'middle'
      
      for (let i = 0; i < captchaCode.value.length; i++) {
        const char = captchaCode.value[i]
        const x = 20 + i * 25
        const y = 20 + Math.random() * 10 - 5
        const rotation = (Math.random() - 0.5) * 0.4
        
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(rotation)
        ctx.fillStyle = `rgba(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100}, 0.8)`
        ctx.fillText(char, 0, 0)
        ctx.restore()
      }
    }
    
    // 刷新验证码
    const refreshCaptcha = () => {
      generateCaptcha()
      captchaInput.value = ''
      emit('update:modelValue', '')
      validateCaptcha()
    }
    
    // 验证验证码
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
    
    // 处理输入
    const handleInput = () => {
      emit('update:modelValue', captchaInput.value)
      if (captchaInput.value.length === 4) {
        validateCaptcha()
      }
    }
    
    // 处理失焦
    const handleBlur = () => {
      validateCaptcha()
    }
    
    // 监听父组件传入的值变化
    watch(() => props.modelValue, (newValue) => {
      captchaInput.value = newValue
    })
    
    // 组件挂载时生成验证码
    onMounted(() => {
      generateCaptcha()
    })
    
    return {
      captchaCanvas,
      captchaInput,
      errorMessage,
      refreshCaptcha,
      handleInput,
      handleBlur
    }
  }
}
</script>

<style scoped>
.captcha-container {
  margin-bottom: 20px;
}

.captcha-input-group label {
  display: block;
  margin-bottom: 8px;
  color: #e2e8f0;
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
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  color: #f1f5f9;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.captcha-input-wrapper input:focus {
  outline: none;
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.captcha-display {
  position: relative;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s;
}

.captcha-display:hover {
  transform: scale(1.02);
}

.captcha-display canvas {
  display: block;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.refresh-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.8);
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.captcha-display:hover .refresh-icon {
  opacity: 1;
}

.error-message {
  margin-top: 8px;
  color: #f87171;
  font-size: 0.875rem;
}
</style>