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
        <div v-for="(message, index) in messages" :key="message.id || index" class="message" :class="message.role">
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
import { ref, nextTick, onMounted, onUnmounted, computed } from 'vue'
import aiService from '../services/aiService.js'

// 性能优化：使用requestAnimationFrame进行动画调度
const raf = window.requestAnimationFrame || window.mozRequestAnimationFrame ||
            window.webkitRequestAnimationFrame || window.msRequestAnimationFrame ||
            function(callback) { return setTimeout(callback, 16); } // 约60fps的回退方案

const cancelRaf = window.cancelAnimationFrame || window.mozCancelAnimationFrame ||
                 window.webkitCancelAnimationFrame || window.msCancelAnimationFrame ||
                 function(id) { clearTimeout(id); }

// 性能监控：帧率控制器
class FrameRateController {
  constructor(targetFPS = 60) {
    this.targetFPS = targetFPS;
    this.frameInterval = 1000 / targetFPS;
    this.lastTime = performance.now();
    this.animationId = null;
    this.isRunning = false;
  }
  
  // 优化的动画循环
  animate(callback) {
    if (!this.isRunning) return;
    
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    
    // 控制帧率稳定在目标值
    if (deltaTime >= this.frameInterval) {
      this.lastTime = currentTime - (deltaTime % this.frameInterval);
      callback(deltaTime);
    }
    
    this.animationId = raf(() => this.animate(callback));
  }
  
  start(callback) {
    if (this.isRunning) return;
    this.isRunning = true;
    this.animate(callback);
  }
  
  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelRaf(this.animationId);
      this.animationId = null;
    }
  }
}

// 创建帧率控制器实例，设置为60fps
const frameRateController = new FrameRateController(60);

// 跟踪活跃动画的ID集合，避免重复执行
const activeAnimations = new Set();

// 防抖函数 - 减少高频事件触发，添加默认延迟时间
const debounce = (func, delay = 100) => {
  let timeoutId
  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func.apply(null, args), delay)
  }
}

// 生成唯一ID的工具函数
const generateId = () => {
  return Date.now() + Math.random().toString(36).substring(2, 9)
}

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

// 溢出状态缓存
const overflowCache = ref({})

// 优化的消息列表计算属性 - 避免在模板中重复计算
const processedMessages = computed(() => {
  return messages.value.map((message, index) => ({
    ...message,
    isOverflowed: !message.expanded && overflowCache.value[index]
  }))
})

// 检查文本是否需要展开功能 - 使用缓存优化
const isTextOverflow = (index) => {
  // 如果已经展开，不需要检查溢出
  if (messages.value[index]?.expanded) return false
  
  // 使用缓存结果
  if (overflowCache.value[index] !== undefined) return overflowCache.value[index]
  
  const element = messageTextRefs.value[index]
  if (!element) return false
  
  const result = element.scrollHeight > element.clientHeight + 2 // 添加小容差避免闪烁
  overflowCache.value[index] = result
  return result
}

// 切换文本展开状态 - 优化即时响应
  const toggleTextExpand = (index) => {
    // 立即更新状态，提供即时视觉反馈
    const message = messages.value[index];
    if (message) {
      message.expanded = !message.expanded;
      
      // 清除该消息的溢出缓存，以便下次需要时重新计算
      delete overflowCache.value[index];
      
      // 使用requestAnimationFrame确保在下一渲染帧执行滚动操作
      raf(() => {
        scrollToBottom();
      });
    }
  }

// 清理并重置ref数组
const resetMessageRefs = () => {
  messageTextRefs.value = []
  // 重置溢出缓存
  overflowCache.value = {}
}

