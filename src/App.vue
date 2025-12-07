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
    
    <!-- 底部 (懒加载) -->
    <AppFooter />

    <!-- 全局通知提示 -->
    <div v-if="notification.show" class="global-notification" :class="notification.type">
      <div class="notification-content">
        <span class="notification-icon">{{ notification.icon }}</span>
        <span class="notification-message">{{ notification.message }}</span>
        <button class="notification-close" @click="closeNotification">&times;</button>
      </div>
    </div>
    
    <!-- 简化的浮动装饰 -->
    <div class="floating-decoration"></div>
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import { ref, provide, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import AppNavbar from '@/components/AppNavbar.vue'

// 懒加载 Footer
const AppFooter = defineAsyncComponent(() =>
  import('@/components/AppFooter.vue')
)

// 全局状态管理
const isLoading = ref(false)
const notification = ref({  
  show: false,
  message: '',
  type: 'info',
  icon: 'ℹ️'
})

// 鼠标跟踪效果 - 简化版本
let mouseX = 50
let mouseY = 50

onMounted(() => {
  // 使用简单的节流机制
  let lastMoveTime = 0
  const moveThrottle = 16 // 60fps
  
  const handleMouseMove = (event) => {
    const now = Date.now()
    if (now - lastMoveTime < moveThrottle) return
    lastMoveTime = now
    
    mouseX = (event.clientX / window.innerWidth) * 100
    mouseY = (event.clientY / window.innerHeight) * 100
    
    // 设置CSS变量
    document.documentElement.style.setProperty('--mouse-x', `${mouseX}%`)
    document.documentElement.style.setProperty('--mouse-y', `${mouseY}%`)
  }
  
  document.addEventListener('mousemove', handleMouseMove, { passive: true })
  
  // 清理函数
  onUnmounted(() => {
    document.removeEventListener('mousemove', handleMouseMove)
  })
})

// 通知方法
function showNotification(message, type = 'info', duration = 3000) {
  notification.value = {
    show: true,
    message,
    type,
    icon: type === 'success' ? '✅' : type === 'warning' ? '⚠️' : type === 'error' ? '❌' : 'ℹ️'
  }
  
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
/* 简化的浮动装饰 */
.floating-decoration {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  background: radial-gradient(
    circle at var(--mouse-x, 50%) var(--mouse-y, 50%), 
    rgba(74, 158, 255, 0.03) 0%, 
    transparent 60%
  );
  transition: background-position 0.1s ease-out;
  will-change: background-position;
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
  border: 3px solid #4a9eff;
  border-top: 3px solid transparent;
  border-radius: 50%;
  margin-bottom: 15px;
  animation: spin 1s linear infinite;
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
  background-color: #4a9eff;
}

.global-notification.success {
  background-color: #36d399;
}

.global-notification.warning {
  background-color: #fbbd23;
}

.global-notification.error {
  background-color: #f87272;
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
  transition: all 0.3s ease-in-out;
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

.page-transition-enter-active {
  z-index: 10;
}

.page-transition-leave-active {
  z-index: 1;
}

.page-transition-enter-active .profile-container {
  animation: fadeInUp 0.3s ease-out;
}

/* 大屏优化 */
@media (min-width: 1024px) {
  .global-notification {
    right: 40px;
  }
}
</style>
