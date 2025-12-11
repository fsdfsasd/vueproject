<template>
  <div class="chat-interface">
    <!-- Sidebar (History) -->
    <div class="sidebar" :class="{ 'sidebar-hidden': !showSidebar }">
      <HistoryPanel />
    </div>

    <!-- Main Content -->
    <div class="main-content">
      <!-- Header -->
      <div class="chat-header">
        <button class="toggle-sidebar-btn" @click="showSidebar = !showSidebar">
          {{ showSidebar ? '◀' : '▶' }}
        </button>
        
        <div class="role-selector">
          <select v-model="currentRoleId" @change="handleRoleChange">
            <option v-for="role in roles" :key="role.id" :value="role.id">
              {{ role.title }}
            </option>
          </select>
        </div>
        
        <div class="header-actions">
          <div class="dropdown">
            <button class="action-btn">📤 导出</button>
            <div class="dropdown-content">
              <button @click="exportMarkdown">Markdown</button>
              <button @click="exportPDF">PDF</button>
            </div>
          </div>
          <button class="close-btn" @click="$emit('close')">✕</button>
        </div>
      </div>

      <!-- Messages -->
      <MessageList :messages="activeMessages" />

      <!-- Input -->
      <InputArea 
        :is-sending="isSending" 
        @send="handleSendMessage"
        @cancel="cancelGeneration"
        @clear="clearChat"
      />
    </div>

    <!-- Hidden container for PDF generation -->
    <div ref="pdfContainer" class="pdf-export-container"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useChatStore } from '../../stores/chat'
import { storeToRefs } from 'pinia'
import HistoryPanel from './HistoryPanel.vue'
import MessageList from './MessageList.vue'
import InputArea from './InputArea.vue'
import aiService from '../../services/aiService'
import html2pdf from 'html2pdf.js'

defineEmits(['close'])

const chatStore = useChatStore()
const { activeSession, currentRoleId, roles } = storeToRefs(chatStore)

const showSidebar = ref(true)
const isSending = ref(false)
const abortController = ref(null)
const pdfContainer = ref(null)

const activeMessages = computed(() => activeSession.value?.messages || [])

// Connect WS when session changes
watch(() => activeSession.value?.contextId, (newId) => {
  if (newId) {
    aiService.connectWebSocket(newId)
  }
})

const handleRoleChange = () => {
  chatStore.setRole(currentRoleId.value)
  // Optional: Add a system message about role change?
}

const handleSendMessage = async ({ text, file }) => {
  if (!activeSession.value) {
    chatStore.createSession()
  }

  // Add User Message
  const userMsg = {
    id: Date.now().toString(),
    role: 'user',
    content: text,
    timestamp: new Date().toISOString(),
    fileContent: file ? file.content : null,
    fileName: file ? file.name : null,
    fileType: file ? file.type : null
  }
  chatStore.addMessage(userMsg)

  // Prepare Assistant Message Placeholder
  const assistantMsgId = (Date.now() + 1).toString()
  const assistantMsg = {
    id: assistantMsgId,
    role: 'assistant',
    content: '',
    thinking: '',
    timestamp: new Date().toISOString()
  }
  chatStore.addMessage(assistantMsg)

  isSending.value = true
  abortController.value = new AbortController()

  try {
    const currentRoleConfig = chatStore.currentRole
    
    // Check if image file
    const isImage = file && (file.isImage || (file.type && file.type.startsWith('image/')))

    // Determine prompt based on file/role
    let prompt = text
    
    // For non-image files, append content to prompt
    if (file && !isImage) {
      prompt += `\n\n[Attached File: ${file.name}]\n${file.content}`
    }

    // Check if WS is connected, try WS first
    if (aiService.wsConnected) {
      // Prepare payload
      const payload = {
          prompt,
          systemPrompt: currentRoleConfig.systemPrompt,
          roleId: currentRoleId.value
      }

      // Add image to payload if present
      if (isImage) {
          payload.image = file.content // Base64
      }

      await aiService.sendMessageViaWS(assistantMsgId, payload, (chunk) => {
        // Handle streaming updates
        if (chunk.type === 'thinking') {
          chatStore.updateMessage(assistantMsgId, { thinking: (assistantMsg.thinking || '') + chunk.content })
          // Update local ref for immediate feedback if needed, but store update is reactive
          assistantMsg.thinking += chunk.content
        } else {
          chatStore.updateMessage(assistantMsgId, { content: (assistantMsg.content || '') + chunk.content })
          assistantMsg.content += chunk.content
        }
      })
    } else {
      // Fallback to HTTP Streaming
      
      // If image is present, use sendMultimodalMessage
      if (isImage) {
          // Note: sendMultimodalMessage in current aiService doesn't support history well yet, 
          // or we need to manually construct messages. 
          // Let's use chatWithHistory but pass the image if we modify aiService, 
          // OR simply use sendMultimodalMessage for this turn.
          // For now, let's assume we want to support history + image if possible, 
          // but sendMultimodalMessage implementation in aiService creates a new conversation array.
          // Let's modify the logic to construct messages manually here or use sendMultimodalMessage.
          
          // Using sendMultimodalMessage (Single turn with image)
          const stream = await aiService.sendMultimodalMessage(prompt, file.content, {
              systemPrompt: currentRoleConfig.systemPrompt,
              stream: true,
              enableThinking: true,
              signal: abortController.value.signal
          })
          
          // Process stream same as below...
          for await (const chunk of stream) {
            if (chunk.type === 'thinking') {
               const currentThinking = activeSession.value.messages.find(m => m.id === assistantMsgId).thinking || ''
               chatStore.updateMessage(assistantMsgId, { thinking: currentThinking + chunk.content })
            } else if (chunk.type === 'content') {
               const currentContent = activeSession.value.messages.find(m => m.id === assistantMsgId).content || ''
               chatStore.updateMessage(assistantMsgId, { content: currentContent + chunk.content })
            }
          }
      } else {
          // Text/Doc only
          const history = activeMessages.value.slice(0, -2).map(m => ({
            role: m.role,
            content: m.content // Simplify for API
          }))
    
          const stream = await aiService.chatWithHistory(prompt, history, {
            systemPrompt: currentRoleConfig.systemPrompt,
            signal: abortController.value.signal
          })
    
          for await (const chunk of stream) {
            if (chunk.type === 'thinking') {
               // Pinia action to update message
               const currentThinking = activeSession.value.messages.find(m => m.id === assistantMsgId).thinking || ''
               chatStore.updateMessage(assistantMsgId, { thinking: currentThinking + chunk.content })
            } else if (chunk.type === 'content') {
               const currentContent = activeSession.value.messages.find(m => m.id === assistantMsgId).content || ''
               chatStore.updateMessage(assistantMsgId, { content: currentContent + chunk.content })
            }
          }
      }
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      chatStore.updateMessage(assistantMsgId, { content: (assistantMsg.content || '') + '\n[已取消]' })
    } else {
      console.error('Chat error:', error)
      chatStore.updateMessage(assistantMsgId, { content: (assistantMsg.content || '') + '\n[连接异常，请重试]' })
    }
  } finally {
    isSending.value = false
    abortController.value = null
  }
}

