<template>
  <div class="ai-chat-dialog" :class="{ minimized: isMinimized }" ref="chatDialogContainer" @scroll="handleChatScroll">
    <div class="chat-header" @click="toggleMinimize">
      <div class="header-left">
        <span class="ai-icon"></span>
        <span class="ai-title">AI助手</span>
      </div>
      <div class="header-controls">
          <button class="control-btn minimize-btn" @click.stop="toggleMinimize">
            {{ isMinimized ? '●' : '▼' }}
          </button>
        </div>
    </div>

    <div class="chat-content" v-show="!isMinimized">
      <div class="messages-container" ref="messagesContainer">
        <div v-for="(message, index) in messages" :key="index" class="message" :class="message.role">
          <div class="message-avatar">
            <span v-if="message.role === 'user'">&#128100;</span>
            <span class="ai-message-icon" v-else></span>
          </div>
          <div class="message-content">
            <div 
              :ref="el => { if (el) messageTextRefs[index] = el }"
              class="message-text"
              :class="getMessageTextClasses(index, message.expanded)"
              @click="!message.expanded && toggleTextExpand(index)"
            >
              {{ message.content }}
            </div>
            <div 
              v-if="isTextOverflow(index)" 
              class="expand-button"
              @click.stop="toggleTextExpand(index)"
            >
              {{ message.expanded ? '收起' : '展开' }}
            </div>
            <div v-if="message.fileContent && message.fileType && message.fileType.startsWith('image/')" class="uploaded-image">
              <img :src="message.fileContent" :alt="message.fileName" class="message-image" />
            </div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
          </div>
        </div>
        <div v-if="isTyping" class="typing-indicator">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      </div>
      
      <!-- 滚动到底部按钮 -->
      <div 
        v-if="showScrollToBottom" 
        class="scroll-to-bottom-btn"
        @click="scrollToBottom"
        title="滚动到底部"
      >
        <span class="scroll-icon">&#8595;</span>
      </div>
      
      <div class="input-container">
        <div class="input-row">
          <textarea
            v-model="userInput"
            placeholder="请输入您的问题..."
            class="message-input"
            rows="2"
            @keydown.enter.prevent="sendMessage"
            :disabled="isTyping"
          ></textarea>
          <div class="button-group">
            <button 
              @click="$refs.fileInput.click()" 
              class="file-btn"
              :disabled="isTyping"
              title="上传文件"
            >
              &#128206;
            </button>
            <button 
              @click="sendMessage" 
              class="send-btn"
              :disabled="!userInput.trim() || isTyping"
            >
              发送
            </button>
          </div>
        </div>
        <div v-if="uploadedFileName" class="file-info">
          已上传: {{ uploadedFileName }}
        </div>
        <input 
          type="file" 
          ref="fileInput" 
          @change="handleFileUpload" 
          accept=".txt,.md,.pdf,.doc,.docx,.csv,.json,.xml,.jpg,.jpeg,.png,.gif,.bmp,.webp,.svg"
          style="display: none"
        >
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import aiService from '../services/aiService.js'

// 状态
const isMinimized = ref(false)
const isTyping = ref(false)
const userInput = ref('')
const uploadedFileName = ref('')
const showScrollToBottom = ref(false)  // 控制滚动到底部按钮的显示
const messages = ref([
  {
    role: 'assistant',
    content: '您好！我是AI助手，有什么可以帮助您的吗？',
    timestamp: new Date(),
    expanded: false
  }
])
const messagesContainer = ref(null)
const chatDialogContainer = ref(null)  // 对话框容器引用
const fileInput = ref(null)
const messageTextRefs = ref([])  // 用于存储消息文本元素的引用

// 检查文本是否需要展开功能
const isTextOverflow = (index) => {
  const element = messageTextRefs.value[index]
  if (!element) return false
  return element.scrollHeight > element.clientHeight
}

// 切换文本展开状态
const toggleTextExpand = (index) => {
  messages.value[index].expanded = !messages.value[index].expanded
  // 滚动到底部
  setTimeout(() => {
    scrollToBottom()
  }, 100)
}

