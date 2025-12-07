import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  // Initialize from localStorage or default to 'light'
  const isDark = ref(localStorage.getItem('theme') === 'dark')

  const toggleTheme = () => {
    isDark.value = !isDark.value
  }

  // Watch for changes and update localStorage and document class
  watch(isDark, (newValue) => {
    const theme = newValue ? 'dark' : 'light'
    localStorage.setItem('theme', theme)
    if (newValue) {
      document.documentElement.classList.add('dark-mode')
    } else {
      document.documentElement.classList.remove('dark-mode')
    }
  }, { immediate: true })

  return {
    isDark,
    toggleTheme
  }
})
