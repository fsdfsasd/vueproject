<template>
  <div class="ai-chat-dialog" :class="{ minimized: isMinimized }" ref="chatDialogContainer" @scroll="handleChatScroll">
    <!-- 最小化状态下的可点击圆球 -->
    <div v-if="isMinimized" class="minimized-ball" @click="toggleMinimize">
      <span class="minimized-ball-text">AI助手</span>
    </div>
      <div class="chat-header" @click.stop="handleChatHeaderClick">
        <div class="header-left">
          <span class="ai-icon"></span>
          <span class="ai-title">AI助手</span>
          <div class="preset-selector" v-if="!isMinimized">
            <select v-model="currentPreset" @change.stop="onPresetChange" class="preset-dropdown">
              <option value="default">通用助手</option>
              <option value="gameRecommender">游戏推荐师</option>
            </select>
          </div>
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
            <!-- 思考过程显示 -->
            <div 
              v-if="message.thinking && message.isStreaming"
              class="thinking-content"
              v-html="renderMarkdown(message.thinking + '...')"
            ></div>
            
            <div 
              :ref="el => { if (el) messageTextRefs[index] = el }"
              class="message-text"
              :class="getMessageTextClasses(index, message.expanded)"
              @click="!message.expanded && toggleTextExpand(index)"
              v-html="renderMarkdown(message.content)"
            ></div>
            <div 
              v-if="isTextOverflow(index)" 
              class="expand-button"
              @click.stop="toggleTextExpand(index)"
            >
              {{ message.expanded ? '收起' : '展开' }}
            </div>
            <div v-if="message.fileContent && message.fileType && message.fileType.startsWith('image/')" class="uploaded-image">
              <img :src="message.fileContent" :alt="message.fileName" class="message-image" @click.stop />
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
          <!-- 带文件预览的文本输入区域 -->
          <div class="input-with-preview">
            <!-- 图片预览区域 -->
            <div v-if="pendingFile && pendingFile.isImage" class="image-preview">
              <img :src="pendingFile.previewUrl" alt="预览" class="preview-thumbnail">
              <span class="preview-filename">{{ truncateFileName(pendingFile.name) }}</span>
              <button @click="clearPendingFile" class="preview-remove-btn" title="移除文件">✕</button>
            </div>
            <!-- 非图片文件显示区域 -->
            <div v-if="pendingFile && !pendingFile.isImage" class="file-preview">
              <span class="file-icon">📄</span>
              <span class="preview-filename">{{ truncateFileName(pendingFile.name) }}</span>
              <button @click="clearPendingFile" class="preview-remove-btn" title="移除文件">✕</button>
            </div>
            
            <textarea
                v-model="userInput"
                placeholder="请输入您的问题..."
                class="message-input"
                rows="2"
                @keydown.enter.prevent="sendMessage"
                :disabled="isTyping"
              ></textarea>
            </div> <!-- 关闭 input-with-preview -->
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
              :disabled="(!userInput.trim() && !pendingFile) || isTyping"
            >
              发送
            </button>
          </div>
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
import { marked } from 'marked'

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
const isMinimized = ref(true)
const currentPreset = ref('default') // 当前选择的预设
const isTyping = ref(false)
const userInput = ref('')
const uploadedFileName = ref('')
const showScrollToBottom = ref(false)  // 控制滚动到底部按钮的显示
const pendingFile = ref(null)  // 存储待发送的文件
const pendingFileContent = ref(null)  // 存储待发送的文件内容

// 预设配置
const presetConfigs = {
  default: {
    systemPrompt: '你是一个友善、专业的AI助手，请用简洁明了的中文回答用户的问题。',
    title: 'AI助手'
  },
  gameRecommender: {
    systemPrompt: '你是一个专业的游戏推荐师。当你收到Steam游戏截图时，请分析用户的游戏喜好，并基于这些喜好推荐相似或其他类型的优质游戏。请提供详细的游戏推荐理由，包括游戏类型、玩法特点、适合人群等信息。',
    title: '游戏推荐师'
  }
}

// 截断文件名，只显示前两个字和后缀名
const truncateFileName = (fileName) => {
  if (!fileName) return ''
  
  const lastDotIndex = fileName.lastIndexOf('.')
  if (lastDotIndex === -1) {
    // 没有后缀名的情况，只显示前两个字符
    return fileName.length > 2 ? fileName.substring(0, 2) + '...' : fileName
  }
  
  const nameWithoutExt = fileName.substring(0, lastDotIndex)
  const extension = fileName.substring(lastDotIndex)
  
  // 显示前两个字符 + ... + 后缀名
  return nameWithoutExt.length > 2 ? nameWithoutExt.substring(0, 2) + '...' + extension : fileName
}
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