// 清理并重置ref数组
const resetMessageRefs = () => {
  messageTextRefs.value = []
}

// 获取消息文本的CSS类名
const getMessageTextClasses = (index, expanded) => {
  const overflow = isTextOverflow(index)
  return {
    scrollable: overflow,
    'show-gradient': !expanded && overflow,
    expanded: expanded
  }
}

// 方法
const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value
}

const closeChat = () => {
  console.log('关闭AI聊天对话框')
  // 可以选择隐藏组件或移除组件
}

// 处理文件上传
const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  console.log('上传文件:', file.name)
  
  // 验证文件类型
  const allowedTypes = [
    'text/plain', 'text/markdown', 'application/pdf', 
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/csv', 'application/json', 'application/xml',
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp', 'image/svg+xml'
  ]
  
  if (!allowedTypes.includes(file.type) && !file.name.match(/\.(txt|md|pdf|doc|docx|csv|json|xml|jpg|jpeg|png|gif|bmp|webp|svg)$/i)) {
    alert('不支持的文件类型，请上传txt, md, pdf, doc, docx, csv, json, xml或图片文件(jpg, png, gif, bmp, webp, svg)')
    return
  }

  // 验证文件大小 (5MB限制)
  if (file.size > 5 * 1024 * 1024) {
    alert('文件大小不能超过5MB')
    return
  }

  try {
    // 读取文件内容
    let content = ''
    let isImage = false
    
    // 检查是否是图片文件
    if (file.type.startsWith('image/') || file.name.match(/\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i)) {
      content = await readImageFile(file)
      isImage = true
    } else if (file.type === 'application/json' || file.name.endsWith('.json')) {
      content = await readJSONFile(file)
    } else if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
      content = await readCSVFile(file)
    } else {
      content = await readTextFile(file)
    }

    // 显示上传成功信息
    uploadedFileName.value = file.name
    
    // 添加用户消息（包含文件内容）
    const userMessage = userInput.value.trim()
    const fullMessage = userMessage 
      ? `${userMessage}\n\n[文件内容: ${file.name}]`
      : `[文件内容: ${file.name}]`
    
    messages.value.push({
      role: 'user',
      content: fullMessage,
      timestamp: new Date(),
      fileContent: isImage ? content : null,  // 如果是图片，存储base64内容
      fileName: file.name,
      fileType: file.type,
      expanded: false
    })

    // 清空输入框
    userInput.value = ''
    
    // 滚动到底部
    scrollToBottom()
    
    // 显示输入指示器
    isTyping.value = true
    
    // 调用AI API获取回复
    const response = await callAIAPI(fullMessage)
    
    // 添加AI回复
    messages.value.push({
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      expanded: false
    })
  } catch (error) {
    console.error('文件读取失败:', error)
    messages.value.push({
      role: 'assistant',
      content: `抱歉，读取文件 "${file.name}" 时发生错误。请检查文件格式是否正确。`,
      timestamp: new Date(),
      expanded: false
    })
  } finally {
    isTyping.value = false
    scrollToBottom()
    
    // 清除文件输入框
    event.target.value = ''
  }
}

// 读取文本文件
const readTextFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsText(file, 'UTF-8')
  })
}

// 读取JSON文件
const readJSONFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result)
        resolve(JSON.stringify(json, null, 2))
      } catch (error) {
        reject(new Error('JSON格式错误'))
      }
    }
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsText(file, 'UTF-8')
  })
}

// 读取CSV文件
const readCSVFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target.result
      // 简单解析CSV文件
      const lines = content.split('\n').filter(line => line.trim())
      if (lines.length > 0) {
        resolve(`CSV文件内容 (共${lines.length}行):\n${content}`)
      } else {
        resolve('CSV文件为空')
      }
    }
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsText(file, 'UTF-8')
  })
}

// 读取图片文件
const readImageFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      // 返回base64编码的图片数据
      resolve(e.target.result)
    }
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.readAsDataURL(file)  // 以base64格式读取图片
  })
}

