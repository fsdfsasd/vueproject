<template>
  <button 
    class="global-button" 
    :class="[type, size, { 'is-disabled': disabled, 'is-loading': loading }]"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <span v-if="loading" class="spinner"></span>
    <span v-else class="content">
      <slot></slot>
    </span>
  </button>
</template>

<script setup>
defineProps({
  type: {
    type: String,
    default: 'primary', // primary, secondary, danger, ghost
    validator: (value) => ['primary', 'secondary', 'danger', 'ghost'].includes(value)
  },
  size: {
    type: String,
    default: 'medium', // small, medium, large
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const handleClick = (evt) => {
  emit('click', evt)
}
</script>

<style scoped>
.global-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px; /* Assuming rounded corners */
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  outline: none;
  font-family: inherit;
}

/* Types */
.primary {
  background-color: #4CAF50; /* Green */
  color: white;
}
.primary:hover:not(:disabled) {
  background-color: #45a049;
}

.secondary {
  background-color: #2196F3; /* Blue */
  color: white;
}
.secondary:hover:not(:disabled) {
  background-color: #0b7dda;
}

.danger {
  background-color: #f44336; /* Red */
  color: white;
}
.danger:hover:not(:disabled) {
  background-color: #da190b;
}

.ghost {
  background-color: transparent;
  border: 1px solid #ccc;
  color: inherit;
}
.ghost:hover:not(:disabled) {
  background-color: rgba(0, 0, 0, 0.05);
}

/* Sizes */
.small {
  padding: 6px 12px;
  font-size: 0.8rem;
}
.medium {
  padding: 10px 20px;
  font-size: 1rem;
}
.large {
  padding: 14px 28px;
  font-size: 1.2rem;
}

/* States */
.is-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Dark mode support (naive) */
:global(.dark-mode) .global-button.ghost {
  border-color: #555;
  color: #eee;
}
:global(.dark-mode) .global-button.ghost:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.1);
}
</style>
