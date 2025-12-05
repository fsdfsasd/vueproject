<template>
  <div class="permission-management">
    <div class="page-header">
      <h1>权限管理</h1>
      <p>管理系统角色和权限分配</p>
    </div>
    
    <div class="tabs-container">
      <div class="tabs">
        <button 
          class="tab" 
          :class="{ active: currentTab === 'roles' }"
          @click="currentTab = 'roles'"
        >
          角色管理
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'permissions' }"
          @click="currentTab = 'permissions'"
        >
          权限设置
        </button>
        <button 
          class="tab" 
          :class="{ active: currentTab === 'assignments' }"
          @click="currentTab = 'assignments'"
        >
          权限分配
        </button>
      </div>
    </div>
    
    <!-- 角色管理 -->
    <div v-if="currentTab === 'roles'" class="tab-content">
      <div class="actions-bar">
        <button class="btn btn-primary" @click="showAddRoleModal = true">
          <i class="icon-plus"></i> 添加角色
        </button>
        <div class="search-box">
          <input 
            type="text" 
            placeholder="搜索角色..." 
            v-model="roleSearchQuery"
          >
          <i class="icon-search"></i>
        </div>
      </div>
      
      <div class="roles-list">
        <div 
          v-for="role in filteredRoles" 
          :key="role.id" 
          class="role-item"
        >
          <div class="role-info">
            <h3>{{ role.name }}</h3>
            <p>{{ role.description }}</p>
            <div class="role-meta">
              <span class="user-count">{{ role.userCount }} 用户</span>
              <span class="permission-count">{{ role.permissions.length }} 权限</span>
              <span v-if="role.isSystem" class="system-badge">系统角色</span>
            </div>
          </div>
          <div class="role-actions">
            <button 
              class="btn btn-secondary btn-sm" 
              @click="editRole(role)"
            >
              编辑
            </button>
            <button 
              v-if="!role.isSystem" 
              class="btn btn-danger btn-sm" 
              @click="deleteRole(role)"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 权限设置 -->
    <div v-if="currentTab === 'permissions'" class="tab-content">
      <div class="actions-bar">
        <button class="btn btn-primary" @click="showAddPermissionModal = true">
          <i class="icon-plus"></i> 添加权限
        </button>
        <div class="search-box">
          <input 
            type="text" 
            placeholder="搜索权限..." 
            v-model="permissionSearchQuery"
          >
          <i class="icon-search"></i>
        </div>
      </div>
      
      <div class="permissions-list">
        <div 
          v-for="permission in filteredPermissions" 
          :key="permission.id" 
          class="permission-item"
        >
          <div class="permission-info">
            <h3>{{ permission.name }}</h3>
            <p>{{ permission.description }}</p>
            <div class="permission-meta">
              <span class="permission-code">代码: {{ permission.code }}</span>
              <span class="module">模块: {{ permission.module }}</span>
              <span v-if="permission.isSystem" class="system-badge">系统权限</span>
            </div>
          </div>
          <div class="permission-actions">
            <button 
              class="btn btn-secondary btn-sm" 
              @click="editPermission(permission)"
            >
              编辑
            </button>
            <button 
              v-if="!permission.isSystem" 
              class="btn btn-danger btn-sm" 
              @click="deletePermission(permission)"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 权限分配 -->
    <div v-if="currentTab === 'assignments'" class="tab-content">
      <div class="actions-bar">
        <button class="btn btn-primary" @click="showAssignPermissionModal = true">
          <i class="icon-plus"></i> 分配权限
        </button>
        <div class="search-box">
          <input 
            type="text" 
            placeholder="搜索用户..." 
            v-model="userSearchQuery"
          >
          <i class="icon-search"></i>
        </div>
      </div>
      
      <div class="users-list">
        <div 
          v-for="user in filteredUsers" 
          :key="user.id" 
          class="user-item"
        >
          <div class="user-info">
            <div class="user-avatar">
              <img :src="user.avatar" :alt="user.name">
            </div>
            <div class="user-details">
              <h3>{{ user.name }}</h3>
              <p>{{ user.email }}</p>
              <div class="user-roles">
                <span 
                  v-for="role in user.roles" 
                  :key="role.id" 
                  class="role-badge"
                >
                  {{ role.name }}
                </span>
              </div>
            </div>
          </div>
          <div class="user-actions">
            <button 
              class="btn btn-secondary btn-sm" 
              @click="editUserPermissions(user)"
            >
              编辑权限
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 添加/编辑角色模态框 -->
    <div v-if="showAddRoleModal || editingRole" class="modal-overlay" @click="closeRoleModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingRole ? '编辑角色' : '添加角色' }}</h2>
          <button class="close-btn" @click="closeRoleModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="roleName">角色名称</label>
            <input 
              type="text" 
              id="roleName" 
              v-model="roleForm.name"
              placeholder="请输入角色名称"
            >
          </div>
          <div class="form-group">
            <label for="roleDescription">角色描述</label>
            <textarea 
              id="roleDescription" 
              v-model="roleForm.description"
              placeholder="请输入角色描述"
              rows="3"
            ></textarea>
          </div>
          <div class="form-group">
            <label>角色权限</label>
            <div class="permissions-checkboxes">
              <div 
                v-for="permission in permissions" 
                :key="permission.id" 
                class="checkbox-item"
              >
                <input 
                  type="checkbox" 
                  :id="`permission-${permission.id}`"
                  :value="permission.id"
                  v-model="roleForm.permissions"
                >
                <label :for="`permission-${permission.id}`">
                  {{ permission.name }} ({{ permission.code }})
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeRoleModal">取消</button>
          <button class="btn btn-primary" @click="saveRole">
            {{ editingRole ? '更新' : '添加' }}
          </button>
        </div>
      </div>
    </div>
    
    <!-- 添加/编辑权限模态框 -->
    <div v-if="showAddPermissionModal || editingPermission" class="modal-overlay" @click="closePermissionModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingPermission ? '编辑权限' : '添加权限' }}</h2>
          <button class="close-btn" @click="closePermissionModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="permissionName">权限名称</label>
            <input 
              type="text" 
              id="permissionName" 
              v-model="permissionForm.name"
              placeholder="请输入权限名称"
            >
          </div>
          <div class="form-group">
            <label for="permissionCode">权限代码</label>
            <input 
              type="text" 
              id="permissionCode" 
              v-model="permissionForm.code"
              placeholder="请输入权限代码"
            >
          </div>
          <div class="form-group">
            <label for="permissionModule">所属模块</label>
            <select id="permissionModule" v-model="permissionForm.module">
              <option value="">请选择模块</option>
              <option value="user">用户管理</option>
              <option value="content">内容管理</option>
              <option value="system">系统管理</option>
              <option value="forum">论坛管理</option>
              <option value="game">游戏管理</option>
            </select>
          </div>
          <div class="form-group">
            <label for="permissionDescription">权限描述</label>
            <textarea 
              id="permissionDescription" 
              v-model="permissionForm.description"
              placeholder="请输入权限描述"
              rows="3"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closePermissionModal">取消</button>
          <button class="btn btn-primary" @click="savePermission">
            {{ editingPermission ? '更新' : '添加' }}
          </button>
        </div>
      </div>
    </div>
    
    <!-- 分配权限模态框 -->
    <div v-if="showAssignPermissionModal" class="modal-overlay" @click="closeAssignPermissionModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>分配权限</h2>
          <button class="close-btn" @click="closeAssignPermissionModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="assignUser">选择用户</label>
            <select id="assignUser" v-model="assignForm.userId">
              <option value="">请选择用户</option>
              <option 
                v-for="user in users" 
                :key="user.id" 
                :value="user.id"
              >
                {{ user.name }} ({{ user.email }})
              </option>
            </select>
          </div>
          <div class="form-group">
            <label>分配角色</label>
            <div class="roles-checkboxes">
              <div 
                v-for="role in roles" 
                :key="role.id" 
                class="checkbox-item"
              >
                <input 
                  type="checkbox" 
                  :id="`role-${role.id}`"
                  :value="role.id"
                  v-model="assignForm.roleIds"
                >
                <label :for="`role-${role.id}`">
                  {{ role.name }}
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeAssignPermissionModal">取消</button>
          <button class="btn btn-primary" @click="assignPermissions">分配</button>
        </div>
      </div>
    </div>
    
    <!-- 编辑用户权限模态框 -->
    <div v-if="editingUser" class="modal-overlay" @click="closeUserPermissionModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>编辑用户权限</h2>
          <button class="close-btn" @click="closeUserPermissionModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="user-info-header">
            <div class="user-avatar">
              <img :src="editingUser.avatar" :alt="editingUser.name">
            </div>
            <div class="user-details">
              <h3>{{ editingUser.name }}</h3>
              <p>{{ editingUser.email }}</p>
            </div>
          </div>
          <div class="form-group">
            <label>用户角色</label>
            <div class="roles-checkboxes">
              <div 
                v-for="role in roles" 
                :key="role.id" 
                class="checkbox-item"
              >
                <input 
                  type="checkbox" 
                  :id="`user-role-${role.id}`"
                  :value="role.id"
                  v-model="userPermissionForm.roleIds"
                >
                <label :for="`user-role-${role.id}`">
                  {{ role.name }}
                </label>
              </div>
            </div>
          </div>
          <div class="form-group">
            <label>直接权限</label>
            <div class="permissions-checkboxes">
              <div 
                v-for="permission in permissions" 
                :key="permission.id" 
                class="checkbox-item"
              >
                <input 
                  type="checkbox" 
                  :id="`user-permission-${permission.id}`"
                  :value="permission.id"
                  v-model="userPermissionForm.permissionIds"
                >
                <label :for="`user-permission-${permission.id}`">
                  {{ permission.name }} ({{ permission.code }})
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeUserPermissionModal">取消</button>
          <button class="btn btn-primary" @click="saveUserPermissions">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'

