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
  transition: transform 0.2s;
  min-width: 80px;
}

.category-item:hover {
  transform: translateY(-2px);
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
}

.category-name {
  font-size: 12px;
  color: #374151;
  text-align: center;
}
</style>