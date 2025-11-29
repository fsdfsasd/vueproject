<template>
  <div id="app">
    <!-- 全局加载指示器 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <div class="loading-text">加载中...</div>
    </div>
    
    <!-- 导航栏 -->
    <AppNavbar />
    
    <!-- 主内容区域，带页面切换动画 -->
    <transition name="page-transition" mode="out-in">
      <RouterView :key="$route.fullPath" />
    </transition>
    
    <!-- 全局通知提示 -->
    <div v-if="notification.show" class="global-notification" :class="notification.type">
      <div class="notification-content">
        <span class="notification-icon">{{ notification.icon }}</span>
        <span class="notification-message">{{ notification.message }}</span>
        <button class="notification-close" @click="closeNotification">&times;</button>
      </div>
    </div>
    

  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import { ref, provide, onMounted, onUnmounted } from 'vue'
import AppNavbar from '@/components/AppNavbar.vue'

// 全局状态管理
const isLoading = ref(false)
const notification = ref({  
  show: false,
  message: '',
  type: 'info', // info, success, warning, error
  icon: 'ℹ️'
})

// 性能优化：使用防抖函数减少频繁计算
function debounce(fn, delay) {
  let timer = null
  return function(...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

// 鼠标跟踪效果
onMounted(() => {
  // 鼠标移动事件监听（使用防抖优化性能）
  document.addEventListener('mousemove', debouncedMouseMove)
  
  // 仅在性能较好的设备上创建粒子效果
  if (navigator.hardwareConcurrency > 4 || !navigator.hardwareConcurrency) {
    createParticleLayer()
  }
})

onUnmounted(() => {
  // 移除事件监听
  document.removeEventListener('mousemove', debouncedMouseMove)
  
  // 清理粒子效果
  clearParticles()
})

// 鼠标位置跟踪 - 优化版本，使用requestAnimationFrame减少重绘
let animationFrameId = null

// 处理鼠标移动事件 - 使用requestAnimationFrame优化
function handleMouseMove(event) {
  // 如果已经有待处理的动画帧，取消它
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  
  // 使用requestAnimationFrame确保在下一帧更新，减少重绘次数
  animationFrameId = requestAnimationFrame(() => {
    // 计算鼠标位置相对于窗口的百分比
    const x = event.clientX / window.innerWidth * 100
    const y = event.clientY / window.innerHeight * 100
    
    // 设置CSS变量，用于背景效果
    document.documentElement.style.setProperty('--mouse-x', `${x}%`)
    document.documentElement.style.setProperty('--mouse-y', `${y}%`)
    
    // 只有在粒子层存在时才更新粒子位置
    if (document.querySelector('.particle-layer')) {
      updateParticlesPosition(event.clientX, event.clientY)
    }
    
    animationFrameId = null
  })
}

// 优化的鼠标移动处理函数 - 移除防抖，直接使用requestAnimationFrame
const debouncedMouseMove = handleMouseMove

// 优化的粒子动画系统 - 使用requestAnimationFrame和GPU加速
let particleAnimationFrameId = null
let particles = []
const maxParticles = 15 // 减少粒子数量以提高性能

function createParticleElement() {
  const particle = document.createElement('div')
  particle.className = 'particle'
  // 使用transform替代left/top以启用GPU加速
  // Edge浏览器优化：添加前缀和额外的GPU加速属性
  particle.style.msTransform = `translate(${Math.random() * window.innerWidth}px, ${Math.random() * window.innerHeight}px) translateZ(0)`
  particle.style.webkitTransform = `translate(${Math.random() * window.innerWidth}px, ${Math.random() * window.innerHeight}px) translateZ(0)`
  particle.style.transform = `translate(${Math.random() * window.innerWidth}px, ${Math.random() * window.innerHeight}px) translateZ(0)`
  particle.style.width = `${Math.random() * 4 + 2}px`
  particle.style.height = particle.style.width
  particle.style.opacity = Math.random() * 0.5 + 0.3
  particle.style.willChange = 'transform, opacity' // 提前通知浏览器需要动画
  particle.style.msBackfaceVisibility = 'hidden'
  particle.style.webkitBackfaceVisibility = 'hidden'
  particle.style.backfaceVisibility = 'hidden'
  particle.style.msPerspective = '1000'
  particle.style.webkitPerspective = '1000'
  particle.style.perspective = '1000'
  return particle
}

function createParticleLayer() {
  // 检查是否已存在粒子层
  if (document.querySelector('.particle-layer')) return
  
  const particleLayer = document.createElement('div')
  particleLayer.className = 'particle-layer'
  particleLayer.style.willChange = 'transform' // GPU加速
  document.body.appendChild(particleLayer)
  
  // 创建并添加粒子
  for (let i = 0; i < maxParticles; i++) {
    const particle = createParticleElement()
    particleLayer.appendChild(particle)
    particles.push({
      element: particle,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.5, // 降低速度以提高性能
      vy: (Math.random() - 0.5) * 0.5,
      size: parseFloat(particle.style.width),
      opacity: parseFloat(particle.style.opacity)
    })
  }
  
  // 启动优化的动画循环
  animateParticles()
}

// 优化的粒子动画循环 - 使用requestAnimationFrame
function animateParticles() {
  particleAnimationFrameId = requestAnimationFrame(animateParticles)
  
  const currentTime = Date.now() * 0.001 // 转换为秒
  
  particles.forEach((particle, index) => {
    // 更新位置
    particle.x += particle.vx
    particle.y += particle.vy
    
    // 边界检测
    if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1
    if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1
    
    // 使用transform进行GPU加速的动画
    // Edge浏览器优化：添加前缀和额外的GPU加速属性
    const scale = 1 + Math.sin(currentTime + index) * 0.1
    particle.element.style.msTransform = `translate(${particle.x}px, ${particle.y}px) scale(${scale}) translateZ(0)`
    particle.element.style.webkitTransform = `translate(${particle.x}px, ${particle.y}px) scale(${scale}) translateZ(0)`
    particle.element.style.transform = `translate(${particle.x}px, ${particle.y}px) scale(${scale}) translateZ(0)`
  })
}

// 优化的粒子位置更新函数
function updateParticlesPosition(clientX, clientY) {
  // 使用requestAnimationFrame确保在下一帧执行
  if (particleAnimationFrameId) {
    cancelAnimationFrame(particleAnimationFrameId)
  }
  
  particleAnimationFrameId = requestAnimationFrame(() => {
    particles.forEach((particle, index) => {
      const dx = clientX - particle.x
      const dy = clientY - particle.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance < 100) {
        const force = (100 - distance) / 100
        const angle = Math.atan2(dy, dx)
        particle.vx -= Math.cos(angle) * force * 0.2 // 降低力度以提高性能
        particle.vy -= Math.sin(angle) * force * 0.2
        
        // 限制最大速度
        const maxSpeed = 2
        const currentSpeed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy)
        if (currentSpeed > maxSpeed) {
          particle.vx = (particle.vx / currentSpeed) * maxSpeed
          particle.vy = (particle.vy / currentSpeed) * maxSpeed
        }
      }
    })
  })
}

