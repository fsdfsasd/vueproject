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
  transition: all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  background-color: #4a9eff;
  transform: translateZ(0); /* GPU加速 */
  box-shadow: 0 2px 4px rgba(74, 158, 255, 0.2);
}

.nav-item:hover {
  background-color: #3584e4;
  transform: translateY(-1px) translateZ(0);
  box-shadow: 0 4px 8px rgba(74, 158, 255, 0.3);
}

.nav-item.active {
  background-color: #ffffff;
  color: #4a9eff;
  box-shadow: 0 2px 4px rgba(74, 158, 255, 0.1);
}

.nav-item.active .nav-icon {
  color: #4a9eff;
}

.nav-item.special {
  background-color: #2563eb;
  color: white;
  margin-top: 12px;
  box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
}

.nav-item.special:hover {
  background-color: #1d4ed8;
  transform: translateY(-1px) translateZ(0);
  box-shadow: 0 4px 8px rgba(37, 99, 235, 0.3);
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