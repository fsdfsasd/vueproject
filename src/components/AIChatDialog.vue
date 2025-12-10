<template>
  <div class="ai-chat-dialog-wrapper">
    <!-- Minimized Ball -->
    <div v-if="isMinimized" class="minimized-ball" @click="toggleMinimize">
      <span class="ball-icon">🎮</span>
      <span class="ball-text">AI助手</span>
    </div>

    <!-- Main Dialog -->
    <div v-else class="chat-dialog-container">
      <ChatInterface @close="toggleMinimize" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ChatInterface from './chat/ChatInterface.vue'

const isMinimized = ref(true)

const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value
}
</script>

<style scoped>
.ai-chat-dialog-wrapper {
  position: fixed;
  bottom: 20px;
  right: 20px; /* Changed to right for better game UI standard */
  z-index: 9999;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.minimized-ball {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #2b6cb0, #4299e1);
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.minimized-ball:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(66, 153, 225, 0.5);
}

.ball-icon {
  font-size: 24px;
  line-height: 1;
}

.ball-text {
  font-size: 10px;
  margin-top: 2px;
}

.chat-dialog-container {
  width: 900px; /* Wider for better sidebar experience */
  height: 600px;
  max-width: 95vw;
  max-height: 90vh;
  background: #1a1a20;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (max-width: 768px) {
  .chat-dialog-container {
    width: 100vw;
    height: 100vh;
    bottom: 0;
    right: 0;
    border-radius: 0;
  }
  
  .ai-chat-dialog-wrapper {
    bottom: 0;
    right: 0;
  }
  
  .minimized-ball {
    bottom: 20px;
    right: 20px;
    position: fixed;
  }
}
</style>
