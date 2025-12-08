<template>
  <AdminMainContent title="用户管理" description="管理系统中的所有用户账户">
    <!-- 操作按钮区域 -->
    <template #actions>
      <div class="search-form">
        <el-input
          v-model="searchQuery"
          placeholder="搜索用户名、邮箱或手机号"
          clearable
          @input="handleSearch"
          style="width: 300px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-select
          v-model="statusFilter"
          placeholder="用户状态"
          clearable
          @change="handleFilter"
          style="width: 150px; margin-left: 10px"
        >
          <el-option label="全部" value="" />
          <el-option label="正常" value="active" />
          <el-option label="禁用" value="disabled" />
          <el-option label="待审核" value="pending" />
        </el-select>
        
        <el-select
          v-model="roleFilter"
          placeholder="用户角色"
          clearable
          @change="handleFilter"
          style="width: 150px; margin-left: 10px"
        >
          <el-option label="全部" value="" />
          <el-option label="超级管理员" value="super_admin" />
          <el-option label="管理员" value="admin" />
          <el-option label="普通用户" value="user" />
        </el-select>
      </div>
      
      <el-button type="primary" @click="showAddUserDialog">
        <el-icon><Plus /></el-icon>
        添加用户
      </el-button>
    </template>
    
    <!-- 主要内容区域 -->
    <el-table
      v-loading="loading"
      :data="filteredUsers"
      style="width: 100%"
      stripe
      border
    >
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" min-width="120" />
      <el-table-column prop="email" label="邮箱" min-width="180" />
      <el-table-column prop="phone" label="手机号" min-width="120" />
      <el-table-column prop="role" label="角色" width="120">
        <template #default="{ row }">
          <el-tag :type="getRoleTagType(row.role)">
            {{ getRoleText(row.role) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="注册时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" link @click="viewUser(row)">
            查看
          </el-button>
          <el-button size="small" type="primary" link @click="editUser(row)">
            编辑
          </el-button>
          <el-button 
            size="small" 
            :type="row.status === 'active' ? 'warning' : 'success'" 
            link 
            @click="toggleUserStatus(row)"
          >
            {{ row.status === 'active' ? '禁用' : '启用' }}
          </el-button>
          <el-button size="small" type="danger" link @click="deleteUser(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="totalUsers"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    
    <!-- 添加/编辑用户对话框 -->
    <el-dialog
      v-model="userDialogVisible"
      :title="dialogMode === 'add' ? '添加用户' : '编辑用户'"
      width="600px"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userFormRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userForm.phone" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="dialogMode === 'add'">
          <el-input v-model="userForm.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" style="width: 100%">
            <el-option label="普通用户" value="user" />
            <el-option label="管理员" value="admin" />
            <el-option label="超级管理员" value="super_admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="userForm.status">
            <el-radio label="active">正常</el-radio>
            <el-radio label="disabled">禁用</el-radio>
            <el-radio label="pending">待审核</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="userDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveUser" :loading="saving">
            {{ dialogMode === 'add' ? '添加' : '保存' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </AdminMainContent>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import AdminMainContent from './components/AdminMainContent.vue'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const userDialogVisible = ref(false)
const dialogMode = ref('add') // 'add' or 'edit'
const userFormRef = ref(null)

// 搜索和筛选
const searchQuery = ref('')
const statusFilter = ref('')
const roleFilter = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(20)
const totalUsers = ref(0)

// 用户表单
const userForm = reactive({
  id: '',
  username: '',
  email: '',
  phone: '',
  password: '',
  role: 'user',
  status: 'active'
})

// 表单验证规则
const userFormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择用户角色', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择用户状态', trigger: 'change' }
  ]
}

// 模拟用户数据
const users = ref([
  {
    id: 1,
    username: 'admin',
    email: 'admin@example.com',
    phone: '13800138000',
    role: 'super_admin',
    status: 'active',
    createdAt: new Date('2023-01-01')
  },
  {
    id: 2,
    username: 'manager',
    email: 'manager@example.com',
    phone: '13800138001',
    role: 'admin',
    status: 'active',
    createdAt: new Date('2023-02-15')
  },
  {
    id: 3,
    username: 'user1',
    email: 'user1@example.com',
    phone: '13800138002',
    role: 'user',
    status: 'active',
    createdAt: new Date('2023-03-10')
  },
  {
    id: 4,
    username: 'user2',
    email: 'user2@example.com',
    phone: '13800138003',
    role: 'user',
    status: 'disabled',
    createdAt: new Date('2023-04-05')
  },
  {
    id: 5,
    username: 'user3',
    email: 'user3@example.com',
    phone: '13800138004',
    role: 'user',
    status: 'pending',
    createdAt: new Date('2023-05-20')
  }
])

// 过滤后的用户列表
const filteredUsers = computed(() => {
  let result = users.value
  
  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user => 
      user.username.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.phone.includes(query)
    )
  }
  
  // 状态过滤
  if (statusFilter.value) {
    result = result.filter(user => user.status === statusFilter.value)
  }
  
  // 角色过滤
  if (roleFilter.value) {
    result = result.filter(user => user.role === roleFilter.value)
  }
  
  // 更新总数
  totalUsers.value = result.length
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return result.slice(start, end)
})