// 优化的CSS类名计算函数 - 利用缓存避免重复计算
const getMessageTextClasses = (index, expanded) => {
  // 从缓存获取溢出状态，避免重复计算DOM属性
  const overflow = overflowCache.value[index]
  
  // 优化：只返回需要的类名，减少对象创建开销
  if (expanded) {
    return { expanded: true }
  } else if (overflow) {
    return { 
      expanded: false,
      scrollable: true, 
      'show-gradient': true 
    }
  }
  
  return { expanded: false }
}

// 方法
const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value
}

const closeChat = () => {
  console.log('关闭AI聊天对话框')
  // 可以选择隐藏组件或移除组件
}

// 优化的文件上传处理函数
const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  console.log('上传文件:', file.name)
  
  // 使用更高效的文件类型检查方法
  const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i.test(file.name)
  const fileExt = file.name.split('.').pop().toLowerCase()
  
  // 验证文件类型 - 使用更简洁的检查方式
  const allowedExts = ['txt', 'md', 'pdf', 'doc', 'docx', 'csv', 'json', 'xml', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg']
  if (!allowedExts.includes(fileExt)) {
    alert('不支持的文件类型，请上传txt, md, pdf, doc, docx, csv, json, xml或图片文件(jpg, png, gif, bmp, webp, svg)')
    return
  }

  // 验证文件大小 (5MB限制)
  if (file.size > 5 * 1024 * 1024) {
    alert('文件大小不能超过5MB')
    return
  }

  try {
    // 延迟设置isTyping状态，避免阻塞UI
    setTimeout(() => {
      isTyping.value = true
    }, 0)
    
    // 读取文件内容 - 使用更高效的分支判断
    let content = ''
    if (isImage) {
      content = await readImageFile(file)
    } else if (fileExt === 'json') {
      content = await readJSONFile(file)
    } else if (fileExt === 'csv') {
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
      id: generateId(),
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
    
    // 创建AI回复消息，使用打字动画
    const messageId = generateId()
    messages.value.push({
      id: messageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      expanded: false,
      isTyping: true
    })
    
    // 开始打字动画
    raf(() => typeMessage(messageId, response))
  } catch (error) {
    console.error('文件读取失败:', error)
    const errorMessage = `抱歉，读取文件 "${file.name}" 时发生错误。请检查文件格式是否正确。`
    const messageId = generateId()
    messages.value.push({
      id: messageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      expanded: false,
      isTyping: true
    })
    
    // 开始打字动画
    raf(() => typeMessage(messageId, errorMessage))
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

// 优化的AI打字效果 - 迭代实现，避免递归调用栈过深
const typeMessage = (messageId, content) => {
  let index = 0
  const charsPerFrame = 3 // 增加每帧处理的字符数，提升打字速度
  const animationKey = `type-${messageId}`
  
  // 记录活跃动画
  activeAnimations.add(animationKey)
  
  // 迭代实现的动画函数
  const animate = () => {
    // 检查组件是否仍然需要动画（避免组件卸载后继续执行）
    if (!activeAnimations.has(animationKey)) {
      return
    }
    
    const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
    if (messageIndex === -1 || index >= content.length) {
      // 完成打字
      const message = messages.value[messageIndex]
      if (message) {
        message.content = content
        message.isTyping = false
      }
      
      // 移除动画ID
      activeAnimations.delete(animationKey)
      scrollToBottom()
      return
    }
    
    // 每帧处理多个字符以保证流畅度
    const nextIndex = Math.min(index + charsPerFrame, content.length)
    const message = messages.value[messageIndex]
    if (message) {
      message.content = content.slice(0, nextIndex)
      index = nextIndex
    }
    
    // 继续动画
    raf(animate)
  }
  
  // 开始动画
  raf(animate)
}

const sendMessage = async () => {
    if (!userInput.value.trim() || isTyping.value) return
    
    // 立即设置状态，提供即时反馈
    isTyping.value = true
    const userMessage = userInput.value.trim()
    console.log('发送消息:', userMessage)
    
    // 添加用户消息 - 立即显示
    const messageId = generateId()
    messages.value.push({
      id: messageId,
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
      expanded: false
    })
    
    // 立即清空输入框，给用户即时反馈
    userInput.value = ''
    
    // 使用requestAnimationFrame确保UI更新在下一帧立即执行并滚动到底部
    raf(() => {
      scrollToBottom()
    })
  
  try {
    // 调用AI API获取回复
    const response = await callAIAPI(userMessage)
    
    // 创建AI回复消息，但先设为空内容并标记为正在输入
    const messageId = generateId()
    messages.value.push({
      id: messageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      expanded: false,
      isTyping: true
    })
    
    // 开始打字动画
    raf(() => typeMessage(messageId, response))
  } catch (error) {
    console.error('AI API调用失败:', error)
    const errorMessage = '抱歉，我暂时无法回答您的问题。请稍后再试。'
    const messageId = generateId()
    messages.value.push({
      id: messageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      expanded: false,
      isTyping: true
    })
    
    // 开始打字动画
    raf(() => typeMessage(messageId, errorMessage))
  } finally {
    isTyping.value = false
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

// 高效的滚动到底部函数 - 优化性能，避免不必要的异步等待
const scrollToBottom = () => {
  // 优先使用整个对话框容器，备选使用消息容器
  const container = chatDialogContainer.value || messagesContainer.value
  if (container) {
    // 检查是否已经在底部，避免不必要的滚动操作
    const isAtBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 5
    if (!isAtBottom) {
      // 使用requestAnimationFrame确保在渲染帧中执行滚动，避免布局抖动
      raf(() => {
        try {
          // 对于大量内容，使用即时滚动而非平滑滚动以提高性能
          container.scrollTop = container.scrollHeight
          
          // 延迟更新状态，避免在滚动过程中触发重绘
          setTimeout(() => {
            showScrollToBottom.value = false
          }, 100)
        } catch (error) {
          console.warn('滚动操作失败:', error)
        }
      })
    }
  }
}

// 滚动整个对话框到底部 - 复用scrollToBottom函数
const scrollChatToBottom = scrollToBottom

// 处理消息区域滚动事件 - 使用防抖优化性能
const handleScroll = debounce(() => {
  const container = messagesContainer.value || chatDialogContainer.value
  if (!container) return
  
  const { scrollTop, scrollHeight, clientHeight } = container
  // 检查是否滚动到底部（容差为50px）
  const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50
  
  // 只有当状态变化时才更新，减少不必要的重渲染
  if (showScrollToBottom.value !== !isAtBottom) {
    showScrollToBottom.value = !isAtBottom
  }
}, 100)

// 处理整个对话框滚动事件 - 使用防抖优化性能
const handleChatScroll = debounce(() => {
  if (!chatDialogContainer.value) return
  
  const { scrollTop, scrollHeight, clientHeight } = chatDialogContainer.value
  // 检查是否滚动到底部（容差为50px）
  const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50
  
  // 只有当状态变化时才更新，减少不必要的重渲染
  if (showScrollToBottom.value !== !isAtBottom) {
    showScrollToBottom.value = !isAtBottom
  }
}, 100)

const formatTime = (timestamp) => {
  return timestamp.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

onMounted(() => {
  scrollToBottom()
  
  // 启动帧率控制器，维持60fps性能
  frameRateController.start((deltaTime) => {
    // 这里可以添加性能监控逻辑
    // 例如：监控渲染时间、帧率等
    // 但为了性能，我们保持最小化的处理
  })
})

// 组件卸载时清理资源，避免内存泄漏
onUnmounted(() => {
  // 清理事件监听器和引用
  overflowCache.value = {}
  messageTextRefs.value = []
  
  // 停止帧率控制器，释放资源
  frameRateController.stop()
  
  // 清理所有活跃动画
  activeAnimations.clear()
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
    transition: transform 0.05s ease;
    color: white;
    display: flex;
    flex-direction: column;
    z-index: 1000;
    will-change: transform;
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
  transition: all 0.05s ease;
  transform: translateZ(0);
}

.minimize-btn {
  background: none;
  border: none;
  color: #495057;
  font-size: 16px;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.05s ease;
  transform: translateZ(0);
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
}

.message {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    animation: slideIn 0.2s ease;
    transition: opacity 0.05s ease;
    contain: layout style;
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
  transition: max-height 0.05s ease;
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
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  margin-top: 4px;
  text-align: center;
  user-select: none;
  transition: all 0.05s ease; /* 减少过渡时间到0.05s */
  transform: translateZ(0); /* GPU加速 */
  will-change: transform; /* 提前通知浏览器需要动画 */
}

.expand-button:hover {
  background-color: rgba(102, 126, 234, 0.1);
  text-decoration: underline;
}

.expand-button:active {
  transform: scale(0.95) translateZ(0); /* 点击时轻微缩小 */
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
  transition: all 0.05s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateZ(0); /* GPU加速 */
}

.file-btn:hover:not(:disabled) {
  background: #e9ecef;
  border-color: #667eea;
  transform: scale(1.05) translateY(-1px); /* 轻微上移和放大 */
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
  transition: all 0.05s ease; /* 减少过渡时间到0.05s，实现即时响应 */
  white-space: nowrap;
  transform: translateZ(0); /* GPU加速 */
}

.send-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* 优化的60FPS动画 - 使用transform和opacity进行GPU加速 */

/* 淡入动画 - 使用transform和opacity */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

/* 滑入动画 - 使用transform和opacity */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px) scale(0.95) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1) translateZ(0);
  }
}

/* 从右侧滑入动画 */
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px) scale(0.95) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1) translateZ(0);
  }
}

