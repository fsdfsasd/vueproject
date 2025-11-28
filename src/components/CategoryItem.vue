<template>
  <div class="category-item" :class="{ more: isMore }" @click="handleClick">
    <div class="category-icon" :style="{ backgroundColor: backgroundColor }">
      <span>{{ icon }}</span>
    </div>
    <span v-if="!isMore" class="category-name">{{ name }}</span>
  </div>
</template>

<script>
export default {
  name: 'CategoryItem',
  props: {
    icon: {
      type: String,
      required: true
    },
    name: {
      type: String,
      default: ''
    },
    backgroundColor: {
      type: String,
      default: '#4a9eff'
    },
    isMore: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleClick() {
      this.$emit('click');
    }
  }
}
</script>

<style scoped>
.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  cursor: pointer;
  transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1); /* 更流畅的缓动函数 */
  min-width: 80px;
  opacity: 0.85;
  /* Edge浏览器优化 */
  -ms-transform: translateZ(0);
  -webkit-transform: translateZ(0);
  transform: translateZ(0);
  will-change: transform, opacity; /* 提前通知浏览器需要动画的属性 */
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden; /* 优化渲染性能 */
  -webkit-perspective: 1000;
  perspective: 1000;
}

.category-item:hover {
  transform: translateY(-4px) translateZ(0);
  opacity: 1;
  /* Edge浏览器优化 */
  -ms-transform: translateY(-4px) translateZ(0);
  -webkit-transform: translateY(-4px) translateZ(0);
}

.category-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
  background-color: #4a9eff;
  transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1); /* 更流畅的缓动函数 */
  transform: translateZ(0); /* GPU加速 */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.category-item:hover .category-icon {
  transform: scale(1.05) translateZ(0);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.category-name {
  font-size: 12px;
  color: #374151;
  text-align: center;
  transition: color 0.15s cubic-bezier(0.34, 1.56, 0.64, 1); /* 更流畅的缓动函数 */
}

.category-item:hover .category-name {
  color: #4a9eff;
}
</style>