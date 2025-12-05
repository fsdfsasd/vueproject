<template>
  <div class="admin-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <!-- 侧边栏 -->
    <AdminSidebar
      :collapsed="sidebarCollapsed"
      @toggle="toggleSidebar"
      @menu-click="handleMenuClick"
    />
    
    <!-- 主内容区 -->
    <div class="admin-main">
      <!-- 顶部操作栏 -->
      <AdminHeader
        :collapsed="sidebarCollapsed"
        @toggle-sidebar="toggleSidebar"
        @user-menu-click="handleUserMenuClick"
      />
      
      <!-- 面包屑导航 -->
      <div class="breadcrumb-container">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item 
            v-for="item in breadcrumbItems" 
            :key="item.path"
            :to="item.path"
          >
            {{ item.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      
      <!-- 主内容区域 -->
      <div class="admin-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <keep-alive :include="cachedViews">
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import AdminSidebar from './components/AdminSidebar.vue'
import AdminHeader from './components/AdminHeader.vue'

// 状态管理
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 侧边栏折叠状态
const sidebarCollapsed = ref(false)

// 缓存的视图组件
const cachedViews = ref(['Dashboard', 'UserManagement', 'OrderManagement', 'GameManagement'])

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
  // 保存折叠状态到本地存储
  localStorage.setItem('adminSidebarCollapsed', sidebarCollapsed.value.toString())
}

// 处理菜单点击
const handleMenuClick = (menu) => {
  if (menu.path) {
    router.push(menu.path)
  }
}

// 处理用户菜单点击
const handleUserMenuClick = (command) => {
  if (command === 'logout') {
    // 退出登录
    userStore.logout()
    router.push('/auth')
  } else if (command === 'profile') {
    // 跳转到个人中心
    router.push('/profile')
  }
}

// 面包屑导航数据
const breadcrumbItems = computed(() => {
  const items = []
  const pathArray = route.path.split('/').filter(item => item)
  
  // 如果路径以admin开头，添加后台管理首页
  if (pathArray[0] === 'admin') {
    items.push({ path: '/admin', title: '后台管理' })
    
    // 根据路由元信息生成面包屑
    if (route.meta.title) {
      items.push({ path: route.path, title: route.meta.title })
    }
  }
  
  return items
})

// 监听路由变化
watch(
  () => route.path,
  () => {
    // 可以在这里添加路由变化的处理逻辑
  }
)

// 组件挂载时恢复侧边栏状态
onMounted(() => {
  const savedState = localStorage.getItem('adminSidebarCollapsed')
  if (savedState !== null) {
    sidebarCollapsed.value = savedState === 'true'
  }
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  background-color: #f5f5f5;
}

.admin-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: margin-left 0.3s ease;
}

.breadcrumb-container {
  padding: 16px 24px;
  background-color: #fff;
  border-bottom: 1px solid #e8e8e8;
}

.admin-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #f5f5f5;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-content {
    padding: 16px;
  }
  
  .breadcrumb-container {
    padding: 12px 16px;
  }
}
</style>