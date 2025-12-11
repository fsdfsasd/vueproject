<template>
  <div class="history-panel">
    <div class="panel-header">
      <h3>会话历史</h3>
      <button @click="createSession" class="new-chat-btn" title="新建会话">+</button>
    </div>
    <div class="session-list">
      <div 
        v-for="session in sessions" 
        :key="session.id" 
        class="session-item"
        :class="{ active: activeSessionId === session.id }"
        @click="switchSession(session.id)"
      >
        <span class="session-title">{{ session.title }}</span>
        <button 
          class="delete-btn" 
          @click.stop="deleteSession(session.id)"
          title="删除会话"
        >×</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useChatStore } from '../../stores/chat'
import { storeToRefs } from 'pinia'

const chatStore = useChatStore()
const { sessions, activeSessionId } = storeToRefs(chatStore)

const createSession = () => {
  chatStore.createSession()
}

const switchSession = (id) => {
  chatStore.switchSession(id)
}

const deleteSession = (id) => {
  if (confirm('确定要删除这个会话吗？')) {
    chatStore.deleteSession(id)
  }
}
</script>

<style scoped>
.history-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: rgba(20, 20, 30, 0.95);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  width: 200px;
}

.panel-header {
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  color: #ffffff;
}

.new-chat-btn {
  background: #4299e1;
  border: none;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  transition: background 0.2s;
}

.new-chat-btn:hover {
  background: #3182ce;
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.session-item {
  padding: 10px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
}

.session-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.session-item.active {
  background: rgba(66, 153, 225, 0.2);
  border-left: 3px solid #4299e1;
}

.session-title {
  font-size: 14px;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 140px;
}

.delete-btn {
  background: transparent;
  border: none;
  color: #ffffff;
  cursor: pointer;
  font-size: 16px;
  padding: 0 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.session-item:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  color: #e53e3e;
}
</style>
