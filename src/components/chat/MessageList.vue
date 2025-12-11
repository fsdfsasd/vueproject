<template>
  <div class="message-list-container">
    <DynamicScroller
      :items="messages"
      :min-item-size="60"
      class="scroller"
      key-field="id"
      ref="scroller"
    >
      <template #default="{ item, index, active }">
        <DynamicScrollerItem
          :item="item"
          :active="active"
          :size-dependencies="[item.content, item.thinking]"
          :data-index="index"
        >
          <div 
            class="message-wrapper" 
            :class="[item.role, { 'has-thinking': item.thinking }]"
          >
            <div class="avatar">
              <span v-if="item.role === 'user'">👤</span>
              <span v-else>🤖</span>
            </div>
            
            <div class="message-content-box">
              <div class="message-meta">
                <span class="role-name">{{ item.role === 'user' ? '我' : 'AI助手' }}</span>
                <span class="time">{{ formatTime(item.timestamp) }}</span>
                <div class="actions" v-if="item.role === 'assistant'">
                  <button 
                    class="action-btn" 
                    @click="copyMessage(item.content)"
                    title="复制"
                  >📋</button>
                  <button 
                    class="action-btn" 
                    :class="{ active: isCollected(item.id) }"
                    @click="toggleCollect(item)"
                    title="收藏"
                  >★</button>
                </div>
              </div>

              <!-- Thinking Process -->
              <div v-if="item.thinking" class="thinking-block">
                <div class="thinking-header">思考过程</div>
                <div class="thinking-content" v-html="renderMarkdown(item.thinking)"></div>
              </div>

              <!-- Main Content -->
              <div 
                class="markdown-body" 
                v-html="renderMarkdown(item.content)"
              ></div>
              
              <!-- File Attachment Indicator -->
              <div v-if="item.fileContent" class="file-attachment">
                <div v-if="isImage(item)" class="message-image-container">
                    <img :src="item.fileContent" :alt="item.fileName" class="message-image" @click="showImagePreview(item.fileContent)" />
                </div>
                <div v-else class="file-info">
                    <span class="file-icon">📎</span>
                    <span class="file-name">包含文件内容: {{ item.fileName }}</span>
                </div>
              </div>
            </div>
          </div>
        </DynamicScrollerItem>
      </template>
    </DynamicScroller>

    <!-- Image Preview Modal -->
    <div v-if="previewImage" class="image-preview-modal" @click="previewImage = null">
        <img :src="previewImage" class="preview-full-image" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { DynamicScroller, DynamicScrollerItem } from 'vue-virtual-scroller'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { useChatStore } from '../../stores/chat'

const props = defineProps({
  messages: {
    type: Array,
    required: true
  }
})

const chatStore = useChatStore()
const scroller = ref(null)
const previewImage = ref(null)

const isImage = (item) => {
    // Check if file type implies image or if content looks like base64 image
    return item.fileType && item.fileType.startsWith('image/') || 
           (typeof item.fileContent === 'string' && item.fileContent.startsWith('data:image'));
}

const showImagePreview = (src) => {
    previewImage.value = src
}

// Configure marked
marked.setOptions({
  breaks: true,
  gfm: true
})

const renderMarkdown = (text) => {
  if (!text) return ''
  const rawHtml = marked(text)
  return DOMPurify.sanitize(rawHtml)
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const isCollected = (id) => {
  return chatStore.collectedMessages.some(m => m.id === id)
}

const toggleCollect = (message) => {
  chatStore.toggleCollect(message)
}

const copyMessage = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    // Could add toast here
  })
}

// Auto scroll to bottom when messages change
watch(() => props.messages.length, () => {
  nextTick(() => {
    if (scroller.value) {
      scroller.value.scrollToBottom()
    }
  })
})

// Also watch for last message content change (streaming)
watch(() => props.messages[props.messages.length - 1]?.content, () => {
    // Optional: Only scroll if near bottom
    // scroller.value.scrollToBottom() 
    // For streaming, constant scrolling might be annoying if user is reading up.
    // But usually desirable.
    // With virtual scroller, scrollToBottom might be jumpy during stream.
})
</script>

<style scoped>
.message-list-container {
  flex: 1;
  overflow: hidden; /* Virtual scroller handles overflow */
  background-color: #1a1a20;
}

.scroller {
  height: 100%;
}

.message-wrapper {
  display: flex;
  padding: 20px;
  gap: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.message-wrapper.user {
  background-color: rgba(30, 30, 35, 0.5);
}

.message-wrapper.assistant {
  background-color: transparent;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #2d3748;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.message-wrapper.user .avatar {
  background: #2b6cb0;
}

.message-wrapper.assistant .avatar {
  background: #2f855a;
}

.message-content-box {
  flex: 1;
  min-width: 0; /* Fix flex overflow */
}

.message-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.role-name {
  font-weight: bold;
  color: #ffffff;
}

.time {
  font-size: 12px;
  color: #ffffff;
}

.actions {
  margin-left: auto;
  opacity: 0;
  transition: opacity 0.2s;
}

.message-wrapper:hover .actions {
  opacity: 1;
}

.action-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #ffffff;
  font-size: 16px;
  padding: 2px 5px;
}

.action-btn:hover {
  color: #fff;
}

.action-btn.active {
  color: #ecc94b;
}

.thinking-block {
  background: rgba(66, 153, 225, 0.1);
  border-left: 3px solid #4299e1;
  padding: 10px;
  margin-bottom: 15px;
  border-radius: 4px;
}

.thinking-header {
  font-size: 12px;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 5px;
}

.thinking-content {
  font-size: 14px;
  color: #ffffff;
  font-style: italic;
}

.markdown-body {
  color: #ffffff;
  line-height: 1.6;
  font-size: 15px;
}

/* Markdown Styles */
:deep(.markdown-body p) {
  margin-bottom: 1em;
}

:deep(.markdown-body pre) {
  background: #2d3748;
  padding: 15px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 10px 0;
}

:deep(.markdown-body code) {
  font-family: monospace;
}

:deep(.markdown-body :not(pre) > code) {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 5px;
  border-radius: 3px;
}

:deep(.markdown-body blockquote) {
  border-left: 4px solid #4a5568;
  margin: 0;
  padding-left: 15px;
  color: #ffffff;
}

:deep(.markdown-body img) {
  max-width: 100%;
  border-radius: 6px;
}

.file-attachment {
  margin-top: 10px;
  /* Remove default padding/bg as we handle it inside for non-images */
}

.file-info {
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-size: 12px;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.message-image {
    max-width: 300px;
    max-height: 300px;
    border-radius: 8px;
    cursor: zoom-in;
    transition: transform 0.2s;
}

.message-image:hover {
    transform: scale(1.02);
}

.image-preview-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.9);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: zoom-out;
}

.preview-full-image {
    max-width: 95%;
    max-height: 95%;
    object-fit: contain;
}
</style>
