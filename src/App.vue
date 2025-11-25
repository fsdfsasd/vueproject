<template>
  <div id="app">
    <!-- 全局加载指示器 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <div class="loading-text">加载中...</div>
    </div>
    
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
    
    <!-- 页脚官网链接 -->
    <footer class="footer">
      <a href="https://df.qq.com/" class="official-link" target="_blank" rel="noopener noreferrer">
        前往次元回廊官网
      </a>
    </footer>
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import { ref, provide, onMounted, onUnmounted } from 'vue'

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

// 处理鼠标移动事件
function handleMouseMove(event) {
  // 计算鼠标位置相对于窗口的百分比
  const x = event.clientX / window.innerWidth * 100
  const y = event.clientY / window.innerHeight * 100
  
  // 设置CSS变量，用于背景效果
  document.documentElement.style.setProperty('--mouse-x', `${x}%`)
  document.documentElement.style.setProperty('--mouse-y', `${y}%`)
  
  // 更新粒子效果的鼠标位置
  updateParticlesPosition(event.clientX, event.clientY)
}

// 使用防抖优化的鼠标移动处理函数
const debouncedMouseMove = debounce(handleMouseMove, 16) // 约60fps

// 创建粒子效果层
function createParticleLayer() {
  // 检查是否已存在粒子层
  if (document.querySelector('.particle-layer')) return
  
  const particleLayer = document.createElement('div')
  particleLayer.className = 'particle-layer'
  document.body.appendChild(particleLayer)
  
  // 性能优化：根据设备性能调整粒子数量
  const isMobile = window.innerWidth < 768
  const particleCount = isMobile ? Math.floor(window.innerWidth / 100) : Math.floor(window.innerWidth / 70)
  
  // 批量创建粒子，减少DOM操作次数
  const fragment = document.createDocumentFragment()
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div')
    
    // 随机粒子样式
    const size = Math.random() * 2 + 1 // 减小粒子尺寸
    const opacity = Math.random() * 0.3 + 0.05 // 降低默认不透明度
    const color = `rgba(74, 158, 255, ${opacity})`
    
    // 使用CSS类而不是内联样式，提高渲染性能
    particle.className = 'particle'
    particle.style.width = `${size}px`
    particle.style.height = `${size}px`
    particle.style.background = color
    particle.style.left = `${Math.random() * 100}%`
    particle.style.top = `${Math.random() * 100}%`
    particle.style.animationDuration = `${Math.random() * 15 + 15}s`
    particle.style.animationDelay = `${Math.random() * 10}s`
    particle.dataset.originalOpacity = opacity
    
    fragment.appendChild(particle)
  }
  
  // 一次性添加所有粒子
  particleLayer.appendChild(fragment)
}

// 更新粒子位置
function updateParticlesPosition(mouseX, mouseY) {
  const particles = document.querySelectorAll('.particle')
  
  // 性能优化：使用requestAnimationFrame进行动画更新
  requestAnimationFrame(() => {
    particles.forEach(particle => {
      const rect = particle.getBoundingClientRect()
      const dx = mouseX - (rect.left + rect.width / 2)
      const dy = mouseY - (rect.top + rect.height / 2)
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      // 只有在一定距离内的粒子才会受到影响
      if (distance < 150) {
        const force = (150 - distance) / 150 * 15 // 减小力的大小
        const angle = Math.atan2(dy, dx)
        const offsetX = Math.cos(angle) * force
        const offsetY = Math.sin(angle) * force
        
        particle.style.transform = `translate(${offsetX}px, ${offsetY}px)`
        particle.style.opacity = `${0.05 + (150 - distance) / 150 * 0.35}`
      } else {
        particle.style.transform = 'translate(0, 0)'
        particle.style.opacity = particle.dataset.originalOpacity
      }
    })
  })
}

// 清理粒子
function clearParticles() {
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
/* 全局样式重置和基础设置 - 电脑端专用 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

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
  animation: float linear infinite;
  transition: transform 0.1s ease-out, opacity 0.1s ease-out;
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

/* 页脚样式 */
.footer {
  margin-top: auto;
  padding: 20px;
  text-align: center;
  background-color: #ffffff;
  border-top: 1px solid var(--color-border);
}

/* 官网链接样式 */
.official-link {
  color: var(--color-primary);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  transition: all var(--transition-normal);
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background-color: var(--color-bg-tertiary);
  border: 1px solid transparent;
}

.official-link:hover {
  color: #ffffff;
  background-color: var(--color-primary);
  box-shadow: 0 0 15px var(--color-primary-glow);
  border-color: var(--color-primary);
  transform: translateY(-2px);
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
  animation: spin 1s linear infinite;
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
  animation: slideIn 0.3s ease-out;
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
  transition: background-color 0.2s;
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
  transition: all 0.4s ease-in-out;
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
.page-transition-enter-active .delta-force-horizontal,
.page-transition-enter-active .profile-container {
  animation: fadeInUp 0.6s ease-out;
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