// 优化的Markdown渲染函数 - 只在组件初始化时配置一次选项
const renderMarkdown = (text) => {
  if (!text) return ''
  return marked(text)
}

// 组件初始化时配置marked选项，避免每次渲染都重新配置
onMounted(() => {
  marked.setOptions({
    breaks: true, // 转换换行符为<br>
    gfm: true,    // 启用GitHub风格的Markdown
    sanitize: false // 注意：在生产环境中应使用DOMPurify进行额外的XSS防护
  })
})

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

// 处理最小化状态下的点击
const handleMinimizeClick = () => {
  if (isMinimized.value) {
    toggleMinimize()
  }
}

// 处理头部点击事件
const handleChatHeaderClick = () => {
  if (isMinimized.value) {
    toggleMinimize()
  }
}

// 处理最小化状态的点击
const handleMinimizedClick = () => {
  if (isMinimized.value) {
    toggleMinimize()
  }
}

const closeChat = () => {
  console.log('关闭AI聊天对话框')
  // 可以选择隐藏组件或移除组件
}

// 文件上传处理函数 - 仅保存文件待发送，不立即处理
const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  console.log('选择文件:', file.name)
  
  // 验证文件类型
  const fileExt = file.name.split('.').pop().toLowerCase()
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

  // 保存文件基本信息
  pendingFile.value = {
    file: file,
    name: file.name,
    type: file.type,
    isImage: file.type.startsWith('image/') || /\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i.test(file.name),
    ext: fileExt,
    previewUrl: file.type.startsWith('image/') || /\.(jpg|jpeg|png|gif|bmp|webp|svg)$/i.test(file.name) ? URL.createObjectURL(file) : null
  }
  
  // 显示文件名
  uploadedFileName.value = file.name
  
  // 清空文件输入框
  event.target.value = ''
}

// 处理待发送的文件 - 读取文件内容并发送
const processPendingFile = async () => {
  if (!pendingFile.value) return false
  
  const file = pendingFile.value.file
  const fileExt = pendingFile.value.ext
  const isImage = pendingFile.value.isImage
  
  try {
    // 读取文件内容
    let content = ''
    if (isImage) {
      content = await readImageFile(file)
      pendingFileContent.value = content
    } else if (fileExt === 'json') {
      content = await readJSONFile(file)
    } else if (fileExt === 'csv') {
      content = await readCSVFile(file)
    } else {
      content = await readTextFile(file)
    }
    
    // 保存用户输入的文字（在清空输入框之前）
    const userInputText = userInput.value.trim()
    
    // 添加用户消息（包含文件内容）
    const fullMessage = userInputText 
      ? `${userInputText}\n\n[文件内容: ${file.name}]`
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
    uploadedFileName.value = ''
    
    // 滚动到底部
    scrollToBottom()
    
    // 显示输入指示器
    isTyping.value = true
    
    // 针对图片文件，使用多模态API
    if (isImage) {
      // 根据当前预设调整提示词
      let promptText = userInputText || '请分析这张图片'
      
      // 如果是游戏推荐师预设，添加游戏截图分析的特定提示
      if (currentPreset.value === 'gameRecommender') {
        promptText = userInputText 
          ? `${userInputText}\n\n如果这是游戏截图，请分析游戏类型、风格、可能的游戏名称，并推荐类似的游戏。`
          : '请分析这张游戏截图，识别游戏类型、风格、可能的游戏名称，并推荐类似的游戏。'
      }
      
      const stream = await aiService.sendMultimodalMessage(promptText, content, { 
        stream: true, 
        enableThinking: true,
        systemPrompt: presetConfigs[currentPreset.value].systemPrompt
      })
      
      // 使用流式处理逻辑
      let fullContent = ''
      let thinkingContent = ''
      let isFirstContent = true
      let messageId = null
      
      // 遍历流式响应
      for await (const chunk of stream) {
        // 如果是第一次接收到内容，创建消息对象
        if (isFirstContent && (chunk.type === 'content' || chunk.type === 'thinking')) {
          messageId = generateId()
          messages.value.push({
            id: messageId,
            role: 'assistant',
            content: chunk.type === 'content' ? chunk.content : '',
            thinking: chunk.type === 'thinking' ? chunk.content : '',
            timestamp: new Date(),
            expanded: false,
            isStreaming: true
          })
          isFirstContent = false
          raf(() => scrollToBottom())
        } else if (messageId) {
          // 找到对应的消息对象
          const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
          if (messageIndex !== -1) {
            const msg = messages.value[messageIndex]
            
            // 更新思考过程或回复内容
            if (chunk.type === 'thinking') {
              msg.thinking = thinkingContent += chunk.content
            } else if (chunk.type === 'content') {
              msg.content = fullContent += chunk.content
            }
            
            // 滚动到底部
            raf(() => scrollToBottom())
          }
        }
      }
      
      // 完成流式响应后更新消息状态
      if (messageId) {
        const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
        if (messageIndex !== -1) {
          messages.value[messageIndex].isStreaming = false
        }
      }
    } else {
      // 非图片文件，使用普通文本API
      await callAIAPI(fullMessage)
    }
    
    // 清空待发送文件
    pendingFile.value = null
    pendingFileContent.value = null
    
    return true
  } catch (error) {
    console.error('文件处理失败:', error)
    const errorMessage = `抱歉，处理文件 "${file.name}" 时发生错误。请检查文件格式是否正确。`
    const messageId = generateId()
    messages.value.push({
      id: messageId,
      role: 'assistant',
      content: errorMessage,
      timestamp: new Date(),
      expanded: false
    })
    raf(() => scrollToBottom())
    
    return false
  } finally {
    isTyping.value = false
    scrollToBottom()
  }
}

