import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
import { useUserStore } from './stores/userStore'
import { initDatabase } from './utils/localDatabase.js'
import GlobalButton from './components/global/GlobalButton.vue'
import GlobalCard from './components/global/GlobalCard.vue'

// 初始化本地数据库
initDatabase()

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 注册所有Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.component('GlobalButton', GlobalButton)
app.component('GlobalCard', GlobalCard)

app.use(pinia)
app.use(router)
app.use(ElementPlus)

// 初始化用户状态
const userStore = useUserStore()
userStore.initializeUser()

app.mount('#app')
