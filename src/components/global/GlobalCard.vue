<template>
  <div class="global-card" :class="{ 'is-hoverable': hoverable }">
    <div v-if="$slots.header" class="card-header">
      <slot name="header"></slot>
    </div>
    <div class="card-body">
      <slot></slot>
    </div>
    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  hoverable: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.global-card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.is-hoverable:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px 0 rgba(0, 0, 0, 0.15);
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  font-weight: 600;
  font-size: 1.1rem;
}

.card-body {
  padding: 20px;
  flex: 1;
}

.card-footer {
  padding: 16px 20px;
  border-top: 1px solid #eee;
  background-color: #fafafa;
}

/* Dark mode */
:global(.dark-mode) .global-card {
  background-color: #1e1e1e;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.3);
  color: #eee;
}

:global(.dark-mode) .card-header {
  border-bottom-color: #333;
}

:global(.dark-mode) .card-footer {
  border-top-color: #333;
  background-color: #252525;
}
</style>
