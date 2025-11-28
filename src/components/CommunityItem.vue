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
}

.community-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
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
}

.community-name {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
}

.view-btn {
  padding: 4px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background-color: white;
  color: #6b7280;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.05s;
}

.view-btn:hover {
  border-color: #4a9eff;
  color: #4a9eff;
}
</style>