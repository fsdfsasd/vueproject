<template>
  <div 
    class="nav-item" 
    :class="{ active: isActive, special: isSpecial }"
    @click="handleClick"
  >
    <span class="nav-icon">{{ icon }}</span>
    <span class="nav-text">{{ text }}</span>
  </div>
</template>

<script>
export default {
  name: 'NavItem',
  props: {
    icon: {
      type: String,
      required: true
    },
    text: {
      type: String,
      required: true
    },
    isActive: {
      type: Boolean,
      default: false
    },
    isSpecial: {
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
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.05s;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  background-color: #4a9eff;
}

.nav-item:hover {
  background-color: #3584e4;
}

.nav-item.active {
  background-color: #ffffff;
  color: #4a9eff;
}

.nav-item.active .nav-icon {
  color: #4a9eff;
}

.nav-item.special {
  background-color: #2563eb;
  color: white;
  margin-top: 12px;
}

.nav-item.special:hover {
  background-color: #1d4ed8;
}

.nav-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
  color: #ffffff;
}

.nav-text {
  flex: 1;
}
</style>