const sendMessage = async () => {
  if (!userInput.value.trim() || isTyping.value) return

  const userMessage = userInput.value.trim()
  console.log('发送消息:', userMessage)
  
  // 添加用户消息
  messages.value.push({
    role: 'user',
    content: userMessage,
    timestamp: new Date(),
    expanded: false
  })
  
  // 清空输入框
  userInput.value = ''
  
  // 滚动到底部
  scrollToBottom()
  
  // 显示输入指示器
  isTyping.value = true
  
  try {
    // 调用AI API获取回复
    const response = await callAIAPI(userMessage)
    
    // 添加AI回复
    messages.value.push({
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      expanded: false
    })
  } catch (error) {
    console.error('AI API调用失败:', error)
    messages.value.push({
      role: 'assistant',
      content: '抱歉，我暂时无法回答您的问题。请稍后再试。',
      timestamp: new Date(),
      expanded: false
    })
  } finally {
    isTyping.value = false
    scrollToBottom()
  }
}

// 调用AI API
const callAIAPI = async (message) => {
  try {
    const response = await aiService.chat(message)
    return response
  } catch (error) {
    console.error('API调用失败:', error)
    // 如果是API错误，显示用户友好的错误信息
    if (error.message.includes('API密钥')) {
      throw new Error('AI服务配置错误，请检查API密钥设置')
    } else if (error.message.includes('请求过于频繁')) {
      throw new Error('请求过于频繁，请稍后再试')
    } else if (error.message.includes('暂时不可用')) {
      throw new Error('AI服务暂时不可用，请稍后再试')
    } else {
      throw new Error('网络错误，请检查网络连接')
    }
  }
}

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  // 优先使用整个对话框容器，备选使用消息容器
  const container = chatDialogContainer.value || messagesContainer.value
  if (container) {
    try {
      // 使用 smooth 滚动以提供更好的用户体验
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      })
      // 隐藏滚动到底部按钮
      showScrollToBottom.value = false
    } catch (error) {
      // 如果 smooth 滚动不支持，使用传统滚动
      container.scrollTop = container.scrollHeight
      showScrollToBottom.value = false
    }
  }
}

// 滚动整个对话框到底部
const scrollChatToBottom = async () => {
  await nextTick()
  if (chatDialogContainer.value) {
    try {
      chatDialogContainer.value.scrollTo({
        top: chatDialogContainer.value.scrollHeight,
        behavior: 'smooth'
      })
      showScrollToBottom.value = false
    } catch (error) {
      chatDialogContainer.value.scrollTop = chatDialogContainer.value.scrollHeight
      showScrollToBottom.value = false
    }
  }
}

// 处理消息区域滚动事件
const handleScroll = () => {
  const container = messagesContainer.value || chatDialogContainer.value
  if (!container) return
  
  const { scrollTop, scrollHeight, clientHeight } = container
  // 检查是否滚动到底部（容差为50px）
  const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50
  
  // 如果不在底部，显示滚动到底部按钮
  showScrollToBottom.value = !isAtBottom
}

// 处理整个对话框滚动事件
const handleChatScroll = () => {
  if (!chatDialogContainer.value) return
  
  const { scrollTop, scrollHeight, clientHeight } = chatDialogContainer.value
  // 检查是否滚动到底部（容差为50px）
  const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50
  
  // 如果不在底部，显示滚动到底部按钮
  showScrollToBottom.value = !isAtBottom
}

