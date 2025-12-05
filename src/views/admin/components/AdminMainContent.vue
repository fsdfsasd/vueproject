<template>
  <div class="admin-main-content">
    <!-- 页面标题区域 -->
    <div class="page-header" v-if="title || $slots.header">
      <slot name="header">
        <h1 class="page-title">{{ title }}</h1>
        <div class="page-description" v-if="description">{{ description }}</div>
      </slot>
    </div>
    
    <!-- 操作按钮区域 -->
    <div class="page-actions" v-if="$slots.actions">
      <slot name="actions"></slot>
    </div>
    
    <!-- 主要内容区域 -->
    <div class="page-content">
      <slot></slot>
    </div>
    
    <!-- 底部区域 -->
    <div class="page-footer" v-if="$slots.footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
// 定义props
defineProps({
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  }
})
</script>

<style scoped>
.admin-main-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-description {
  font-size: 14px;
  color: #606266;
}

.page-actions {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-content {
  flex: 1;
  background-color: #fff;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.page-footer {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-content {
    padding: 16px;
  }
  
  .page-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}
</style>