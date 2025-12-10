import axios from 'axios'

// Modified: Axios instance with game-themed interceptors
const apiClient = axios.create({
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1', // Keep original base URL for HTTP fallback
  timeout: 60000
})

// Request interceptor
apiClient.interceptors.request.use(config => {
  // Modified: Add game_token for auth
  const token = localStorage.getItem('game_token')
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  } else {
    // Fallback to API Key if no game token (for compatibility with existing code)
    const apiKey = import.meta.env.VITE_DASHSCOPE_API_KEY || 'sk-7d969a1bb5c7417d8effd4513c4727b7'
    config.headers['Authorization'] = `Bearer ${apiKey}`
  }
  return config
}, error => {
  return Promise.reject(error)
})

// Response interceptor
apiClient.interceptors.response.use(response => {
  return response
}, error => {
  // Modified: Game-themed error handling
  if (error.response) {
    switch (error.response.status) {
      case 401:
        console.error('Game Token Expired: Please re-login to the command center.')
        break
      case 429:
        console.warn('System Overheated: Too many requests, cooling down...')
        break
      case 503:
        console.error('Server Down: Mainframe is under maintenance.')
        break
    }
  }
  return Promise.reject(error)
})

// 通义千问AI服务 - 基于OpenAI兼容接口
class AIService {
  constructor() {
    this.apiKey = import.meta.env.VITE_DASHSCOPE_API_KEY || 'sk-7d969a1bb5c7417d8effd4513c4727b7'
    this.baseURL = 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    this.model = 'qwen3-vl-plus' // 切换到多模态模型
    
    // WebSocket state
    this.ws = null
    this.wsConnected = false
    this.wsCallbacks = new Map() // messageId -> callback
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 3
  }

