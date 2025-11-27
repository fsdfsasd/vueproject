<template>
  <div class="chat-view">
    <header class="page-header">
      <h1>AI聊天对话框演示</h1>
      <p>这是一个功能完整的AI聊天对话框组件演示页面</p>
    </header>
    
    <div class="demo-content">
      <div class="feature-list">
        <h2>功能特性</h2>
        <ul>
          <li>✅ 实时聊天交互</li>
          <li>✅ AI智能回复</li>
          <li>✅ 最小化/展开功能</li>
          <li>✅ 消息历史记录</li>
          <li>✅ 输入状态指示</li>
          <li>✅ 响应式设计</li>
          <li>✅ 美观的UI界面</li>
        </ul>
      </div>
      
      <div class="usage-info">
        <h3>使用说明</h3>
        <ol>
          <li>点击对话框标题栏可以最小化/展开聊天窗口</li>
          <li>在输入框中输入消息，按回车或点击发送按钮</li>
          <li>AI会智能回复您的问题（支持中文）</li>
          <li>支持连续对话，保持对话上下文</li>
          <li>在移动设备上自动调整为全屏宽度</li>
        </ol>
      </div>
    </div>
    
    <!-- AI聊天对话框组件 -->
    <AIChatDialog />
  </div>
</template>

<script setup>
import AIChatDialog from '@/components/AIChatDialog.vue'
</script>

<style scoped>
.chat-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
  position: relative;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
  color: #333;
}

.page-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1.1rem;
  color: #666;
  max-width: 600px;
  margin: 0 auto;
}

.demo-content {
  max-width: 800px;
  margin: 0 auto 40px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.feature-list,
.usage-info {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.feature-list h2,
.usage-info h3 {
  color: #333;
  margin-bottom: 20px;
  font-size: 1.3rem;
  font-weight: 600;
}

.feature-list ul {
  list-style: none;
  padding: 0;
}

.feature-list li {
  padding: 8px 0;
  font-size: 1rem;
  color: #555;
}

.usage-info ol {
  padding-left: 20px;
}

.usage-info li {
  padding: 8px 0;
  font-size: 0.95rem;
  color: #555;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .demo-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
  
  .feature-list,
  .usage-info {
    padding: 20px;
  }
}

/* AI聊天对话框容器 */
.ai-chat-dialog {
  position: relative;
  z-index: 10;
}
</style>