const formatTime = (timestamp) => {
  return timestamp.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

onMounted(() => {
  scrollToBottom()
})
</script>

<style scoped>
.ai-chat-dialog {
  position: fixed;
  bottom: 20px;
  left: 20px;
  width: 380px;
  height: 500px;
  background: rgba(30, 30, 30, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
  color: white;
  display: flex;
  flex-direction: column;
  z-index: 1000;
}

.chat-content {
  flex: 1;
  overflow-y: auto;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: rgba(102, 126, 234, 0.3) transparent;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px 12px 0 0;
  cursor: pointer;
  user-select: none;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ai-icon {
  animation: pulse 2s infinite;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: rgba(255,255,255,0.2);
  border-radius: 50%;
  position: relative;
}

.ai-icon::before {
  content: 'AI';
  position: absolute;
  font-size: 14px;
  font-weight: bold;
  color: white;
  text-shadow: 0 0 2px rgba(0,0,0,0.3);
}

.ai-title {
  color: white;
  font-weight: 600;
  font-size: 16px;
}

.header-controls {
  display: flex;
  gap: 8px;
}

.control-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: all 0.2s ease;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.chat-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  transition: opacity 0.3s ease, transform 0.3s ease;
  transform-origin: top;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: rgba(102, 126, 234, 0.3) transparent;
  position: relative;
  /* 添加滚动条显示/隐藏动画 */
  transition: scrollbar-color 0.3s ease;
}

.message {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  animation: slideIn 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transition: all 0.3s ease;
}

.message.assistant {
  flex-direction: row;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
  font-family: 'Segoe UI Emoji', 'Segoe UI Symbol', 'Apple Color Emoji', Arial, sans-serif;
  line-height: 1;
}

.message.assistant .message-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.ai-message-icon {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-message-icon::before {
  content: 'AI';
  font-size: 10px;
  font-weight: bold;
  color: white;
  text-shadow: 0 0 2px rgba(0,0,0,0.3);
}

.message-content {
  max-width: 70%;
}

.message-text {
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.4;
  color: #333;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  max-height: 120px;
  overflow-y: auto;
  position: relative;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.message-text.scrollable {
  cursor: pointer;
  position: relative;
}

.message-text.scrollable::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 20px;
  background: linear-gradient(transparent, rgba(248, 249, 250, 0.9));
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.message-text.scrollable.show-gradient::after {
  opacity: 1;
}

.message-text.expanded {
  max-height: none;
  overflow-y: visible;
}

.message-text.expanded::after {
  display: none;
}

.expand-button {
  color: #667eea;
  font-size: 12px;
  cursor: pointer;
  margin-top: 4px;
  text-align: center;
  user-select: none;
}

.expand-button:hover {
  text-decoration: underline;
}

.message.user .message-text {
  background: #f0f0f0;
  color: #333;
}

.message.assistant .message-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.uploaded-image {
  margin-top: 8px;
}

.message-image {
  max-width: 200px;
  max-height: 150px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s ease;
}

.message-image:hover {
  transform: scale(1.02);
}

/* 输入容器样式 */
.message-time {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  text-align: left;
}

.input-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  background: white;
  border-top: 1px solid #eee;
  border-radius: 0 0 12px 12px;
}

.input-row {
  display: flex;
  gap: 8px;
  align-items: flex-end;
}

.button-group {
  display: flex;
  gap: 6px;
  flex-direction: column;
  align-items: center;
}

.file-btn {
  background: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-btn:hover:not(:disabled) {
  background: #e9ecef;
  border-color: #667eea;
  transform: scale(1.05);
}

.file-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.file-info {
  font-size: 12px;
  color: #666;
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 12px;
  text-align: center;
  margin-top: 4px;
}

.message-input {
  flex: 1;
  background: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 20px;
  padding: 12px 16px;
  font-size: 14px;
  color: #000000;
  outline: none;
  transition: all 0.2s ease;
  resize: none;
  min-height: 40px;
  max-height: 120px;
  font-family: inherit;
}

.message-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
  caret-color: #667eea;
}

.message-input::placeholder {
  color: #999999;
}

.send-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 20px;
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.send-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes expandHeight {
  from {
    max-height: 120px;
    opacity: 0.8;
  }
  to {
    max-height: 500px;
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* 自定义滚动条样式 - 整个对话框 */
.ai-chat-dialog::-webkit-scrollbar {
  width: 8px;
}

.ai-chat-dialog::-webkit-scrollbar-track {
  background: linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 4px;
  margin: 8px 0;
}

.ai-chat-dialog::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, rgba(102, 126, 234, 0.6) 0%, rgba(118, 75, 162, 0.6) 100%);
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.ai-chat-dialog::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(to bottom, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.ai-chat-dialog::-webkit-scrollbar-thumb:active {
  background: linear-gradient(to bottom, rgba(102, 126, 234, 1) 0%, rgba(118, 75, 162, 1) 100%);
  transform: scale(0.95);
}

/* Firefox浏览器滚动条样式 */
.ai-chat-dialog {
  scrollbar-width: thin;
  scrollbar-color: rgba(102, 126, 234, 0.6) transparent;
}

/* 自定义滚动条样式 - 消息区域 */
.messages-container::-webkit-scrollbar {
  width: 8px;
}

.messages-container::-webkit-scrollbar-track {
  background: linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 4px;
  margin: 8px 0;
}

.messages-container::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, rgba(102, 126, 234, 0.6) 0%, rgba(118, 75, 162, 0.6) 100%);
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(to bottom, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%);
  transform: scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.messages-container::-webkit-scrollbar-thumb:active {
  background: linear-gradient(to bottom, rgba(102, 126, 234, 1) 0%, rgba(118, 75, 162, 1) 100%);
  transform: scale(1.1);
}

/* 滚动条在滚动时的样式 */
.messages-container::-webkit-scrollbar-thumb:focus {
  background: linear-gradient(to bottom, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%);
  outline: none;
}

/* Firefox 滚动条样式 */
.messages-container {
  scrollbar-width: thin;
  scrollbar-color: rgba(102, 126, 234, 0.6) #f8f9fa;
}

/* 滚动到底部按钮样式 */
.scroll-to-bottom-btn {
  position: absolute;
  bottom: 80px;
  right: 20px;
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  z-index: 10;
  border: 2px solid rgba(255, 255, 255, 0.2);
  animation: fadeInScale 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.scroll-to-bottom-btn:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  background: linear-gradient(135deg, #7c8df5 0%, #8a5cb8 100%);
}

.scroll-to-bottom-btn:active {
  transform: translateY(0) scale(0.95);
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.scroll-icon {
  color: white;
  font-size: 18px;
  font-weight: bold;
  transition: transform 0.3s ease;
}

.scroll-to-bottom-btn:hover .scroll-icon {
  transform: translateY(1px);
}

/* 最小化样式 */
.ai-chat-dialog.minimized {
  height: 60px;
  width: 60px;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.ai-chat-dialog.minimized .chat-content {
  display: none;
}

.ai-chat-dialog.minimized .chat-header {
  background: transparent;
  padding: 0;
  border-radius: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-chat-dialog.minimized .header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
}

.ai-chat-dialog.minimized .ai-icon {
  width: 28px;
  height: 28px;
  animation: pulse 1.5s infinite;
}

.ai-chat-dialog.minimized .ai-icon::before {
  font-size: 12px;
  font-weight: bold;
}

.ai-chat-dialog.minimized .ai-title {
  font-size: 12px;
  white-space: nowrap;
}

.ai-chat-dialog.minimized .header-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
}

.ai-chat-dialog.minimized .control-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #667eea;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ai-chat-dialog.minimized .control-btn:hover {
  background: white;
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 输入指示器 */
.typing-indicator {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 15px 20px;
  animation: fadeIn 0.3s ease;
}

.typing-dot {
  width: 8px;
  height: 8px;
  background: #667eea;
  border-radius: 50%;
  animation: typingPulse 1.4s infinite ease-in-out;
}

.typing-dot:nth-child(1) {
  animation-delay: -0.32s;
}

.typing-dot:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes typingPulse {
  0%, 80%, 100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 用户消息样式 */
.message.user {
  flex-direction: row-reverse;
  animation: slideInRight 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.message.user .message-content {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.message.user .message-text {
  background: #e3f2fd;
  color: #1976d2;
}

/* 文本展开动画 */
.message-text.expanded {
  animation: expandHeight 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* 输入容器滑动动画 */
.input-container {
  animation: slideUp 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transition: all 0.3s ease;
}

/* 最小化状态平滑过渡 */
.ai-chat-dialog.minimized {
  height: 60px;
  width: 60px;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transform: scale(0.8);
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.ai-chat-dialog:not(.minimized) {
  transform: scale(1);
}

.message.user .message-time {
  text-align: right;
}

/* 发送按钮禁用状态 */
.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.message-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .ai-chat-dialog {
    width: calc(100vw - 40px);
    height: calc(100vh - 140px);
    bottom: 20px;
    left: 20px;
    right: 20px;
  }
}
</style>