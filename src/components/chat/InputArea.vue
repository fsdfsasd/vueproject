<template>
  <div class="input-area">
    <div class="toolbar">
      <button 
        class="tool-btn" 
        @click="triggerFileUpload" 
        title="上传文件 (TXT/PDF, Max 10MB)"
        :disabled="isProcessingFile"
      >
        📄
      </button>
      <button class="tool-btn" @click="emit('clear')" title="清空对话">🗑️</button>
      <div v-if="pendingFile" class="file-preview">
        <div v-if="isImageFile" class="image-thumbnail">
          <img :src="pendingFileContent || '#'" alt="preview" />
        </div>
        <span class="file-name">{{ pendingFile.name }}</span>
        <span v-if="isProcessingFile" class="processing-indicator">解析中...</span>
        <button class="remove-file" @click="clearFile">×</button>
      </div>
    </div>
    
    <div class="input-wrapper">
      <textarea
        v-model="userInput"
        class="chat-input"
        placeholder="输入消息... (Shift+Enter 换行, Enter 发送)"
        @keydown.enter.exact.prevent="handleEnter"
        :disabled="isSending || isProcessingFile"
        rows="3"
      ></textarea>
      
      <div class="action-buttons">
        <button 
          v-if="isSending" 
          class="cancel-btn" 
          @click="emit('cancel')"
        >
          停止
        </button>
        <button 
          v-else 
          class="send-btn" 
          @click="handleSend"
          :disabled="(!userInput.trim() && !pendingFile) || isProcessingFile"
        >
          发送
        </button>
      </div>
    </div>
    
    <input 
      type="file" 
      ref="fileInput" 
      class="hidden-file-input" 
      accept=".txt,.pdf,.md,.json,.csv,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg"
      @change="handleFileChange"
    >
  </div>
</template>

<script setup>
import { ref, onUnmounted, computed } from 'vue'
import FileWorker from '../../workers/fileParser.worker.js?worker'

const props = defineProps({
  isSending: Boolean
})

const emit = defineEmits(['send', 'cancel', 'clear'])

const userInput = ref('')
const fileInput = ref(null)
const pendingFile = ref(null)
const pendingFileContent = ref(null)
const isProcessingFile = ref(false)

const isImageFile = computed(() => {
  return pendingFile.value && (
    pendingFile.value.type.startsWith('image/') || 
    /\.(jpg|jpeg|png|webp|gif|bmp|svg)$/i.test(pendingFile.value.name)
  )
})

// Worker instance
const worker = new FileWorker()

worker.onmessage = (e) => {
  isProcessingFile.value = false
  if (e.data.type === 'success') {
    pendingFileContent.value = e.data.content
  } else {
    alert('文件解析失败: ' + e.data.error)
    clearFile()
  }
}

worker.onerror = (e) => {
  isProcessingFile.value = false
  console.error('Worker error:', e)
  alert('文件解析发生错误')
  clearFile()
}

const triggerFileUpload = () => {
  fileInput.value.click()
}

const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return

  // Validation
  const allowedTypes = ['text/plain', 'application/pdf', 'text/markdown', 'application/json', 'text/csv', 'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/svg+xml']
  // Check extension as fallback
  const ext = file.name.split('.').pop().toLowerCase()
  const allowedExts = ['txt', 'pdf', 'md', 'json', 'csv', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg']
  
  if (!allowedTypes.includes(file.type) && !allowedExts.includes(ext)) {
    alert('仅支持 TXT, PDF, MD, JSON, CSV 或 图片文件')
    return
  }

  if (file.size > 10 * 1024 * 1024) {
    alert('文件大小不能超过 10MB')
    return
  }

  pendingFile.value = file
  isProcessingFile.value = true
  
  // Send to worker
  worker.postMessage({
    file: file,
    fileType: file.type
  })
  
  // Reset input
  e.target.value = ''
}

const clearFile = () => {
  pendingFile.value = null
  pendingFileContent.value = null
  isProcessingFile.value = false
}

const handleEnter = () => {
  if (!props.isSending && !isProcessingFile.value && (userInput.value.trim() || pendingFile.value)) {
    handleSend()
  }
}

const handleSend = () => {
  const text = userInput.value.trim()
  if (!text && !pendingFile.value) return

  emit('send', {
    text,
    file: pendingFile.value ? {
      name: pendingFile.value.name,
      content: pendingFileContent.value,
      type: pendingFile.value.type,
      isImage: isImageFile.value
    } : null
  })

  userInput.value = ''
  clearFile()
}

onUnmounted(() => {
  worker.terminate()
})
</script>

<style scoped>
.input-area {
  padding: 15px;
  background: rgba(30, 30, 35, 0.95);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.tool-btn {
  background: transparent;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  color: #a0aec0;
  transition: color 0.2s;
}

.tool-btn:hover:not(:disabled) {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.file-preview {
  display: flex;
  align-items: center;
  background: rgba(66, 153, 225, 0.15);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #90cdf4;
}

.image-thumbnail {
  width: 20px;
  height: 20px;
  margin-right: 5px;
  border-radius: 2px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.processing-indicator {
  margin-left: 5px;
  font-style: italic;
  opacity: 0.7;
}

.remove-file {
  background: transparent;
  border: none;
  color: #90cdf4;
  margin-left: 5px;
  cursor: pointer;
  font-weight: bold;
}

.input-wrapper {
  position: relative;
  display: flex;
  gap: 10px;
}

.chat-input {
  flex: 1;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 10px;
  color: #e2e8f0;
  font-family: inherit;
  resize: none;
  outline: none;
  transition: border-color 0.2s;
}

.chat-input:focus {
  border-color: #4299e1;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.send-btn, .cancel-btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.send-btn {
  background: #4299e1;
  color: white;
}

.send-btn:hover:not(:disabled) {
  background: #3182ce;
}

.send-btn:disabled {
  background: #4a5568;
  cursor: not-allowed;
}

.cancel-btn {
  background: #e53e3e;
  color: white;
}

.cancel-btn:hover {
  background: #c53030;
}

.hidden-file-input {
  display: none;
}
</style>
