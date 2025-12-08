<template>
  <div class="admin-sidebar" :class="{ 'collapsed': collapsed }">
    <!-- Logo区域 -->
    <div class="sidebar-logo">
      <img src="/logo.svg" alt="Logo" class="logo-image" v-if="!collapsed">
      <img src="/logo-mini.svg" alt="Logo" class="logo-mini" v-else>
      <h1 v-if="!collapsed">游戏论坛管理</h1>
    </div>
    
    <!-- 折叠按钮 -->
    <div class="sidebar-toggle" @click="$emit('toggle')">
      <el-icon>
        <Expand v-if="collapsed" />
        <Fold v-else />
      </el-icon>
    </div>
    
    <!-- 菜单区域 -->
    <el-menu
      :default-active="activeMenu"
      class="sidebar-menu"
      :collapse="collapsed"
      :unique-opened="true"
      router
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
    >
      <template v-for="menu in menuItems" :key="menu.path">
        <!-- 有子菜单的情况 -->
        <el-sub-menu v-if="menu.children && menu.children.length > 0" :index="menu.path">
          <template #title>
            <el-icon>
              <component :is="menu.icon" />
            </el-icon>
            <span>{{ menu.title }}</span>
          </template>
          
          <el-menu-item
            v-for="child in menu.children"
            :key="child.path"
            :index="child.path"
            @click="handleMenuClick(child)"
          >
            <el-icon>
              <component :is="child.icon" />
            </el-icon>
            <span>{{ child.title }}</span>
          </el-menu-item>
        </el-sub-menu>
        
        <!-- 无子菜单的情况 -->
        <el-menu-item v-else :index="menu.path" @click="handleMenuClick(menu)">
          <el-icon>
            <component :is="menu.icon" />
          </el-icon>
          <span>{{ menu.title }}</span>
        </el-menu-item>
      </template>
    </el-menu>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import {
  Expand,
  Fold,
  Monitor,
  User,
  ShoppingCart,
  Trophy,
  Document,
  Setting,
  DataAnalysis,
  ChatDotRound,
  Bell,
  Lock
} from '@element-plus/icons-vue'

// 定义props
const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
})

// 定义emits
const emit = defineEmits(['toggle', 'menuClick'])

// 路由和用户状态
const route = useRoute()
const userStore = useUserStore()

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 根据用户角色生成菜单
const menuItems = computed(() => {
  const userRole = userStore.user?.role || 'user'
  
  // 1. 仪表盘 (所有后台人员可见)
  const dashboardMenu = {
    path: '/admin/dashboard',
    title: '仪表盘',
    icon: Monitor
  }

  // 2. 内容管理 (运营及以上可见)
  const contentMenu = {
    path: '/admin/content',
    title: '内容管理',
    icon: Document,
    children: [
      {
        path: '/admin/content/posts',
        title: '帖子管理',
        icon: Document
      },
      {
        path: '/admin/content/comments',
        title: '评论管理',
        icon: ChatDotRound
      }
    ]
  }

  // 3. 业务管理 (普通管理员及以上可见)
  const businessMenus = [
    {
      path: '/admin/users',
      title: '用户管理',
      icon: User,
      children: [
        {
          path: '/admin/users/list',
          title: '用户列表',
          icon: User
        },
        {
          path: '/admin/users/roles',
          title: '角色管理',
          icon: Lock
        }
      ]
    },
    {
      path: '/admin/orders',
      title: '订单管理',
      icon: ShoppingCart,
      children: [
        {
          path: '/admin/orders/list',
          title: '订单列表',
          icon: Document
        },
        {
          path: '/admin/orders/refund',
          title: '退款管理',
          icon: ShoppingCart
        }
      ]
    },
    {
      path: '/admin/games',
      title: '游戏管理',
      icon: Trophy,
      children: [
        {
          path: '/admin/games/list',
          title: '游戏列表',
          icon: Trophy
        },
        {
          path: '/admin/games/categories',
          title: '游戏分类',
          icon: Document
        }
      ]
    }
  ]

  // 4. 数据分析 (普通管理员及以上可见)
  const analyticsMenu = {
    path: '/admin/analytics',
    title: '数据分析',
    icon: DataAnalysis
  }
  
  // 5. 系统设置 (仅超级管理员可见)
  const systemMenu = {
    path: '/admin/system',
    title: '系统设置',
    icon: Setting,
    children: [
      {
        path: '/admin/system/notification',
        title: '通知管理',
        icon: Bell
      },
      {
        path: '/admin/system/config',
        title: '系统配置',
        icon: Setting
      }
    ]
  }
  
  // 根据用户角色返回菜单
  if (userRole === 'super_admin') {
    return [dashboardMenu, ...businessMenus, contentMenu, analyticsMenu, systemMenu]
  } else if (userRole === 'admin') {
    return [dashboardMenu, ...businessMenus, contentMenu, analyticsMenu]
  } else if (userRole === 'operator') {
    return [dashboardMenu, contentMenu]
  } else {
    // 普通用户或未登录用户
    return []
  }
})

