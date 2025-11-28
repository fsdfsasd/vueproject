<template>
  <div class="community-item">
    <div class="community-info" @click="handleCommunityClick">
      <div class="community-icon" :style="{ backgroundColor: backgroundColor }">
        <span>{{ icon }}</span>
      </div>
      <span class="community-name">{{ name }}</span>
    </div>
    <button class="view-btn" @click="handleViewClick">查看</button>
  </div>
</template>

<script>
export default {
  name: 'CommunityItem',
  props: {
    icon: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    backgroundColor: {
      type: String,
      default: '#4a9eff'
    }
  },
  methods: {
    handleCommunityClick() {
      this.$emit('community-click');
    },
    handleViewClick() {
      this.$emit('view-click');
    }
  }
}
</script>

<style scoped>
.community-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
  /* Edge浏览器优化 */
  -ms-transform: translateZ(0);
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
  will-change: transform; /* GPU加速 */
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden; /* 优化渲染性能 */
  -webkit-perspective: 1000;
  perspective: 1000;
}

.community-item:hover {
  transform: translateX(4px) translateZ(0);
  /* Edge浏览器优化 */
  -ms-transform: translateX(4px) translateZ(0);
  -webkit-transform: translateX(4px) translateZ(0);
}

.community-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.community-info:hover .community-name {
  color: #4a9eff;
}

.community-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
  background-color: #4a9eff;
  transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform: translateZ(0); /* GPU加速 */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.community-item:hover .community-icon {
  transform: scale(1.05) translateZ(0);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.community-name {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
  transition: color 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.view-btn {
  padding: 4px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background-color: white;
  color: #6b7280;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform: translateZ(0); /* GPU加速 */
}

.view-btn:hover {
  border-color: #4a9eff;
  color: #4a9eff;
  background-color: #eff6ff;
  transform: translateY(-1px) translateZ(0);
}
</style>