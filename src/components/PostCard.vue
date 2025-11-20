<template>
  <div class="post-card">
    <div class="post-header">
      <div class="user-info">
        <div class="avatar" :style="{ backgroundColor: post.user.avatarBg }">{{ post.user.avatarEmoji }}</div>
        <div class="user-details">
          <div class="username">{{ post.user.name }}</div>
          <div class="user-badge">{{ post.user.badge }}</div>
        </div>
      </div>
      <div class="post-actions">
        <button class="more-btn">...</button>
      </div>
    </div>
    
    <div class="post-content">
      <p class="post-text">{{ post.content.text }}</p>
      <div class="post-image">
        <div 
          class="content-image-placeholder" 
          :style="{ 
            height: post.content.imageHeight, 
            backgroundColor: post.content.imageBg,
            color: post.content.imageColor
          }"
        >
          {{ post.content.imageEmoji }}
        </div>
      </div>
    </div>
    
    <div class="post-footer">
      <div class="post-actions-bar">
        <button class="action-btn like">
          <span class="action-icon">👍</span>
          <span class="action-text">{{ post.stats.likes }}</span>
        </button>
        <button class="action-btn comment">
          <span class="action-icon">💬</span>
          <span class="action-text">{{ post.stats.comments }}</span>
        </button>
        <button class="action-btn share">
          <span class="action-icon">🔗</span>
          <span class="action-text">分享</span>
        </button>
        <button class="action-btn collect">
          <span class="action-icon">⭐</span>
          <span class="action-text">收藏</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PostCard',
  props: {
    post: {
      type: Object,
      required: true
    }
  }
}
</script>

<style scoped>
.post-card {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
}

.post-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: white;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.username {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.user-badge {
  font-size: 12px;
  color: #4a9eff;
  background-color: #eff6ff;
  padding: 2px 6px;
  border-radius: 4px;
}

.more-btn {
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
}

.more-btn:hover {
  color: #6b7280;
}

/* 帖子内容 */
.post-content {
  margin-bottom: 16px;
}

.post-text {
  font-size: 14px;
  line-height: 1.5;
  color: #374151;
  margin-bottom: 12px;
}

.post-image {
  border-radius: 8px;
  overflow: hidden;
}

.content-image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

/* 帖子操作栏 */
.post-footer {
  margin-top: 12px;
}

.post-actions-bar {
  display: flex;
  gap: 24px;
  padding-top: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #6b7280;
  font-size: 14px;
  cursor: pointer;
  padding: 6px 0;
  transition: color 0.2s;
}

.action-btn:hover {
  color: #4a9eff;
}

.action-icon {
  font-size: 16px;
}
</style>