/* 高度展开动画 - 使用transform替代height/max-height */
@keyframes expandHeight {
  from {
    transform: scaleY(0.3) translateZ(0);
    transform-origin: top;
    opacity: 0.8;
  }
  to {
    transform: scaleY(1) translateZ(0);
    opacity: 1;
  }
}

/* 向上滑动动画 */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) translateZ(0);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateZ(0);
  }
}

/* 淡入缩放动画 */
@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.8) translateZ(0);
  }
  to {
    opacity: 1;
    transform: scale(1) translateZ(0);
  }
}

/* 脉冲动画 - 优化的60fps版本 */
@keyframes pulse {
  0%, 100% {
    transform: scale(1) translateZ(0);
  }
  50% {
    transform: scale(1.1) translateZ(0);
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
  transition: all 0.05s ease; /* 减少过渡时间到0.05s */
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
  transition: all 0.05s ease; /* 减少过渡时间到0.05s */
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
  transition: all 0.05s cubic-bezier(0.25, 0.46, 0.45, 0.94); /* 减少过渡时间到0.05s */
  z-index: 10;
  border: 2px solid rgba(255, 255, 255, 0.2);
  transform: translateZ(0); /* GPU加速 */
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
    /* GPU加速 */
    transform: translateZ(0);
    backface-visibility: hidden;
  }

.typing-dot {
    width: 8px;
    height: 8px;
    background: #667eea;
    border-radius: 50%;
    animation: typingPulse 1.4s infinite ease-in-out;
    /* GPU加速关键动画元素 */
    transform: translateZ(0);
    will-change: transform, opacity;
    backface-visibility: hidden;
  }

.typing-dot:nth-child(1) {
  animation-delay: -0.32s;
}

.typing-dot:nth-child(2) {
  animation-delay: -0.16s;
}

/* 打字指示器动画 - 优化的60fps版本 */
@keyframes typingPulse {
  0%, 80%, 100% {
    transform: scale(0.8) translateZ(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1) translateZ(0);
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
    /* 确保文本完全展开显示 */
    max-height: 2000px; /* 设置一个足够大的值 */
    overflow: visible;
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