export default {
  name: 'PermissionManagement',
  setup() {
    // 数据
    const currentTab = ref('roles')
    const roles = ref([])
    const permissions = ref([])
    const users = ref([])
    const roleSearchQuery = ref('')
    const permissionSearchQuery = ref('')
    const userSearchQuery = ref('')
    
    // 模态框状态
    const showAddRoleModal = ref(false)
    const showAddPermissionModal = ref(false)
    const showAssignPermissionModal = ref(false)
    const editingRole = ref(null)
    const editingPermission = ref(null)
    const editingUser = ref(null)
    
    // 表单数据
    const roleForm = reactive({
      name: '',
      description: '',
      permissions: []
    })
    
    const permissionForm = reactive({
      name: '',
      code: '',
      module: '',
      description: ''
    })
    
    const assignForm = reactive({
      userId: '',
      roleIds: []
    })
    
    const userPermissionForm = reactive({
      roleIds: [],
      permissionIds: []
    })
    
    // 计算属性
    const filteredRoles = computed(() => {
      if (!roleSearchQuery.value) return roles.value
      return roles.value.filter(role => 
        role.name.toLowerCase().includes(roleSearchQuery.value.toLowerCase()) ||
        role.description.toLowerCase().includes(roleSearchQuery.value.toLowerCase())
      )
    })
    
    const filteredPermissions = computed(() => {
      if (!permissionSearchQuery.value) return permissions.value
      return permissions.value.filter(permission => 
        permission.name.toLowerCase().includes(permissionSearchQuery.value.toLowerCase()) ||
        permission.code.toLowerCase().includes(permissionSearchQuery.value.toLowerCase()) ||
        permission.description.toLowerCase().includes(permissionSearchQuery.value.toLowerCase())
      )
    })
    
    const filteredUsers = computed(() => {
      if (!userSearchQuery.value) return users.value
      return users.value.filter(user => 
        user.name.toLowerCase().includes(userSearchQuery.value.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearchQuery.value.toLowerCase())
      )
    })
    
    // 方法
    const fetchRoles = () => {
      // 模拟从API获取角色数据
      roles.value = [
        {
          id: 1,
          name: '超级管理员',
          description: '拥有系统所有权限',
          isSystem: true,
          userCount: 1,
          permissions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        },
        {
          id: 2,
          name: '管理员',
          description: '拥有大部分管理权限，但不能管理系统设置',
          isSystem: true,
          userCount: 5,
          permissions: [1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          id: 3,
          name: '版主',
          description: '可以管理论坛内容和用户',
          isSystem: false,
          userCount: 12,
          permissions: [1, 2, 3, 4]
        },
        {
          id: 4,
          name: 'VIP用户',
          description: '拥有一些特殊权限',
          isSystem: false,
          userCount: 50,
          permissions: [9]
        }
      ]
    }
    
    const fetchPermissions = () => {
      // 模拟从API获取权限数据
      permissions.value = [
        { id: 1, name: '用户查看', code: 'user.view', module: 'user', description: '查看用户信息', isSystem: true },
        { id: 2, name: '用户编辑', code: 'user.edit', module: 'user', description: '编辑用户信息', isSystem: true },
        { id: 3, name: '用户删除', code: 'user.delete', module: 'user', description: '删除用户', isSystem: true },
        { id: 4, name: '内容审核', code: 'content.moderate', module: 'content', description: '审核内容', isSystem: true },
        { id: 5, name: '内容删除', code: 'content.delete', module: 'content', description: '删除内容', isSystem: true },
        { id: 6, name: '论坛管理', code: 'forum.manage', module: 'forum', description: '管理论坛', isSystem: true },
        { id: 7, name: '游戏管理', code: 'game.manage', module: 'game', description: '管理游戏', isSystem: true },
        { id: 8, name: '数据分析', code: 'analytics.view', module: 'system', description: '查看数据分析', isSystem: true },
        { id: 9, name: 'VIP特权', code: 'vip.access', module: 'user', description: 'VIP用户特权', isSystem: false },
        { id: 10, name: '系统设置', code: 'system.settings', module: 'system', description: '修改系统设置', isSystem: true },
        { id: 11, name: '权限管理', code: 'permission.manage', module: 'system', description: '管理权限和角色', isSystem: true },
        { id: 12, name: '日志查看', code: 'log.view', module: 'system', description: '查看系统日志', isSystem: true }
      ]
    }
    
    const fetchUsers = () => {
      // 模拟从API获取用户数据
      users.value = [
        {
          id: 1,
          name: '超级管理员',
          email: 'admin@example.com',
          avatar: 'https://picsum.photos/seed/admin/40/40.jpg',
          roles: [
            { id: 1, name: '超级管理员' }
          ]
        },
        {
          id: 2,
          name: '张三',
          email: 'zhangsan@example.com',
          avatar: 'https://picsum.photos/seed/user2/40/40.jpg',
          roles: [
            { id: 2, name: '管理员' }
          ]
        },
        {
          id: 3,
          name: '李四',
          email: 'lisi@example.com',
          avatar: 'https://picsum.photos/seed/user3/40/40.jpg',
          roles: [
            { id: 3, name: '版主' }
          ]
        },
        {
          id: 4,
          name: '王五',
          email: 'wangwu@example.com',
          avatar: 'https://picsum.photos/seed/user4/40/40.jpg',
          roles: [
            { id: 4, name: 'VIP用户' }
          ]
        },
        {
          id: 5,
          name: '赵六',
          email: 'zhaoliu@example.com',
          avatar: 'https://picsum.photos/seed/user5/40/40.jpg',
          roles: [
            { id: 3, name: '版主' },
            { id: 4, name: 'VIP用户' }
          ]
        }
      ]
    }
    
    const editRole = (role) => {
      editingRole.value = role
      roleForm.name = role.name
      roleForm.description = role.description
      roleForm.permissions = [...role.permissions]
    }
    
    const closeRoleModal = () => {
      showAddRoleModal.value = false
      editingRole.value = null
      roleForm.name = ''
      roleForm.description = ''
      roleForm.permissions = []
    }
    
    const saveRole = () => {
      if (editingRole.value) {
        // 更新角色
        const index = roles.value.findIndex(r => r.id === editingRole.value.id)
        if (index !== -1) {
          roles.value[index] = {
            ...roles.value[index],
            name: roleForm.name,
            description: roleForm.description,
            permissions: roleForm.permissions
          }
        }
      } else {
        // 添加新角色
        const newRole = {
          id: roles.value.length + 1,
          name: roleForm.name,
          description: roleForm.description,
          isSystem: false,
          userCount: 0,
          permissions: roleForm.permissions
        }
        roles.value.push(newRole)
      }
      closeRoleModal()
    }
    
    const deleteRole = (role) => {
      if (confirm(`确定要删除角色 "${role.name}" 吗？此操作不可撤销。`)) {
        roles.value = roles.value.filter(r => r.id !== role.id)
      }
    }
    
    const editPermission = (permission) => {
      editingPermission.value = permission
      permissionForm.name = permission.name
      permissionForm.code = permission.code
      permissionForm.module = permission.module
      permissionForm.description = permission.description
    }
    
    const closePermissionModal = () => {
      showAddPermissionModal.value = false
      editingPermission.value = null
      permissionForm.name = ''
      permissionForm.code = ''
      permissionForm.module = ''
      permissionForm.description = ''
    }
    
    const savePermission = () => {
      if (editingPermission.value) {
        // 更新权限
        const index = permissions.value.findIndex(p => p.id === editingPermission.value.id)
        if (index !== -1) {
          permissions.value[index] = {
            ...permissions.value[index],
            name: permissionForm.name,
            code: permissionForm.code,
            module: permissionForm.module,
            description: permissionForm.description
          }
        }
      } else {
        // 添加新权限
        const newPermission = {
          id: permissions.value.length + 1,
          name: permissionForm.name,
          code: permissionForm.code,
          module: permissionForm.module,
          description: permissionForm.description,
          isSystem: false
        }
        permissions.value.push(newPermission)
      }
      closePermissionModal()
    }
    
    const deletePermission = (permission) => {
      if (confirm(`确定要删除权限 "${permission.name}" 吗？此操作不可撤销。`)) {
        permissions.value = permissions.value.filter(p => p.id !== permission.id)
      }
    }
    
    const closeAssignPermissionModal = () => {
      showAssignPermissionModal.value = false
      assignForm.userId = ''
      assignForm.roleIds = []
    }
    
    const assignPermissions = () => {
      if (!assignForm.userId) {
        alert('请选择用户')
        return
      }
      
      if (assignForm.roleIds.length === 0) {
        alert('请至少选择一个角色')
        return
      }
      
      // 更新用户角色
      const userIndex = users.value.findIndex(u => u.id === parseInt(assignForm.userId))
      if (userIndex !== -1) {
        const selectedRoles = roles.value.filter(r => assignForm.roleIds.includes(r.id))
        users.value[userIndex].roles = selectedRoles
      }
      
      closeAssignPermissionModal()
    }
    
    const editUserPermissions = (user) => {
      editingUser.value = user
      userPermissionForm.roleIds = user.roles.map(r => r.id)
      userPermissionForm.permissionIds = [] // 假设没有直接权限
    }
    
    const closeUserPermissionModal = () => {
      editingUser.value = null
      userPermissionForm.roleIds = []
      userPermissionForm.permissionIds = []
    }
    
    const saveUserPermissions = () => {
      if (!editingUser.value) return
      
      // 更新用户角色
      const userIndex = users.value.findIndex(u => u.id === editingUser.value.id)
      if (userIndex !== -1) {
        const selectedRoles = roles.value.filter(r => userPermissionForm.roleIds.includes(r.id))
        users.value[userIndex].roles = selectedRoles
      }
      
      closeUserPermissionModal()
    }
    
    // 生命周期
    onMounted(() => {
      fetchRoles()
      fetchPermissions()
      fetchUsers()
    })
    
    return {
      currentTab,
      roles,
      permissions,
      users,
      roleSearchQuery,
      permissionSearchQuery,
      userSearchQuery,
      showAddRoleModal,
      showAddPermissionModal,
      showAssignPermissionModal,
      editingRole,
      editingPermission,
      editingUser,
      roleForm,
      permissionForm,
      assignForm,
      userPermissionForm,
      filteredRoles,
      filteredPermissions,
      filteredUsers,
      editRole,
      closeRoleModal,
      saveRole,
      deleteRole,
      editPermission,
      closePermissionModal,
      savePermission,
      deletePermission,
      closeAssignPermissionModal,
      assignPermissions,
      editUserPermissions,
      closeUserPermissionModal,
      saveUserPermissions
    }
  }
}
</script>

<style scoped>
.permission-management {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 5px 0;
  color: #333;
}

.page-header p {
  margin: 0;
  color: #666;
}

.tabs-container {
  margin-bottom: 20px;
}

.tabs {
  display: flex;
  border-bottom: 1px solid #ddd;
}

.tab {
  padding: 10px 20px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
}

.tab:hover {
  background-color: #f5f5f5;
}

.tab.active {
  border-bottom-color: #4285f4;
  color: #4285f4;
}

.tab-content {
  padding: 20px 0;
}

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-box {
  position: relative;
  width: 250px;
}

.search-box input {
  width: 100%;
  padding: 8px 35px 8px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.search-box .icon-search {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.roles-list, .permissions-list, .users-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.role-item, .permission-item, .user-item {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.role-info, .permission-info, .user-info {
  flex: 1;
}

.role-info h3, .permission-info h3, .user-info h3 {
  margin: 0 0 5px 0;
  color: #333;
}

.role-info p, .permission-info p, .user-info p {
  margin: 0 0 10px 0;
  color: #666;
}

.role-meta, .permission-meta {
  display: flex;
  gap: 15px;
  font-size: 14px;
  color: #666;
}

.user-count, .permission-count, .permission-code, .module {
  display: flex;
  align-items: center;
  gap: 5px;
}

.system-badge {
  background-color: #e3f2fd;
  color: #1976d2;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.role-actions, .permission-actions, .user-actions {
  display: flex;
  gap: 8px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-roles {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.role-badge {
  background-color: #e0e0e0;
  color: #333;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

/* 按钮样式 */
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.btn-primary {
  background-color: #4285f4;
  color: white;
}

.btn-primary:hover {
  background-color: #3367d6;
}

.btn-secondary {
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-danger {
  background-color: #f44336;
  color: white;
}

.btn-danger:hover {
  background-color: #d32f2f;
}

.btn-sm {
  padding: 5px 10px;
  font-size: 12px;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 15px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group textarea {
  resize: vertical;
}

.permissions-checkboxes,
.roles-checkboxes {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 200px;
  overflow-y: auto;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.checkbox-item input[type="checkbox"] {
  width: auto;
}

.user-info-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 4px;
  margin-bottom: 15px;
}

/* 图标样式 */
.icon-plus::before {
  content: "➕";
}

.icon-search::before {
  content: "🔍";
}
</style>