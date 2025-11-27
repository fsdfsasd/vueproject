// 通义千问AI服务
class AIService {
  constructor() {
    // 从环境变量或配置中获取API Key
    this.apiKey = import.meta.env.VITE_DASHSCOPE_API_KEY || 'your-api-key-here'
    this.baseURL = 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    this.model = 'qwen3-max'
  }

  // 发送聊天请求
  async sendMessage(messages) {
    try {
      const url = `${this.baseURL}/chat/completions`
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages,
          stream: false,
          temperature: 0.7,
          max_tokens: 2000
        })
      })

      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorData}`)
      }

      const data = await response.json()
      
      if (data.choices && data.choices.length > 0) {
        return data.choices[0].message.content
      } else {
        throw new Error('API响应格式异常')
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

  // 发送单条消息（简化接口）
  async chat(userMessage) {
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

    return await this.sendMessage(messages)
  }

  // 连续对话
  async chatWithHistory(userMessage, history = []) {
    const messages = [
      {
        role: 'system',
        content: '你是一个友善、专业的AI助手，请用简洁明了的中文回答用户的问题。记住之前的对话内容，保持连贯性。'
      },
      ...history,
      {
        role: 'user',
        content: userMessage
      }
    ]

    return await this.sendMessage(messages)
  }

  // 验证API Key是否有效
  async validateAPIKey() {
    try {
      const response = await this.chat('你好')
      return response.length > 0
    } catch (error) {
      return false
    }
  }
}

// 创建单例实例
const aiService = new AIService()

export default aiService