// 清除待发送文件
const clearPendingFile = () => {
  pendingFile.value = null
  pendingFileContent.value = null
  uploadedFileName.value = ''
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

// 高性能打字效果函数 - 大幅减少渲染次数，提升响应速度
const typeMessage = (messageId, content) => {
  // 立即显示完整消息，完全跳过打字动画以获得最佳性能
  const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
  if (messageIndex !== -1) {
    const message = messages.value[messageIndex]
    if (message) {
      message.content = content
      message.isTyping = false
    }
  }
  
  // 滚动到底部
  scrollToBottom()
}

const sendMessage = async () => {
    if (isTyping.value) return
    
    // 检查是否有待处理的文件
    if (pendingFile.value) {
      const userInputText = userInput.value.trim()
      if (!userInputText) {
        // 如果有待处理文件但没有输入文字，添加默认提示
        userInput.value = '请分析这个文件'
      }
      
      // 尝试处理文件上传（包含用户文字）
      await processPendingFile()
      return
    }
    
    // 如果没有文字输入，直接返回
    if (!userInput.value.trim()) return
    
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
    // 调用AI API获取回复（callAIAPI内部已处理消息的创建和更新）
    await callAIAPI(userMessage)
  } catch (error) {
    console.error('AI API调用失败:', error)
    const errorMessage = '抱歉，我暂时无法回答您的问题。请稍后再试。'
    
    // 直接创建错误消息
    const messageId = generateId()
    messages.value.push({
      id: messageId,
      role: 'assistant',
      content: errorMessage,
      timestamp: new Date(),
      expanded: false,
      isStreaming: false
    })
    
    raf(() => scrollToBottom())
  } finally {
    isTyping.value = false
  }
}

