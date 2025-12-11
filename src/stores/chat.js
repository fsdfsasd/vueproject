import { defineStore } from 'pinia'

export const useChatStore = defineStore('chat', {
  state: () => ({
    sessions: [], // { id, title, createTime, contextId, messages: [] }
    activeSessionId: null,
    contextId: null,
    collectedMessages: [], // { id, content, ... }
    roles: {
      gameRecommender: {
          id: 'gameRecommender',
          title: '游戏推荐师',
          systemPrompt: '你是一个专业的游戏推荐师。当你收到Steam游戏截图时，请分析用户的游戏喜好，并基于这些喜好推荐相似或其他类型的优质游戏。请提供详细的游戏推荐理由，包括游戏类型、玩法特点、适合人群等信息。'
      },
      gameGuide: {
          id: 'gameGuide',
          title: '攻略助手',
          systemPrompt: '你是一个资深游戏攻略专家。请帮助用户解决游戏中的难点，提供详细的通关指南和技巧。'
      },
      modHelper: {
          id: 'modHelper',
          title: 'Mod助手',
          systemPrompt: '你是一个专业的游戏Mod开发助手。请协助用户创建、安装、调试游戏Mod，提供Mod开发相关的技术支持和创意建议。'
      },
      default: {
          id: 'default',
          title: '通用助手',
          systemPrompt: '你是一个友善、专业的AI助手，请用简洁明了的中文回答用户的问题。'
      }
    },
    currentRoleId: 'default'
  }),
  
  getters: {
    activeSession: (state) => state.sessions.find(s => s.id === state.activeSessionId),
    currentRole: (state) => state.roles[state.currentRoleId] || state.roles.default
  },
  
  actions: {
    createSession() {
      const newSession = {
        id: Date.now().toString(),
        title: `新会话 ${new Date().toLocaleTimeString()}`,
        createTime: new Date().toISOString(),
        contextId: Date.now().toString(), // Mock context ID
        messages: []
      }
      this.sessions.unshift(newSession)
      this.activeSessionId = newSession.id
      this.contextId = newSession.contextId
      return newSession
    },
    
    switchSession(sessionId) {
      const session = this.sessions.find(s => s.id === sessionId)
      if (session) {
        this.activeSessionId = sessionId
        this.contextId = session.contextId
      }
    },
    
    deleteSession(sessionId) {
      const index = this.sessions.findIndex(s => s.id === sessionId)
      if (index !== -1) {
        this.sessions.splice(index, 1)
        if (this.activeSessionId === sessionId) {
          this.activeSessionId = this.sessions[0]?.id || null
          this.contextId = this.sessions[0]?.contextId || null
        }
      }
    },
    
    updateContextId(id) {
        this.contextId = id
        if (this.activeSession) {
            this.activeSession.contextId = id
        }
    },
    
    addMessage(message) {
      if (this.activeSession) {
        this.activeSession.messages.push(message)
      } else {
        // If no session exists, create one
        this.createSession()
        this.activeSession.messages.push(message)
      }
    },
    
    updateMessage(messageId, updates) {
      if (!this.activeSession) return
      const msg = this.activeSession.messages.find(m => m.id === messageId)
      if (msg) {
        Object.assign(msg, updates)
      }
    },
    
    toggleCollect(message) {
      const index = this.collectedMessages.findIndex(m => m.id === message.id)
      if (index === -1) {
        this.collectedMessages.push(message)
      } else {
        this.collectedMessages.splice(index, 1)
      }
    },
    
    clearChat() {
        if (this.activeSession) {
            this.activeSession.messages = []
        }
    },
    
    setRole(roleId) {
        if (this.roles[roleId]) {
            this.currentRoleId = roleId
        }
    }
  },
  
  persist: true
})