// 获取角色文本
const getRoleText = (role) => {
  const roleMap = {
    'super_admin': '超级管理员',
    'admin': '管理员',
    'operator': '普通访客',
    'user': '普通用户'
  }
  return roleMap[role] || role
}

// 获取角色标签类型
const getRoleTagType = (role) => {
  const typeMap = {
    'super_admin': 'danger',
    'admin': 'warning',
    'operator': 'success',
    'user': 'info'
  }
  return typeMap[role] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    'active': '正常',
    'disabled': '禁用',
    'pending': '待审核'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    'active': 'success',
    'disabled': 'danger',
    'pending': 'warning'
  }
  return typeMap[status] || 'info'
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1
}

// 处理筛选
const handleFilter = () => {
  currentPage.value = 1
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

// 处理当前页变化
const handleCurrentChange = (page) => {
  currentPage.value = page
}

// 显示添加用户对话框
const showAddUserDialog = () => {
  dialogMode.value = 'add'
  resetUserForm()
  userDialogVisible.value = true
}

// 查看用户
const viewUser = (user) => {
  ElMessage.info(`查看用户: ${user.username}`)
}

// 编辑用户
const editUser = (user) => {
  dialogMode.value = 'edit'
  Object.assign(userForm, user)
  userDialogVisible.value = true
}

// 切换用户状态
const toggleUserStatus = async (user) => {
  const action = user.status === 'active' ? '禁用' : '启用'
  try {
    await ElMessageBox.confirm(
      `确定要${action}用户 "${user.username}" 吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 更新用户状态
    user.status = user.status === 'active' ? 'disabled' : 'active'
    ElMessage.success(`用户 "${user.username}" 已${action}`)
  } catch {
    // 用户取消操作
  }
}

// 删除用户
const deleteUser = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.username}" 吗？此操作不可恢复！`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 删除用户
    const index = users.value.findIndex(u => u.id === user.id)
    if (index !== -1) {
      users.value.splice(index, 1)
      ElMessage.success(`用户 "${user.username}" 已删除`)
    }
  } catch {
    // 用户取消操作
  }
}

// 重置表单
const resetUserForm = () => {
  Object.assign(userForm, {
    id: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
    status: 'active'
  })
  
  // 清除验证
  if (userFormRef.value) {
    userFormRef.value.clearValidate()
  }
}

// 保存用户
const saveUser = async () => {
  if (!userFormRef.value) return
  
  try {
    await userFormRef.value.validate()
    saving.value = true
    
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (dialogMode.value === 'add') {
      // 添加用户
      const newUser = {
        ...userForm,
        id: users.value.length + 1,
        createdAt: new Date()
      }
      users.value.push(newUser)
      ElMessage.success('用户添加成功')
    } else {
      // 编辑用户
      const index = users.value.findIndex(u => u.id === userForm.id)
      if (index !== -1) {
        Object.assign(users.value[index], userForm)
        ElMessage.success('用户信息更新成功')
      }
    }
    
    userDialogVisible.value = false
    resetUserForm()
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    saving.value = false
  }
}

// 组件挂载时初始化数据
onMounted(() => {
  totalUsers.value = users.value.length
})
</script>

<style scoped>
.search-form {
  display: flex;
  align-items: center;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>