<template>
  <div class="profile-editor">
    <div class="editor-header">
      <h2>编辑个人资料</h2>
      <div class="editor-actions">
        <button class="btn-secondary" @click="resetForm">重置</button>
        <button class="btn-primary" @click="saveProfile" :disabled="isSaving">
          {{ isSaving ? '保存中...' : '保存' }}
        </button>
      </div>
    </div>
    
    <div class="editor-content">
      <div class="editor-section">
        <h3>基本信息</h3>
        
        <div class="form-group">
          <label for="username">用户名</label>
          <input 
            type="text" 
            id="username" 
            v-model="formData.username" 
            @input="debounceValidate('username')"
          />
          <span class="form-error" v-if="errors.username">{{ errors.username }}</span>
        </div>
        
        <div class="form-group">
          <label for="email">邮箱</label>
          <input 
            type="email" 
            id="email" 
            v-model="formData.email" 
            @input="debounceValidate('email')"
            :disabled="!checkFieldPermission('email')"
          />
          <span class="form-error" v-if="errors.email">{{ errors.email }}</span>
          <span class="permission-hint" v-if="!checkFieldPermission('email')">
            您没有修改邮箱的权限
          </span>
        </div>
        
        <div class="form-group">
          <label for="phone">手机号</label>
          <input 
            type="tel" 
            id="phone" 
            v-model="formData.phone" 
            @input="debounceValidate('phone')"
            :disabled="!checkFieldPermission('phone')"
          />
          <span class="form-error" v-if="errors.phone">{{ errors.phone }}</span>
          <span class="permission-hint" v-if="!checkFieldPermission('phone')">
            您没有修改手机号的权限
          </span>
        </div>
        
        <div class="form-group">
          <label for="birthday">生日</label>
          <DatePicker
            v-model="formData.birthday"
            @change="validateField('birthday')"
            placeholder="请选择生日"
          />
          <span class="form-error" v-if="errors.birthday">{{ errors.birthday }}</span>
        </div>
        
        <div class="form-group">
          <label>性别</label>
          <div class="radio-group">
            <label class="radio-option">
              <input type="radio" value="male" v-model="formData.gender" />
              <span>男</span>
            </label>
            <label class="radio-option">
              <input type="radio" value="female" v-model="formData.gender" />
              <span>女</span>
            </label>
            <label class="radio-option">
              <input type="radio" value="other" v-model="formData.gender" />
              <span>其他</span>
            </label>
          </div>
        </div>
        
        <div class="form-group">
          <label>地址</label>
          <AddressSelector
            v-model="formData.address"
            @change="validateField('address')"
          />
          <span class="form-error" v-if="errors.addressDetail">{{ errors.addressDetail }}</span>
        </div>
      </div>
      
      <div class="editor-section">
        <h3>头像设置</h3>
        <div class="avatar-upload">
          <div class="current-avatar">
            <div class="avatar-preview">{{ formData.avatar || '👤' }}</div>
          </div>
          
          <div class="avatar-options">
            <div class="upload-area" 
                 @dragover.prevent="handleDragOver" 
                 @dragleave.prevent="handleDragLeave"
                 @drop.prevent="handleDrop"
                 :class="{ 'drag-over': isDragOver }">
              <input 
                type="file" 
                ref="avatarInput" 
                @change="handleFileSelect" 
                accept="image/*"
                style="display: none;"
              />
              <button @click="$refs.avatarInput.click()" class="btn-secondary">上传头像</button>
              <p>或拖拽图片到此处</p>
            </div>
            
            <div class="avatar-presets">
              <p>选择预设头像:</p>
              <div class="preset-list">
                <div 
                  v-for="preset in avatarPresets" 
                  :key="preset"
                  class="preset-avatar"
                  :class="{ active: formData.avatar === preset }"
                  @click="selectAvatar(preset)"
                >
                  {{ preset }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="editor-section">
        <h3>游戏偏好</h3>
        
        <div class="form-group">
          <label>喜欢的游戏类型</label>
          <div class="checkbox-group">
            <label class="checkbox-option" v-for="type in gameTypes" :key="type.value">
              <input 
                type="checkbox" 
                :value="type.value" 
                v-model="formData.favoriteGameTypes"
              />
              <span>{{ type.label }}</span>
            </label>
          </div>
        </div>
        
        <div class="form-group">
          <label>游戏平台</label>
          <div class="checkbox-group">
            <label class="checkbox-option" v-for="platform in platforms" :key="platform.value">
              <input 
                type="checkbox" 
                :value="platform.value" 
                v-model="formData.platforms"
              />
              <span>{{ platform.label }}</span>
            </label>
          </div>
        </div>
        
        <div class="form-group">
          <label>游戏时间偏好</label>
          <select v-model="formData.gameTimePreference">
            <option value="">请选择</option>
            <option value="morning">上午</option>
            <option value="afternoon">下午</option>
            <option value="evening">晚上</option>
            <option value="night">深夜</option>
            <option value="weekend">周末</option>
          </select>
        </div>
      </div>
    </div>
    
    <!-- 敏感操作验证弹窗 -->
    <div class="modal-overlay" v-if="showVerificationModal">
      <div class="verification-modal">
        <h3>安全验证</h3>
        <p>修改{{ sensitiveField }}需要验证您的身份</p>
        
        <div class="verification-methods">
          <button 
            class="verification-method" 
            @click="verifyWithPassword"
            :disabled="isVerifying"
          >
            密码验证
          </button>
          <button 
            class="verification-method" 
            @click="verifyWithSms"
            :disabled="!userStore.user?.phone || isVerifying"
          >
            短信验证
          </button>
        </div>
        
        <div class="verification-input" v-if="verificationMethod">
          <div v-if="verificationMethod === 'password'">
            <input 
              type="password" 
              v-model="verificationCode" 
              placeholder="请输入当前密码"
            />
          </div>
          <div v-else-if="verificationMethod === 'sms'">
            <div class="sms-input-group">
              <input 
                type="text" 
                v-model="verificationCode" 
                placeholder="请输入验证码"
              />
              <button 
                class="btn-secondary" 
                @click="sendSmsCode"
                :disabled="smsCountdown > 0"
              >
                {{ smsCountdown > 0 ? `${smsCountdown}s` : '获取验证码' }}
              </button>
            </div>
          </div>
          
          <div class="verification-actions">
            <button class="btn-secondary" @click="cancelVerification">取消</button>
            <button 
              class="btn-primary" 
              @click="confirmVerification"
              :disabled="!verificationCode || isVerifying"
            >
              {{ isVerifying ? '验证中...' : '确认' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { debounceValidator } from '@/utils/debounce.js'
import { userCache } from '@/utils/cache.js'
import { SENSITIVE_ACTIONS, hasPermission, isSensitiveAction, getVerificationMethods, verifySensitiveAction, logSensitiveAction, usePermissionControl } from '@/utils/permission.js'
import { debounce } from 'lodash'
import DatePicker from './DatePicker.vue'
import AddressSelector from './AddressSelector.vue'

export default {
  name: 'ProfileEditor',
  components: {
    DatePicker,
    AddressSelector
  },
  setup() {
    // Initialize user store for profile management
    const userStore = useUserStore()
    
    // 表单数据
    const formData = reactive({
      username: '',
      email: '',
      phone: '',
      birthday: '',
      gender: '',
      avatar: '',
      address: {
        province: '',
        city: '',
        district: '',
        detail: ''
      },
      favoriteGameTypes: [],
      platforms: [],
      gameTimePreference: ''
    })
    
    // 表单错误
    const errors = reactive({})
    const permissionErrors = ref({})
    
    // 状态变量
    const isSaving = ref(false)
    const isDragOver = ref(false)
    const avatarInput = ref(null)
    
    // 验证相关
    const showVerificationModal = ref(false)
    const verificationMethod = ref('')
    const verificationCode = ref('')
    const isVerifying = ref(false)
    const sensitiveField = ref('')
    const smsCountdown = ref(0)
    
    // 地址数据
    const provinces = ref([
      { code: '110000', name: '北京市' },
      { code: '120000', name: '天津市' },
      { code: '130000', name: '河北省' },
      { code: '140000', name: '山西省' },
      { code: '310000', name: '上海市' },
      { code: '320000', name: '江苏省' },
      { code: '330000', name: '浙江省' },
      { code: '440000', name: '广东省' },
      { code: '510000', name: '四川省' }
    ])
    
    const cities = ref([])
    const districts = ref([])
    
    // 游戏类型选项
    const gameTypes = [
      { value: 'action', label: '动作' },
      { value: 'adventure', label: '冒险' },
      { value: 'rpg', label: '角色扮演' },
      { value: 'strategy', label: '策略' },
      { value: 'simulation', label: '模拟' },
      { value: 'sports', label: '体育' },
      { value: 'puzzle', label: '益智' },
      { value: 'racing', label: '竞速' }
    ]
    
    // 游戏平台选项
    const platforms = [
      { value: 'pc', label: 'PC' },
      { value: 'playstation', label: 'PlayStation' },
      { value: 'xbox', label: 'Xbox' },
      { value: 'nintendo', label: 'Nintendo' },
      { value: 'mobile', label: '移动设备' }
    ]
    
    // 预设头像
    const avatarPresets = ['😀', '🎮', '🎯', '🎨', '🎭', '🎪', '🎲', '🎸', '🎺', '🎹']
    
    // 权限控制
    const { can, isSensitive, getVerificationOptions, verify } = usePermissionControl(computed(() => userStore.user))
    
    // 检查字段是否为敏感字段
    const isSensitiveField = (field) => {
      const sensitiveFields = {
        email: SENSITIVE_ACTIONS.CHANGE_EMAIL,
        phone: SENSITIVE_ACTIONS.CHANGE_PHONE
      }
      return sensitiveFields[field] || false
    }

    const getPermissionMessage = (action) => {
      const messages = {
        [SENSITIVE_ACTIONS.CHANGE_EMAIL]: '您没有修改邮箱的权限',
        [SENSITIVE_ACTIONS.CHANGE_PHONE]: '您没有修改手机号的权限'
      }
      return messages[action] || '您没有权限执行此操作'
    }
    
    // 检查字段权限
    const checkFieldPermission = (field) => {
      const action = isSensitiveField(field)
      if (action && !hasPermission(action)) {
        permissionErrors.value[field] = getPermissionMessage(action)
        return false
      }
      return true
    }
    
    // 初始化表单数据
    const initFormData = () => {
      // 尝试从缓存获取用户信息
      const cachedUserInfo = userCache.getUserInfo()
      let user = userStore.user
      
      // 如果store中没有用户信息，尝试从缓存获取
      if (!user && cachedUserInfo) {
        user = cachedUserInfo
      }
      
      if (user) {
        formData.username = user.username || ''
        formData.email = user.email || ''
        formData.phone = user.phone || ''
        formData.birthday = user.birthday || ''
        formData.gender = user.gender || ''
        formData.avatar = user.avatar || ''
        formData.favoriteGameTypes = [...(user.favoriteGameTypes || [])]
        formData.platforms = [...(user.platforms || [])]
        formData.gameTimePreference = user.gameTimePreference || ''
        
        // 处理地址
        if (user.address) {
          formData.address = {
            province: user.address.province || '',
            city: user.address.city || '',
            district: user.address.district || '',
            detail: user.address.detail || ''
          }
          
          // 如果有省份，加载城市
          if (formData.address.province) {
            updateCities()
            
            // 如果有城市，加载区县
            if (formData.address.city) {
              updateDistricts()
            }
          }
        }
      }
    }
    
    // 防抖验证函数
    const debounceValidate = debounce((field) => {
      validateField(field)
    }, 500)
    
    // 验证规则
    const validationRules = {
      username: {
        required: true,
        minLength: 3,
        maxLength: 20,
        pattern: /^[a-zA-Z0-9_]+$/,
        message: '用户名必须为3-20个字符，只能包含字母、数字和下划线'
      },
      email: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: '请输入有效的邮箱地址'
      },
      phone: {
        required: false,
        pattern: /^1[3-9]\d{9}$/,
        message: '请输入有效的手机号码'
      },
      currentPassword: {
        required: true,
        minLength: 6,
        message: '密码至少6个字符'
      },
      newPassword: {
        required: false,
        minLength: 6,
        message: '新密码至少6个字符'
      }
    }
    
    // 创建防抖验证器
    const usernameValidator = debounceValidator(async (value) => {
      if (!value) return
      
      const rule = validationRules.username
      if (value.length < rule.minLength) {
        throw new Error(`用户名至少${rule.minLength}个字符`)
      }
      if (value.length > rule.maxLength) {
        throw new Error(`用户名最多${rule.maxLength}个字符`)
      }
      if (!rule.pattern.test(value)) {
        throw new Error(rule.message)
      }
      
      // 检查用户名是否已存在（实际应用中应该调用API）
      if (value !== userStore.user.username && value === 'admin') {
        throw new Error('用户名已存在')
      }
    }, 500)
    
    const emailValidator = debounceValidator(async (value) => {
      if (!value) return
      
      const rule = validationRules.email
      if (!rule.pattern.test(value)) {
        throw new Error(rule.message)
      }
      
      // 检查邮箱是否已存在（实际应用中应该调用API）
      if (value !== userStore.user.email && value === 'admin@example.com') {
        throw new Error('邮箱已被使用')
      }
    }, 500)
    
    const phoneValidator = debounceValidator(async (value) => {
      if (!value) return
      
      const rule = validationRules.phone
      if (value && !rule.pattern.test(value)) {
        throw new Error(rule.message)
      }
    }, 500)
    
    // 验证状态
    const validationState = reactive({
      username: { isValid: true, errors: [], isDirty: false },
      email: { isValid: true, errors: [], isDirty: false },
      phone: { isValid: true, errors: [], isDirty: false }
    })
    
    // 监听表单字段变化，进行防抖验证
    watch(() => formData.username, async (newValue) => {
      try {
        await usernameValidator.validate(newValue)
        validationState.username = { isValid: true, errors: [], isDirty: true }
        delete errors.username
      } catch (error) {
        validationState.username = { isValid: false, errors: [error.message], isDirty: true }
        errors.username = error.message
      }
    })
    
    watch(() => formData.email, async (newValue) => {
      try {
        await emailValidator.validate(newValue)
        validationState.email = { isValid: true, errors: [], isDirty: true }
        delete errors.email
      } catch (error) {
        validationState.email = { isValid: false, errors: [error.message], isDirty: true }
        errors.email = error.message
      }
    })
    
    watch(() => formData.phone, async (newValue) => {
      try {
        await phoneValidator.validate(newValue)
        validationState.phone = { isValid: true, errors: [], isDirty: true }
        delete errors.phone
      } catch (error) {
        validationState.phone = { isValid: false, errors: [error.message], isDirty: true }
        errors.phone = error.message
      }
    })
    
    // 验证表单字段
    const validateField = (field) => {
      // 委托给组件处理验证
      if (field === 'address') {
        errors.addressDetail = formData.address.detail ? '' : '请输入详细地址'
      } else {
        debounceValidator(formData, errors, field)
      }
    }
    
    // 更新城市列表
    const updateCities = () => {
      // 这里应该根据省份代码获取城市列表
      // 为了演示，使用模拟数据
      cities.value = [
        { code: '110100', name: '北京市' },
        { code: '120100', name: '天津市' },
        { code: '130100', name: '石家庄市' },
        { code: '130200', name: '唐山市' },
        { code: '310100', name: '上海市' },
        { code: '320100', name: '南京市' },
        { code: '320200', name: '无锡市' },
        { code: '330100', name: '杭州市' },
        { code: '330200', name: '宁波市' },
        { code: '440100', name: '广州市' },
        { code: '440300', name: '深圳市' },
        { code: '510100', name: '成都市' }
      ]
      
      // 重置区和详细地址
      formData.address.city = ''
      formData.address.district = ''
      districts.value = []
    }
    
    // 更新区县列表
    const updateDistricts = () => {
      // 这里应该根据城市代码获取区县列表
      // 为了演示，使用模拟数据
      districts.value = [
        { code: '110101', name: '东城区' },
        { code: '110102', name: '西城区' },
        { code: '110105', name: '朝阳区' },
        { code: '110106', name: '丰台区' },
        { code: '110107', name: '石景山区' },
        { code: '110108', name: '海淀区' }
      ]
      
      // 重置详细地址
      formData.address.district = ''
    }
    
    // 处理拖拽
    const handleDragOver = () => {
      isDragOver.value = true
    }
    
    const handleDragLeave = () => {
      isDragOver.value = false
    }
    
    const handleDrop = (event) => {
      isDragOver.value = false
      const files = event.dataTransfer.files
      if (files.length > 0) {
        processFile(files[0])
      }
    }
    
    // 处理文件选择
    const handleFileSelect = (event) => {
      const files = event.target.files
      if (files.length > 0) {
        processFile(files[0])
      }
    }
    
    // 处理文件
    const processFile = (file) => {
      // 检查文件类型
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件')
        return
      }
      
      // 检查文件大小 (限制为5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('图片大小不能超过5MB')
        return
      }
      
      // 读取文件并转换为base64或上传到服务器
      const reader = new FileReader()
      reader.onload = (e) => {
        // 这里简化处理，直接使用文件名作为头像
        // 实际应用中应该上传到服务器并获取URL
        formData.avatar = file.name
      }
      reader.readAsDataURL(file)
    }
    
    // 选择预设头像
    const selectAvatar = (avatar) => {
      formData.avatar = avatar
    }
    
    // 重置表单
    const resetForm = () => {
      initFormData()
      Object.keys(errors).forEach(key => {
        delete errors[key]
      })
    }
    
    // 验证表单
    const validateForm = () => {
      let isValid = true
      
      // 验证地址字段
      if (!formData.address.province || !formData.address.city || !formData.address.district || !formData.address.detail) {
        errors.addressDetail = '请填写完整的地址信息'
        isValid = false
      } else {
        delete errors.addressDetail
      }
      
      // 使用validationState验证字段
      if (!validationState.username.isValid && validationState.username.isDirty) {
        isValid = false
      }
      if (!validationState.email.isValid && validationState.email.isDirty) {
        isValid = false
      }
      if (!validationState.phone.isValid && validationState.phone.isDirty) {
        isValid = false
      }
      
      // 验证其他字段
      Object.keys(formData).forEach(key => {
        if (key !== 'address' && !['username', 'email', 'phone'].includes(key)) {
          validateField(key)
          if (errors[key]) {
            isValid = false
          }
        }
      })
      
      // 验证数组字段
      if (formData.favoriteGameTypes.length === 0) {
        errors.favoriteGameTypes = '请至少选择一个游戏类型'
        isValid = false
      }
      
      if (formData.platforms.length === 0) {
        errors.platforms = '请至少选择一个游戏平台'
        isValid = false
      }
      
      return isValid
    }
    
    // 保存个人资料
    const saveProfile = async () => {
      // 验证表单
      if (!validateForm()) {
        return
      }
      
      // 检查是否有敏感字段修改
      const currentUser = userStore.user
      const sensitiveFieldsChanged = []
      
      if (currentUser.phone && formData.phone !== currentUser.phone) {
        // 检查是否有修改手机号的权限
        if (!checkFieldPermission('phone')) {
          alert('您没有修改手机号的权限')
          return
        }
        sensitiveFieldsChanged.push('手机号')
      }
      
      if (currentUser.email && formData.email !== currentUser.email) {
        // 检查是否有修改邮箱的权限
        if (!checkFieldPermission('email')) {
          alert('您没有修改邮箱的权限')
          return
        }
        sensitiveFieldsChanged.push('邮箱')
      }
      
      // 如果有敏感字段修改，需要验证
      if (sensitiveFieldsChanged.length > 0) {
        sensitiveField.value = sensitiveFieldsChanged.join('、')
        showVerificationModal.value = true
        return
      }
      
      // 直接保存
      await doSaveProfile()
    }
    
    // 执行保存
    const doSaveProfile = async () => {
      try {
        isSaving.value = true
        
        // 准备更新数据
        const updateData = {
          username: formData.username,
          email: formData.email,
          phone: formData.phone,
          birthday: formData.birthday,
          gender: formData.gender,
          avatar: formData.avatar,
          address: formData.address,
          favoriteGameTypes: formData.favoriteGameTypes,
          platforms: formData.platforms,
          gameTimePreference: formData.gameTimePreference
        }
        
        // 调用用户store更新方法
        await userStore.updateProfile(updateData)
        
        // 缓存用户信息
        userCache.setUserInfo(updateData)
        
        alert('个人资料保存成功')
      } catch (error) {
        console.error('保存个人资料失败:', error)
        alert('保存失败，请重试')
      } finally {
        isSaving.value = false
      }
    }
    
    // 密码验证
    const verifyWithPassword = () => {
      verificationMethod.value = 'password'
    }
    
    // 短信验证
    const verifyWithSms = () => {
      verificationMethod.value = 'sms'
    }
    
    // 发送短信验证码
    const sendSmsCode = () => {
      // 模拟发送短信验证码
      smsCountdown.value = 60
      const timer = setInterval(() => {
        smsCountdown.value--
        if (smsCountdown.value <= 0) {
          clearInterval(timer)
        }
      }, 1000)
      
      alert('验证码已发送到您的手机')
    }
    
    // 取消验证
    const cancelVerification = () => {
      showVerificationModal.value = false
      verificationMethod.value = ''
      verificationCode.value = ''
      sensitiveField.value = ''
    }
    
    // 确认验证
    const confirmVerification = async () => {
      try {
        isVerifying.value = true
        
        // 获取当前修改的敏感字段
        const currentUser = userStore.user
        let sensitiveAction = null
        
        if (currentUser.phone && formData.phone !== currentUser.phone) {
          sensitiveAction = SENSITIVE_ACTIONS.CHANGE_PHONE
        } else if (currentUser.email && formData.email !== currentUser.email) {
          sensitiveAction = SENSITIVE_ACTIONS.CHANGE_EMAIL
        }
        
        // 使用权限工具进行验证
        const isValid = await verify(sensitiveAction, verificationMethod.value, verificationCode.value)
        
        if (!isValid) {
          alert('验证失败，请重试')
          return
        }
        
        // 记录敏感操作日志
        await logSensitiveAction(sensitiveAction, userStore.user, {
          oldValue: currentUser.phone || currentUser.email,
          newValue: formData.phone || formData.email
        })
        
        // 验证通过，保存资料
        await doSaveProfile()
        
        // 关闭验证弹窗
        cancelVerification()
      } catch (error) {
        console.error('验证失败:', error)
        alert('验证失败，请重试')
      } finally {
        isVerifying.value = false
      }
    }
    
    // 组件挂载时初始化表单
    onMounted(() => {
      initFormData()
    })
    
    // 地址组件引用
    const addressComponent = ref(null)
    
    return {
      userStore,
      formData,
      errors,
      isSaving,
      isDragOver,
      avatarInput,
      showVerificationModal,
      verificationMethod,
      verificationCode,
      isVerifying,
      sensitiveField,
      smsCountdown,
      provinces,
      cities,
      districts,
      gameTypes,
      platforms,
      avatarPresets,
      debounceValidate,
      validateField,
      updateCities,
      updateDistricts,
      handleDragOver,
      handleDragLeave,
      handleDrop,
      handleFileSelect,
      selectAvatar,
      resetForm,
      saveProfile,
      verifyWithPassword,
      verifyWithSms,
      sendSmsCode,
      cancelVerification,
      confirmVerification,
      checkFieldPermission,
      addressComponent
    }
  }
}
</script>