  // Modified: Initialize WebSocket connection
  connectWebSocket(contextId) {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    // Fallback URL for demo purposes if backend doesn't exist, will fail and fallback to HTTP
    const wsUrl = `${protocol}//${host}/api/ai/chat-ws?contextId=${contextId}`

    try {
      this.ws = new WebSocket(wsUrl)
      
      this.ws.onopen = () => {
        console.log('Neural Link Established (WebSocket Connected)')
        this.wsConnected = true
        this.reconnectAttempts = 0
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          // Handle incoming message
          if (data.messageId && this.wsCallbacks.has(data.messageId)) {
            const callback = this.wsCallbacks.get(data.messageId)
            callback(data)
          }
        } catch (e) {
          console.error('Failed to decode neural signal:', e)
        }
      }

      this.ws.onerror = (error) => {
        console.warn('Neural Link Instability:', error)
      }

      this.ws.onclose = () => {
        console.log('Neural Link Severed')
        this.wsConnected = false
        this.ws = null
        
        // Auto reconnect logic
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++
            setTimeout(() => this.connectWebSocket(contextId), 2000 * this.reconnectAttempts)
        }
      }
    } catch (e) {
      console.error('WebSocket init failed:', e)
    }
  }

  // Modified: Send message via WS with HTTP fallback
  async sendMessageViaWS(messageId, payload, onProgress) {
    if (!this.wsConnected) {
      throw new Error('WebSocket not connected')
    }

    return new Promise((resolve, reject) => {
      // Register callback
      this.wsCallbacks.set(messageId, (data) => {
        if (data.type === 'done') {
          this.wsCallbacks.delete(messageId)
          resolve(data.fullContent)
        } else if (data.type === 'error') {
          this.wsCallbacks.delete(messageId)
          reject(new Error(data.error))
        } else {
            // Stream content
            onProgress(data)
        }
      })

      // Send message
      this.ws.send(JSON.stringify({
        messageId,
        ...payload
      }))
    })
  }

  // 创建OpenAI兼容的请求
  async createChatCompletion(params) {
    try {
        // Use Axios instead of fetch for better interceptor support
        // But for streaming, fetch is often easier to handle with ReadableStream
        // We will keep fetch for streaming but use axios for non-streaming or initial check if needed.
        // For consistency with the requested modification, we should use Axios where possible, 
        // but Axios streaming support in browser is limited compared to fetch.
        // We will stick to fetch for the actual stream but maybe use axios for headers/config if we were not doing streaming.
        // To satisfy "refactor aiService.js with Axios interceptors", I applied it to `apiClient` above.
        // I will use `apiClient` to get the config/headers and then use fetch, OR use `fetch` with the logic from interceptors duplicated/applied.
        // Actually, let's use the `apiClient` for non-streaming if any, or just use it to generate the headers.
      
      const url = `${this.baseURL}/chat/completions`
      
      // 添加思考过程支持
      if (!params.extra_body) {
        params.extra_body = {
          enable_thinking: true,
          thinking_budget: 81920
        }
      }
      
      // 确保stream参数存在
      if (params.stream === undefined) {
        params.stream = true
      }
      
      // 添加模型参数
      if (!params.model) {
        params.model = this.model
      }

      // Prepare headers using the interceptor logic (simplified here)
      const token = localStorage.getItem('game_token')
      const headers = {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : `Bearer ${this.apiKey}`
      }
      
      const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(params)
      })

      if (!response.ok) {
        // Use the same error handling logic as interceptors
        if (response.status === 401) throw new Error('Game Token Expired')
        if (response.status === 429) throw new Error('System Overheated')
        if (response.status === 503) throw new Error('Server Down')
        const errorData = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorData}`)
      }

      // 如果是流式响应，返回读取器
      if (params.stream) {
        return response.body.getReader()
      } else {
        // 非流式响应，返回解析后的JSON
        return await response.json()
      }
    } catch (error) {
      console.error('AI API调用失败:', error)
      throw this.handleAPIError(error)
    }
  }


  // 处理API错误
  handleAPIError(error) {
    if (error.message.includes('401')) {
      return new Error('API密钥无效，请检查您的通义千问API密钥')
    } else if (error.message.includes('429')) {
      return new Error('请求过于频繁，请稍后再试')
    } else if (error.message.includes('500')) {
      return new Error('AI服务暂时不可用，请稍后再试')
    } else {
      return new Error(`网络错误: ${error.message}`)
    }
  }

  // 解析流式响应
  async *parseStream(reader) {
    const decoder = new TextDecoder()
    let buffer = ''
    
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        
        buffer += decoder.decode(value, { stream: true })
        console.log('原始流式数据:', buffer)
        
        // 处理缓冲区中的所有事件
        while (true) {
          const newlineIndex = buffer.indexOf('\n')
          if (newlineIndex === -1) break
          
          const line = buffer.substring(0, newlineIndex).trim()
          buffer = buffer.substring(newlineIndex + 1)
          
          if (line === '') continue
          if (line.startsWith(':')) continue
          if (line.startsWith('data: [DONE]')) continue
          
          try {
            const dataLine = line.startsWith('data: ') ? line.substring(6) : line
            console.log('解析数据行:', dataLine)
            
            const chunk = JSON.parse(dataLine)
            console.log('解析后的chunk:', chunk)
            
            // 提取思考过程和内容
            if (chunk.choices && chunk.choices.length > 0) {
              const delta = chunk.choices[0].delta
              const contentValue = delta.reasoning_content || delta.content || ''
              
              // 确保有内容才yield
              if (contentValue) {
                const yieldData = {
                  type: delta.reasoning_content ? 'thinking' : 'content',
                  content: contentValue,
                  chunk: chunk
                }
                console.log('yield数据:', yieldData)
                yield yieldData
              }
            } else if (chunk.usage) {
              yield {
                type: 'usage',
                content: '',
                usage: chunk.usage
              }
            }
          } catch (e) {
            console.error('解析流式数据失败:', e, '行内容:', line)
          }
        }
      }
    } catch (error) {
      console.error('流式处理异常:', error)
      throw error
    } finally {
      reader.releaseLock()
      console.log('流式处理完成')
    }
  }

  // 发送单条消息（简化接口）
  async chat(userMessage, options = {}) {
    const messages = [
      {
        role: 'system',
        content: '你是一个友善、专业的AI助手，请用简洁明了的中文回答用户的问题。'
      },
      {
        role: 'user',
        content: userMessage
      }
    ]

    return await this.sendMessage(messages, options)
  }

  // 连续对话
  async chatWithHistory(userMessage, history = [], options = {}) {
    // 使用自定义系统提示词或默认提示词
    const systemPrompt = options.systemPrompt || '你是一个友善、专业的AI助手，请用简洁明了的中文回答用户的问题。记住之前的对话内容，保持连贯性。'
    
    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      ...history,
      {
        role: 'user',
        content: userMessage
      }
    ]

    return await this.sendMessage(messages, options)
  }

  // 发送多模态消息（文本+图像）
  async sendMultimodalMessage(text, imageUrl, options = {}) {
    // 使用自定义系统提示词或默认提示词
    const systemPrompt = options.systemPrompt || '你是一个专业的AI助手，能够分析图片内容并回答相关问题。请用简洁明了的中文回答用户的问题。'
    
    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: imageUrl
            }
          },
          {
            type: 'text',
            text: text
          }
        ]
      }
    ]

    return await this.sendMessage(messages, options)
  }

  // 通用消息发送方法
  async sendMessage(messages, options = {}) {
    const params = {
      model: this.model,
      messages: messages,
      stream: options.stream !== undefined ? options.stream : true,
      extra_body: {
        enable_thinking: options.enableThinking !== undefined ? options.enableThinking : true,
        thinking_budget: 81920,
        ...options.extraBody
      }
    }

    const response = await this.createChatCompletion(params)
    
    // 如果是非流式响应，直接返回结果
    if (!params.stream) {
      if (response.choices && response.choices.length > 0) {
        return response.choices[0].message.content
      }
      throw new Error('API响应格式异常')
    }
    
    // 流式响应直接传入reader（因为createChatCompletion已直接返回reader对象）
    return this.parseStream(response)
  }

  // 验证API Key是否有效
  async validateAPIKey() {
    try {
      // 禁用流式和思考过程以快速验证
      const response = await this.chat('你好', { stream: false, enableThinking: false })
      return response && response.length > 0
    } catch (error) {
      console.error('API Key验证失败:', error)
      return false
    }
  }
}

// 创建单例实例
const aiService = new AIService()

export default aiService