const cancelGeneration = () => {
  if (abortController.value) {
    abortController.value.abort()
  }
}

const clearChat = () => {
  if (confirm('确定要清空当前对话吗？')) {
    chatStore.clearChat()
  }
}

const exportMarkdown = () => {
  if (!activeSession.value) return
  
  let content = `# ${activeSession.value.title}\n\n`
  activeMessages.value.forEach(msg => {
    content += `### ${msg.role === 'user' ? '我' : 'AI助手'} (${new Date(msg.timestamp).toLocaleString()})\n`
    if (msg.thinking) {
      content += `> **思考过程**:\n> ${msg.thinking.replace(/\n/g, '\n> ')}\n\n`
    }
    content += `${msg.content}\n\n---\n\n`
  })

  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Game_Strategy_${Date.now()}.md`
  a.click()
  URL.revokeObjectURL(url)
}

const exportPDF = () => {
  if (!activeMessages.value.length) return

  // Render content to hidden container for PDF generation
  // We need to render simplistic HTML for html2pdf
  const element = pdfContainer.value
  element.innerHTML = `
    <h1 style="text-align: center; color: #333;">${activeSession.value?.title || 'Game Strategy'}</h1>
    <p style="text-align: center; color: #666;">Generated on ${new Date().toLocaleString()}</p>
    <hr />
  `
  
  activeMessages.value.forEach(msg => {
    const roleColor = msg.role === 'user' ? '#2b6cb0' : '#2f855a'
    const roleName = msg.role === 'user' ? 'Me' : 'AI Assistant'
    
    element.innerHTML += `
      <div style="margin-bottom: 20px; font-family: sans-serif;">
        <div style="color: ${roleColor}; font-weight: bold; margin-bottom: 5px;">
          ${roleName} <span style="font-size: 0.8em; color: #999;">${new Date(msg.timestamp).toLocaleTimeString()}</span>
        </div>
        <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.5; color: #333;">${msg.content}</div>
      </div>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 15px 0;" />
    `
  })

  const opt = {
    margin: 10,
    filename: `Game_Strategy_${Date.now()}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }

  html2pdf().set(opt).from(element).save().then(() => {
    element.innerHTML = '' // Clear
  })
}

onMounted(() => {
  if (!chatStore.activeSessionId) {
    chatStore.createSession()
  }
})
</script>

<style scoped>
.chat-interface {
  display: flex;
  height: 100%;
  width: 100%;
  background-color: #1a1a20;
  color: #ffffff;
  overflow: hidden;
  position: relative;
}

.sidebar {
  width: 200px;
  flex-shrink: 0;
  transition: width 0.3s ease;
  overflow: hidden;
}

.sidebar-hidden {
  width: 0;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chat-header {
  height: 50px;
  background-color: #2d3748;
  display: flex;
  align-items: center;
  padding: 0 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  justify-content: space-between;
}

.toggle-sidebar-btn, .close-btn {
  background: transparent;
  border: none;
  color: #ffffff;
  cursor: pointer;
  font-size: 18px;
}

.role-selector select {
  background: #1a1a20;
  color: #ffffff;
  border: 1px solid #4a5568;
  padding: 5px 10px;
  border-radius: 4px;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.dropdown {
  position: relative;
  display: inline-block;
}

.dropdown-content {
  display: none;
  position: absolute;
  right: 0;
  background-color: #2d3748;
  min-width: 120px;
  box-shadow: 0px 8px 16px 0px rgba(0,0,0,0.2);
  z-index: 1;
  border-radius: 4px;
}

.dropdown:hover .dropdown-content {
  display: block;
}

.dropdown-content button {
  color: #ffffff;
  padding: 12px 16px;
  text-decoration: none;
  display: block;
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.dropdown-content button:hover {
  background-color: #4a5568;
}

.pdf-export-container {
  position: absolute;
  left: -9999px;
  top: 0;
  width: 210mm; /* A4 width */
  background: white;
  padding: 20px;
}

@media (max-width: 768px) {
  .sidebar {
    position: absolute;
    z-index: 10;
    height: 100%;
    width: 250px;
    left: 0;
  }
  .sidebar-hidden {
    left: -250px;
    width: 250px; /* Keep width for animation */
  }
}
</style>