<style scoped>
.profile-editor {
  width: 100%;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.editor-header h2 {
  color: white;
  margin: 0;
}

.editor-actions {
  display: flex;
  gap: 10px;
}

.btn-primary, .btn-secondary {
  padding: 8px 16px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.editor-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.editor-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 25px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.editor-section h3 {
  color: white;
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 18px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 8px;
  font-weight: 500;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 10px 15px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 16px;
  transition: all 0.3s;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #4a9eff;
  background: rgba(255, 255, 255, 0.1);
}

.form-group input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.form-error {
  display: block;
  color: #ff6b6b;
  font-size: 14px;
  margin-top: 5px;
}

.permission-hint {
  color: #ffa726;
  font-size: 14px;
  margin-top: 5px;
  display: block;
}

.radio-group {
  display: flex;
  gap: 20px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  cursor: pointer;
}

.radio-option input {
  width: auto;
}

.address-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.address-selector select {
  flex: 1;
}

.checkbox-group {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}

.checkbox-option {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  cursor: pointer;
}

.checkbox-option input {
  width: auto;
}

.avatar-upload {
  display: flex;
  gap: 30px;
}

.current-avatar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.avatar-preview {
  font-size: 80px;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.avatar-options {
  flex: 1;
}

.upload-area {
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  margin-bottom: 20px;
  transition: all 0.3s;
}

.upload-area.drag-over {
  border-color: #4a9eff;
  background: rgba(74, 158, 255, 0.1);
}

.upload-area p {
  color: rgba(255, 255, 255, 0.7);
  margin-top: 10px;
  margin-bottom: 0;
}

.avatar-presets p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 10px;
}

.preset-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.preset-avatar {
  font-size: 24px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
}

.preset-avatar:hover {
  background: rgba(255, 255, 255, 0.2);
}

.preset-avatar.active {
  background: rgba(74, 158, 255, 0.3);
  border: 2px solid #4a9eff;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.verification-modal {
  background: #1a1a2e;
  border-radius: 16px;
  padding: 30px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.verification-modal h3 {
  color: white;
  margin-top: 0;
  margin-bottom: 15px;
}

.verification-modal p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 20px;
}

.verification-methods {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.verification-method {
  flex: 1;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.verification-method:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
}

.verification-method:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.verification-input {
  margin-bottom: 20px;
}

.verification-input input {
  width: 100%;
  padding: 10px 15px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 16px;
  margin-bottom: 15px;
}

.sms-input-group {
  display: flex;
  gap: 10px;
}

.sms-input-group input {
  flex: 1;
}

.verification-actions {
  display: flex;
  gap: 10px;
}

.verification-actions button {
  flex: 1;
}

@media (max-width: 768px) {
  .editor-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .address-selector {
    flex-direction: column;
  }
  
  .avatar-upload {
    flex-direction: column;
  }
  
  .checkbox-group {
    grid-template-columns: 1fr;
  }
  
  .verification-methods {
    flex-direction: column;
  }
}
</style>