// 调用AI API - 支持流式响应和思考过程
const callAIAPI = async (message) => {
  try {
    // 获取当前预设的系统提示词
    const systemPrompt = presetConfigs[currentPreset.value].systemPrompt
    
    // 调用AI服务，启用流式响应和思考过程
    const stream = await aiService.chatWithHistory(message, messages.value.filter(m => m.role !== 'system'), {
      stream: true,
      enableThinking: true,
      systemPrompt: systemPrompt
    })
    
    let fullContent = ''
    let thinkingContent = ''
    let isFirstContent = true
    let messageId = null
    
    // 遍历流式响应
    for await (const chunk of stream) {
      console.log('收到流式数据:', chunk)
      
      // 如果是第一次接收到内容，创建消息对象
      if (isFirstContent && (chunk.type === 'content' || chunk.type === 'thinking')) {
        messageId = generateId()
        messages.value.push({
          id: messageId,
          role: 'assistant',
          content: chunk.type === 'content' ? chunk.content : '',
          thinking: chunk.type === 'thinking' ? chunk.content : '',
          timestamp: new Date(),
          expanded: false,
          isStreaming: true
        })
        isFirstContent = false
        raf(() => scrollToBottom())
      } else if (messageId) {
        // 找到对应的消息对象
        const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
        if (messageIndex !== -1) {
          const msg = messages.value[messageIndex]
          
          // 更新思考过程或回复内容
          if (chunk.type === 'thinking') {
            msg.thinking = thinkingContent += chunk.content
          } else if (chunk.type === 'content') {
            msg.content = fullContent += chunk.content
          }
          
          // 滚动到底部
          raf(() => scrollToBottom())
        }
      }
    }
    
    // 完成流式响应后更新消息状态
    if (messageId) {
      const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
      if (messageIndex !== -1) {
        messages.value[messageIndex].isStreaming = false
      }
    }
    
    return fullContent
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

// 预设切换处理
const onPresetChange = () => {
  const config = presetConfigs[currentPreset.value]
  
  // 更新AI助手标题
  const titleElement = document.querySelector('.ai-title')
  if (titleElement) {
    titleElement.textContent = config.title
  }
  
  // 清空当前消息历史，添加新的欢迎消息
  messages.value = [
    {
      role: 'assistant',
      content: currentPreset.value === 'gameRecommender' 
        ? '您好！我是游戏推荐师，请上传您的Steam游戏截图，我将根据您的游戏喜好为您推荐更多优质游戏。'
        : '您好！我是AI助手，有什么可以帮助您的吗？',
      timestamp: new Date(),
      expanded: false
    }
  ]
  
  // 滚动到底部
  nextTick(() => {
    scrollToBottom()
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

/* 思考过程样式 */
:deep(.thinking-process) {
  background-color: rgba(66, 153, 225, 0.1);
  border-left: 3px solid #4299e1;
  padding: 12px;
  margin-bottom: 12px;
  border-radius: 6px;
  font-style: italic;
  color: #a0aec0;
  font-size: 0.95em;
  line-height: 1.5;
  
  /* 为Markdown内容添加样式 */
  & h1, & h2, & h3, & h4, & h5, & h6 {
    color: #cbd5e0;
    margin-top: 0.5em;
    margin-bottom: 0.5em;
    font-weight: 500;
  }
  
  & p {
    margin: 0.5em 0;
  }
  
  & ul, & ol {
    padding-left: 1.5em;
    margin: 0.5em 0;
  }
  
  & code {
    background-color: rgba(156, 163, 175, 0.15);
    padding: 0.15em 0.35em;
    border-radius: 3px;
    font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
    font-size: 0.85em;
  }
  
  & pre {
    background-color: rgba(156, 163, 175, 0.1);
    padding: 1em;
    border-radius: 6px;
    overflow-x: auto;
    margin: 0.5em 0;
  }
  
  & blockquote {
    border-left: 3px solid #718096;
    margin: 0.5em 0;
    padding: 0.5em 1em;
    color: #718096;
  }
}

/* Markdown样式 */
:deep(.message-text) {
  /* 基础文本样式 */
  line-height: 1.6;
}

/* Markdown标题样式 */
:deep(.message-text h1),
:deep(.message-text h2),
:deep(.message-text h3),
:deep(.message-text h4),
:deep(.message-text h5),
:deep(.message-text h6) {
  margin: 12px 0 8px 0;
  font-weight: 600;
  color: inherit;
}

/* Markdown列表样式 */
:deep(.message-text ul),
:deep(.message-text ol) {
  padding-left: 24px;
  margin: 8px 0;
}

:deep(.message-text li) {
  margin: 4px 0;
}

/* Markdown代码样式 */
:deep(.message-text code) {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 2px 4px;
  border-radius: 3px;
  font-family: monospace;
  font-size: 0.9em;
}

:deep(.message-text pre) {
  background-color: rgba(0, 0, 0, 0.2);
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 8px 0;
}

:deep(.message-text pre code) {
  background: none;
  padding: 0;
}

/* Markdown链接样式 */
:deep(.message-text a) {
  color: #667eea;
  text-decoration: none;
}

:deep(.message-text a:hover) {
  text-decoration: underline;
}

/* Markdown引用样式 */
:deep(.message-text blockquote) {
  border-left: 4px solid #667eea;
  padding-left: 12px;
  margin: 8px 0;
  color: rgba(255, 255, 255, 0.8);
  font-style: italic;
}

/* Markdown表格样式 */
:deep(.message-text table) {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0;
}

:deep(.message-text th),
:deep(.message-text td) {
  padding: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

:deep(.message-text th) {
  background-color: rgba(102, 126, 234, 0.2);
  font-weight: 600;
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
  margin-right: 10px;
}

/* 预设选择器样式 */
.preset-selector {
  margin-left: 10px;
}

.preset-dropdown {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: white;
  font-size: 12px;
  padding: 2px 6px;
  outline: none;
  cursor: pointer;
}

.preset-dropdown option {
  background: #333;
  color: white;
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
  transition: background-color 0.05s ease, transform 0.05s ease;
  transform: translateZ(0);
  will-change: transform, background-color;
}

.minimize-btn {
  background: none;
  border: none;
  color: #495057;
  font-size: 16px;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: color 0.05s ease, background-color 0.05s ease;
  transform: translateZ(0);
  will-change: transform, background-color;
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
  transition: opacity 0.05s ease;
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
    animation: slideIn 0.05s ease;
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

/* 思考过程样式 */
.thinking-content {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
  font-style: italic;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
  opacity: 0.8;
  animation: fadeIn 0.05s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 0.8; transform: translateY(0); }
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
  transition: opacity 0.05s ease;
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
  transition: background-color 0.05s ease, transform 0.05s ease; /* 减少过渡时间到0.05s */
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
  max-width: 120px;
  max-height: 90px;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.05s ease;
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
  transition: background-color 0.05s ease, border-color 0.05s ease, transform 0.05s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateZ(0); /* GPU加速 */
  will-change: transform, border-color, background-color;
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

.pending-file-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #e8f5e8;
  border: 1px solid #4caf50;
  border-radius: 6px;
  padding: 4px 8px;
  margin-bottom: 6px;
  font-size: 12px;
}

.pending-file-info .file-name {
  color: #333;
  font-weight: 400;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 带图片预览的输入区域容器 */
.input-with-preview {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* 图片预览区域 */
.image-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 12px;
  margin-bottom: 4px;
}

/* 预览图片缩略图 */
.preview-thumbnail {
  width: 40px;
  height: 30px;
  object-fit: cover;
  border-radius: 4px;
}

/* 预览文件名 */
.preview-filename {
  color: #333;
  font-weight: 400;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
}

/* 预览移除按钮 */
.preview-remove-btn {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 14px;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background-color 0.05s ease, color 0.05s ease;
}

.preview-remove-btn:hover {
  background-color: #e9ecef;
  color: #dc3545;
}

/* 非图片文件预览区域 */
.file-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 12px;
  margin-bottom: 4px;
}

/* 文件图标 */
.file-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.clear-file-btn {
  background: #f44336;
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: pointer;
  margin-left: 8px;
  transition: background-color 0.05s ease, transform 0.05s ease;
  transform: translateZ(0);
  will-change: transform;
}

.clear-file-btn:hover {
  background: #d32f2f;
  transform: scale(1.1);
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
  transition: border-color 0.05s ease, box-shadow 0.05s ease;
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
  animation: fadeInScale 0.05s cubic-bezier(0.25, 0.46, 0.45, 0.94);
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
  transition: transform 0.05s ease;
}

.scroll-to-bottom-btn:hover .scroll-icon {
  transform: translateY(1px);
}

/* 最小化状态的点击覆盖层 */
.minimized-click-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 100;
  cursor: pointer;
}

/* 最小化状态的圆球样式 */
.minimized-ball {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  cursor: pointer;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 最小化圆球文字样式 */
.minimized-ball-text {
  color: white;
  font-size: 11px;
  font-weight: bold;
  text-align: center;
  line-height: 1.2;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  pointer-events: none;
}

/* 最小化样式 */
.ai-chat-dialog.minimized {
  position: fixed; /* 固定定位在页面上 */
  bottom: 20px; /* 距离底部20px */
  left: 20px; /* 距离左侧20px */
  height: 60px;
  width: 60px;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  cursor: pointer;
}

/* 最小化状态下隐藏其他元素 */
.ai-chat-dialog.minimized > :not(.minimized-ball) {
  display: none !important;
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
    animation: fadeIn 0.05s ease;
    /* GPU加速 */
    transform: translateZ(0);
    backface-visibility: hidden;
  }

.typing-dot {
    width: 8px;
    height: 8px;
    background: #667eea;
    border-radius: 50%;
    /* 移除动画，保留GPU加速属性 */
    transform: translateZ(0);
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
  animation: slideInRight 0.05s cubic-bezier(0.25, 0.46, 0.45, 0.94);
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
    animation: expandHeight 0.05s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    /* 确保文本完全展开显示 */
    max-height: 2000px; /* 设置一个足够大的值 */
    overflow: visible;
  }

/* 输入容器滑动动画 */
.input-container {
  animation: slideUp 0.05s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transition: all 0.05s ease;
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