// 清理粒子
function clearParticles() {
  // 取消动画帧
  if (particleAnimationFrameId) {
    cancelAnimationFrame(particleAnimationFrameId)
    particleAnimationFrameId = null
  }
  
  // 清空粒子数组
  particles = []
  
  // 移除DOM元素
  const particleLayer = document.querySelector('.particle-layer')
  if (particleLayer) {
    document.body.removeChild(particleLayer)
  }
}

// 通知方法
function showNotification(message, type = 'info', duration = 3000) {
  notification.value = {
    show: true,
    message,
    type,
    icon: type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'error' ? '❌' : 'ℹ️'
  }
  
  // 自动关闭通知
  if (duration > 0) {
    setTimeout(() => {
      closeNotification()
    }, duration)
  }
}

function closeNotification() {
  notification.value.show = false
}

// 提供全局方法给子组件使用
provide('showNotification', showNotification)
provide('setLoading', (status) => { isLoading.value = status })
</script>

<style>
/* 粒子浮动动画 */
@keyframes float {
  0% {
    transform: translateY(0) translateX(0);
  }
  25% {
    transform: translateY(-8px) translateX(4px);
  }
  50% {
    transform: translateY(0) translateX(8px);
  }
  75% {
    transform: translateY(8px) translateX(4px);
  }
  100% {
    transform: translateY(0) translateX(0);
  }
}

/* 粒子基础样式 */
.particle {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  transition: transform 0.05s ease-out, opacity 0.05s ease-out;
}

/* 粒子层样式 */
.particle-layer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  opacity: 0.5;
}

html {
  font-size: 16px;
  scroll-behavior: smooth;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #ffffff;
  color: #333333;
  overflow-x: hidden;
  user-select: none;
  -webkit-user-select: none;
}

#app {
  min-width: 320px;
  max-width: 1920px;
  width: 100%;
  min-height: 100vh;
  margin: 0 auto;
  position: relative;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  overflow-x: hidden;
}



/* 加载指示器 */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid #3498db;
  border-top: 3px solid transparent;
  border-radius: 50%;
  margin-bottom: 15px;
}

.loading-text {
  color: #ffffff;
  font-size: 18px;
  font-weight: 500;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 全局通知样式 */
.global-notification {
  position: fixed;
  top: 20px;
  right: 20px;
  max-width: 400px;
  min-width: 300px;
  padding: 15px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  animation: slideIn 0.05s ease-out;
  z-index: 9998;
}

.global-notification.info {
  background-color: #3498db;
}

.global-notification.success {
  background-color: #2ecc71;
}

.global-notification.warning {
  background-color: #f39c12;
}

.global-notification.error {
  background-color: #e74c3c;
}

.notification-content {
  display: flex;
  align-items: center;
  width: 100%;
}

.notification-icon {
  margin-right: 10px;
  font-size: 20px;
}

.notification-message {
  flex: 1;
  color: #ffffff;
  font-weight: 500;
}

.notification-close {
  background: none;
  border: none;
  color: #ffffff;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.05s;
}

.notification-close:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 页面切换动画样式 */
.page-transition-enter-active,
.page-transition-leave-active {
  transition: all 0.05s ease-in-out;
  position: relative;
  z-index: 1;
}

.page-transition-enter-from {
  opacity: 0;
  transform: translateY(30px) scale(0.95);
}

.page-transition-leave-to {
  opacity: 0;
  transform: translateY(-30px) scale(0.95);
}

/* 为切换中的页面添加深度效果 */
.page-transition-enter-active {
  z-index: 10;
}

.page-transition-leave-active {
  z-index: 1;
}

/* 为主要内容添加平滑动画 */
.page-transition-enter-active .profile-container {
  animation: fadeInUp 0.05s ease-out;
}

/* 确保在电脑端有最佳的用户体验 */
@media (min-width: 1024px) {
  /* 针对大屏幕的优化 */
  .global-notification {
    right: 40px;
  }
  
  html {
    cursor: default;
  }
}
</style>