// 处理菜单点击
const handleMenuClick = (menu) => {
  emit('menuClick', menu)
}

// 监听路由变化，更新激活菜单
watch(
  () => route.path,
  (newPath) => {
    // 可以在这里添加路由变化的处理逻辑
    console.log('当前路由:', newPath)
  }
)
</script>

<style scoped>
.admin-sidebar {
  position: relative;
  width: 250px;
  height: 100vh;
  background-color: #304156;
  transition: width 0.3s ease;
  overflow: hidden;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.admin-sidebar.collapsed {
  width: 64px;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  padding: 0 20px;
  background-color: #263445;
  overflow: hidden;
}

.logo-image, .logo-mini {
  height: 32px;
  margin-right: 12px;
}

.sidebar-logo h1 {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  white-space: nowrap;
}

.sidebar-toggle {
  position: absolute;
  top: 70px;
  right: -15px;
  width: 30px;
  height: 30px;
  background-color: #409EFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #fff;
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.sidebar-toggle:hover {
  background-color: #66b1ff;
  transform: scale(1.1);
}

.sidebar-menu {
  border-right: none;
  height: calc(100vh - 60px);
  overflow-y: auto;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 250px;
}

/* 自定义滚动条 */
.sidebar-menu::-webkit-scrollbar {
  width: 6px;
}

.sidebar-menu::-webkit-scrollbar-track {
  background: #263445;
}

.sidebar-menu::-webkit-scrollbar-thumb {
  background: #4a5d7a;
  border-radius: 3px;
}

.sidebar-menu::-webkit-scrollbar-thumb:hover {
  background: #5a6d8a;
}

/* 菜单项样式调整 */
:deep(.el-menu-item), 
:deep(.el-sub-menu__title) {
  height: 50px;
  line-height: 50px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

:deep(.el-menu-item:hover), 
:deep(.el-sub-menu__title:hover) {
  background-color: #263445 !important;
}

:deep(.el-menu-item.is-active) {
  background-color: #409EFF !important;
}

:deep(.el-sub-menu .el-menu-item) {
  background-color: #263445 !important;
  min-width: 0;
}

:deep(.el-sub-menu .el-menu-item:hover) {
  background-color: #1f2a3a !important;
}

:deep(.el-sub-menu .el-menu-item.is-active) {
  background-color: #409EFF !important;
}

/* 折叠状态下的样式调整 */
.admin-sidebar.collapsed .sidebar-logo {
  padding: 0;
}

.admin-sidebar.collapsed .logo-image {
  margin-right: 0;
}

.admin-sidebar.collapsed .sidebar-toggle {
  right: -15px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-sidebar {
    position: fixed;
    z-index: 1000;
  }
  
  .admin-sidebar.collapsed {
    transform: translateX(-100%);
    width: 0;
  }
}
</style>