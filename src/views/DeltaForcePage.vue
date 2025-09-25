<template>
  <div class="delta-force-horizontal">
    <!-- 左侧导航栏 -->
    <nav class="sidebar">
      <div class="logo-section">
        <div class="game-logo">△ FORCE</div>
        <div class="game-subtitle">三角洲行动</div>
      </div>
      
      <div class="nav-menu">
        <button class="nav-item active" @click="setActiveSection('operators')">
          <span class="nav-icon">👥</span>
          干员选择
        </button>
        <button class="nav-item" @click="setActiveSection('weapons')">
          <span class="nav-icon">🔫</span>
          武器装备
        </button>
        <button class="nav-item" @click="setActiveSection('tactics')">
          <span class="nav-icon">📋</span>
          战术配置
        </button>
      </div>
      
      <div class="status-panel">
        <div class="status-item">
          <span class="status-label">当前干员</span>
          <span class="status-value">{{ selectedOperator || '未选择' }}</span>
        </div>
        <div class="status-item">
          <span class="status-label">主要武器</span>
          <span class="status-value">{{ selectedWeapon || '未选择' }}</span>
        </div>
      </div>
    </nav>

    <!-- 右侧主内容区 -->
    <main class="main-content">
      <!-- 认证区域 -->
      <div class="auth-area">
        <!-- 已登录状态显示用户信息 -->
        <div v-if="currentUser" class="auth-user">
          <span>👤</span>
          <span>{{ currentUser.username }}</span>
          <button class="auth-btn" @click="logout">退出</button>
        </div>
        
        <!-- 未登录状态显示登录注册按钮 -->
        <div v-else class="auth-buttons">
          <button class="auth-btn" @click="showLoginModal = true">登录</button>
          <button class="auth-btn primary" @click="showRegisterModal = true">注册</button>
        </div>
      </div>
      <!-- 欢迎页面 -->
      <section v-if="!selectedOperator && !selectedWeapon && activeSection === 'operators'" class="welcome-section">
        <div class="welcome-content">
          <div class="welcome-header">
            <h1 class="welcome-title">欢迎来到三角洲行动</h1>
            <p class="welcome-subtitle">选择你的干员和武器，开始战术任务</p>
          </div>
          
          <div class="game-stats">
            <div class="stat-card">
              <div class="stat-number">6</div>
              <div class="stat-label">可用干员</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">4</div>
              <div class="stat-label">战术武器</div>
            </div>
            <div class="stat-card">
              <div class="stat-number">∞</div>
              <div class="stat-label">战术组合</div>
            </div>
          </div>
          
          <div class="quick-start">
            <h3>快速开始</h3>
            <p>从左侧菜单选择"干员选择"开始配置你的小队</p>
            <button class="start-btn" @click="setActiveSection('operators'); handleRippleEffect($event)">
              立即开始
            </button>
          </div>
        </div>
      </section>

      <!-- 干员选择区域 -->
      <section v-if="activeSection === 'operators'" class="content-section">
        <div class="section-header">
          <h2 class="section-title">选择你的干员</h2>
          <p class="section-desc">每个干员都有独特的技能和作战风格</p>
        </div>
        
        <div class="horizontal-grid">
          <button 
            v-for="operator in operators" 
            :key="operator.id"
            class="horizontal-card operator-card"
            :class="{ active: selectedOperator === operator.name }"
            @click="selectOperator(operator)"
          >
            <div class="card-content">
              <div class="card-icon">{{ operator.icon }}</div>
              <div class="card-info">
                <h3 class="card-title">{{ operator.name }}</h3>
                <p class="card-desc">{{ operator.description }}</p>
                <div class="card-stats">
                  <span class="stat">攻击: {{ operator.attack }}</span>
                  <span class="stat">防御: {{ operator.defense }}</span>
                  <span class="stat">机动: {{ operator.mobility }}</span>
                </div>
              </div>
            </div>
          </button>
        </div>
      </section>

      <!-- 武器装备区域 -->
      <section v-if="activeSection === 'weapons'" class="content-section">
        <div class="section-header">
          <h2 class="section-title">选择你的武器</h2>
          <p class="section-desc">根据作战需求选择合适的武器装备</p>
        </div>
        
        <div class="horizontal-grid">
          <button 
            v-for="weapon in weapons" 
            :key="weapon.id"
            class="horizontal-card weapon-card"
            :class="{ active: selectedWeapon === weapon.name }"
            @click="selectWeapon(weapon)"
          >
            <div class="card-content">
              <div class="card-icon">{{ weapon.icon }}</div>
              <div class="card-info">
                <h3 class="card-title">{{ weapon.name }}</h3>
                <p class="card-desc">{{ weapon.description }}</p>
                <div class="card-stats">
                  <span class="stat">伤害: {{ weapon.damage }}</span>
                  <span class="stat">射速: {{ weapon.rate }}</span>
                  <span class="stat">精度: {{ weapon.accuracy }}</span>
                </div>
              </div>
            </div>
          </button>
        </div>
      </section>

      <!-- 战术配置区域 -->
      <section v-if="activeSection === 'tactics'" class="content-section">
        <div class="section-header">
          <h2 class="section-title">战术配置</h2>
          <p class="section-desc">根据你的选择制定作战策略</p>
        </div>
        
        <div class="tactics-panel">
          <div class="tactics-display">
            <h3>当前配置</h3>
            <div class="config-item">
              <span class="config-label">干员配置:</span>
              <span class="config-value">{{ selectedOperator || '请选择干员' }}</span>
            </div>
            <div class="config-item">
              <span class="config-label">武器配置:</span>
              <span class="config-value">{{ selectedWeapon || '请选择武器' }}</span>
            </div>
            <div class="config-item">
              <span class="config-label">战术建议:</span>
              <span class="config-value">{{ getTacticsAdvice() }}</span>
            </div>
          </div>
          
          <div class="mission-details">
            <h3>任务详情</h3>
            <div class="mission-grid">
              <div class="mission-card">
                <div class="mission-icon">🎯</div>
                <h4>主要目标</h4>
                <p>消灭敌方首领，获取情报数据</p>
              </div>
              <div class="mission-card">
                <div class="mission-icon">⏱️</div>
                <h4>时间限制</h4>
                <p>15分钟内完成所有任务</p>
              </div>
              <div class="mission-card">
                <div class="mission-icon">👥</div>
                <h4>队伍配置</h4>
                <p>4人小队协同作战</p>
              </div>
              <div class="mission-card">
                <div class="mission-icon">📊</div>
                <h4>难度等级</h4>
                <p>{{ getDifficultyLevel() }}</p>
              </div>
            </div>
          </div>
          
          <div class="team-composition">
            <h3>推荐队伍</h3>
            <div class="team-grid">
              <div class="team-member" v-for="member in getRecommendedTeam()" :key="member.role">
                <div class="member-icon">{{ member.icon }}</div>
                <div class="member-info">
                  <span class="member-role">{{ member.role }}</span>
                  <span class="member-weapon">{{ member.weapon }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <button class="launch-btn" @click="launchMission; handleRippleEffect($event)" :disabled="!selectedOperator || !selectedWeapon">
            🚀 开始任务
          </button>
        </div>
      </section>
    </main>
    
    <!-- 登录模态框 -->
    <div v-if="showLoginModal" class="modal-overlay" @click.self="showLoginModal = false">
      <div class="auth-modal">
        <h2>登录到三角洲行动</h2>
        <form class="auth-form" @submit.prevent="login">
          <div class="form-group">
            <label for="login-username">用户名</label>
            <input 
              id="login-username"
              v-model="loginForm.username"
              type="text"
              placeholder="请输入用户名"
              required
            >
          </div>
          <div class="form-group">
            <label for="login-password">密码</label>
            <input 
              id="login-password"
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              required
            >
          </div>
          <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
          <div class="modal-actions">
            <button type="submit" class="submit-btn auth-btn primary">登录</button>
          <button type="button" class="cancel-btn auth-btn" @click="showLoginModal = false">取消</button>
          </div>
        </form>
        <button class="modal-link" @click="showLoginModal = false; showRegisterModal = true">
          还没有账号？立即注册
        </button>
      </div>
    </div>
    
    <!-- 注册模态框 -->
    <div v-if="showRegisterModal" class="modal-overlay" @click.self="showRegisterModal = false">
      <div class="auth-modal">
        <h2>注册三角洲行动账号</h2>
        <form class="auth-form" @submit.prevent="register">
          <div class="form-group">
            <label for="register-username">用户名</label>
            <input 
              id="register-username"
              v-model="registerForm.username"
              type="text"
              placeholder="请设置用户名"
              required
            >
          </div>
          <div class="form-group">
            <label for="register-password">密码</label>
            <input 
              id="register-password"
              v-model="registerForm.password"
              type="password"
              placeholder="请设置密码"
              required
            >
          </div>
          <div class="form-group">
            <label for="register-confirm">确认密码</label>
            <input 
              id="register-confirm"
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              required
            >
          </div>
          <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
          <div class="modal-actions">
            <button type="submit" class="submit-btn auth-btn primary">注册</button>
          <button type="button" class="cancel-btn auth-btn" @click="showRegisterModal = false">取消</button>
          </div>
        </form>
        <button class="modal-link" @click="showRegisterModal = false; showLoginModal = true">
          已有账号？立即登录
        </button>
      </div>
    </div>

    <!-- 弹窗反馈 -->
    <div v-if="showFeedback" class="feedback-overlay" @click="closeFeedback">
      <div class="feedback-modal" @click.stop>
        <div class="feedback-header">
          <span class="feedback-icon">{{ feedbackData.icon }}</span>
          <h3>{{ feedbackData.title }}</h3>
        </div>
        <p class="feedback-message">{{ feedbackData.message }}</p>
        <button class="feedback-btn auth-btn primary" @click="closeFeedback">确认</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, onMounted } from 'vue'

// 注入全局通知服务
const notify = inject('notify', null)

const activeSection = ref('operators')
const selectedOperator = ref('')
const selectedWeapon = ref('')
const showFeedback = ref(false)
const feedbackData = ref({
  icon: '',
  title: '',
  message: ''
})

// 处理按钮波纹效果
function handleRippleEffect(event) {
  const button = event.currentTarget
  // 检查按钮是否有start-btn类
  if (button.classList.contains('start-btn')) {
    const circle = document.createElement('div')
    const diameter = Math.max(button.clientWidth, button.clientHeight)
    const radius = diameter / 2
    
    circle.classList.add('ripple')
    circle.style.width = circle.style.height = `${diameter}px`
    circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`
    circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`
    
    // 清除之前的波纹
    const ripple = button.querySelector('.ripple')
    if (ripple) ripple.remove()
    
    button.appendChild(circle)
  }
}

// 认证相关状态
const currentUser = ref(null)
const showLoginModal = ref(false)
const showRegisterModal = ref(false)
const loginForm = ref({
  username: '',
  password: ''
})
const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: ''
})
const errorMessage = ref('')

const operators = [
  {
    id: 1,
    name: '突击兵',
    icon: '⚔️',
    description: '高机动性攻击专家，擅长快速突击',
    attack: 85,
    defense: 60,
    mobility: 95
  },
  {
    id: 2,
    name: '侦察兵',
    icon: '🎯',
    description: '精准狙击与情报收集',
    attack: 90,
    defense: 50,
    mobility: 80
  },
  {
    id: 3,
    name: '支援兵',
    icon: '🛡️',
    description: '团队支援与防御专家',
    attack: 70,
    defense: 90,
    mobility: 60
  },
  {
    id: 4,
    name: '工程兵',
    icon: '🔧',
    description: '战术装备与爆破专家',
    attack: 75,
    defense: 70,
    mobility: 75
  },
  {
    id: 5,
    name: '医疗兵',
    icon: '🏥',
    description: '战场医疗与救援',
    attack: 60,
    defense: 80,
    mobility: 85
  },
  {
    id: 6,
    name: '重装兵',
    icon: '💥',
    description: '重火力压制专家',
    attack: 95,
    defense: 95,
    mobility: 40
  }
]

const weapons = [
  {
    id: 1,
    name: 'M4A1突击步枪',
    icon: '🔫',
    description: '美军标准制式步枪，平衡性能',
    damage: 85,
    rate: 90,
    accuracy: 95
  },
  {
    id: 2,
    name: 'AWP狙击步枪',
    icon: '🎯',
    description: '高精度狙击武器，一击必杀',
    damage: 100,
    rate: 20,
    accuracy: 100
  },
  {
    id: 3,
    name: 'MP5冲锋枪',
    icon: '🔫',
    description: '高射速近战武器，机动性强',
    damage: 65,
    rate: 95,
    accuracy: 80
  },
  {
    id: 4,
    name: 'M870霰弹枪',
    icon: '💥',
    description: '近距离杀伤性武器',
    damage: 95,
    rate: 30,
    accuracy: 70
  }
]

const setActiveSection = (section) => {
  activeSection.value = section
  // 使用全局通知服务
  if (notify) {
    notify({ type: 'info', message: `已切换到${section === 'operators' ? '干员选择' : section === 'weapons' ? '武器装备' : '战术配置'}` })
  }
}

const selectOperator = (operator) => {
  selectedOperator.value = operator.name
  feedbackData.value = {
    icon: operator.icon,
    title: `${operator.name} - 已选择`,
    message: `${operator.description}。攻击:${operator.attack} 防御:${operator.defense} 机动:${operator.mobility}`
  }
  showFeedback.value = true
}

const selectWeapon = (weapon) => {
  selectedWeapon.value = weapon.name
  feedbackData.value = {
    icon: weapon.icon,
    title: `${weapon.name} - 已装备`,
    message: `${weapon.description}。伤害:${weapon.damage} 射速:${weapon.rate} 精度:${weapon.accuracy}`
  }
  showFeedback.value = true
}

const getTacticsAdvice = () => {
  if (!selectedOperator || !selectedWeapon) {
    return '请先选择干员和武器'
  }
  
  const operator = operators.find(op => op.name === selectedOperator)
  const weapon = weapons.find(w => w.name === selectedWeapon)
  
  if (operator.name === '突击兵' && weapon.name === 'M4A1突击步枪') {
    return '适合快速突击作战，中距离交火优势明显'
  } else if (operator.name === '侦察兵' && weapon.name === 'AWP狙击步枪') {
    return '适合远距离精确打击，提供火力支援'
  } else if (operator.name === '重装兵' && weapon.name === 'M870霰弹枪') {
    return '适合近距离强攻，突破敌方防线'
  }
  
  return '配置合理，准备执行作战任务'
}

const getDifficultyLevel = () => {
  if (!selectedOperator || !selectedWeapon) return '简单'
  
  const operator = operators.find(op => op.name === selectedOperator)
  const totalStats = operator.attack + operator.defense + operator.mobility
  
  if (totalStats >= 250) return '困难'
  if (totalStats >= 200) return '中等'
  return '简单'
}

const getRecommendedTeam = () => {
  return [
    { role: '突击手', icon: '⚔️', weapon: 'M4A1突击步枪' },
    { role: '狙击手', icon: '🎯', weapon: 'AWP狙击步枪' },
    { role: '支援兵', icon: '🛡️', weapon: 'M870霰弹枪' },
    { role: '医疗兵', icon: '🏥', weapon: 'MP5冲锋枪' }
  ]
}

const launchMission = () => {
  if (selectedOperator.value && selectedWeapon.value) {
    feedbackData.value = {
      icon: '🚀',
      title: '任务启动',
      message: `${selectedOperator.value} + ${selectedWeapon.value} 配置已就绪，开始执行作战任务！`
    }
    showFeedback.value = true
  }
}

const closeFeedback = () => {
  showFeedback.value = false
}

// 认证相关方法
const checkAuth = () => {
  const user = localStorage.getItem('deltaForceUser')
  if (user) {
    currentUser.value = JSON.parse(user)
  }
}

const login = () => {
  errorMessage.value = ''
  
  if (!loginForm.value.username || !loginForm.value.password) {
    errorMessage.value = '请输入用户名和密码'
    return
  }
  
  // 模拟登录验证 - 在实际应用中应该调用API
  const users = JSON.parse(localStorage.getItem('deltaForceUsers') || '[]')
  const user = users.find(u => u.username === loginForm.value.username && u.password === loginForm.value.password)
  
  if (user) {
    currentUser.value = user
    localStorage.setItem('deltaForceUser', JSON.stringify(user))
    showLoginModal.value = false
    loginForm.value = { username: '', password: '' }
    
    if (notify) {
      notify({ type: 'success', message: `欢迎回来，${user.username}！` })
    }
  } else {
    errorMessage.value = '用户名或密码错误'
  }
}

const register = () => {
  errorMessage.value = ''
  
  if (!registerForm.value.username || !registerForm.value.password) {
    errorMessage.value = '请输入用户名和密码'
    return
  }
  
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    errorMessage.value = '两次输入的密码不一致'
    return
  }
  
  // 模拟注册 - 在实际应用中应该调用API
  const users = JSON.parse(localStorage.getItem('deltaForceUsers') || '[]')
  const existingUser = users.find(u => u.username === registerForm.value.username)
  
  if (existingUser) {
    errorMessage.value = '用户名已存在'
    return
  }
  
  const newUser = {
    username: registerForm.value.username,
    password: registerForm.value.password,
    id: Date.now()
  }
  
  users.push(newUser)
  localStorage.setItem('deltaForceUsers', JSON.stringify(users))
  
  // 自动登录新用户
  currentUser.value = newUser
  localStorage.setItem('deltaForceUser', JSON.stringify(newUser))
  
  showRegisterModal.value = false
  registerForm.value = { username: '', password: '', confirmPassword: '' }
  
  if (notify) {
    notify({ type: 'success', message: `注册成功，欢迎 ${newUser.username}！` })
  }
}

const logout = () => {
  currentUser.value = null
  localStorage.removeItem('deltaForceUser')
  
  if (notify) {
    notify({ type: 'info', message: '已安全登出' })
  }
}

// 初始化时检查认证状态
onMounted(() => {
  checkAuth()
})
</script>

<style scoped>
/* 主布局 - 电脑端专用 */
.delta-force-horizontal {
  display: flex;
  min-height: 100vh;
  background-color: transparent;
  color: var(--color-text-primary);
  font-family: var(--font-family-base);
  font-size: var(--desktop-font-size);
}

/* 左侧导航栏 - 电脑端专用 */
.sidebar {
  width: 280px;
  background-color: rgba(32, 32, 32, 0.7);
  border-right: 1px solid var(--color-divider);
  padding: var(--spacing-xl);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xl);
  box-shadow: var(--shadow-md);
}

.logo-section {
  text-align: center;
  padding-bottom: var(--spacing-2xl);
  border-bottom: 1px solid var(--color-divider);
}

.game-logo {
  font-size: var(--font-size-2xl);
  font-weight: bold;
  color: var(--color-primary);
  text-shadow: 0 0 10px var(--color-primary-glow);
  letter-spacing: 2px;
}

.game-subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: var(--spacing-md);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.nav-item {
  background: transparent;
  border: 1px solid var(--color-divider);
  color: var(--color-text-secondary);
  padding: var(--spacing-lg);
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  font-size: var(--font-size-md);
  font-weight: 500;
}

.nav-item:hover {
  border-color: var(--color-primary);
  background-color: var(--color-bg-hover);
  transform: translateX(4px);
}

.nav-item.active {
  border-color: var(--color-primary);
  background-color: var(--color-bg-active);
  color: var(--color-primary);
}

.nav-icon {
  font-size: var(--font-size-xl);
  width: 28px;
  text-align: center;
}

.status-panel {
  margin-top: auto;
  padding-top: var(--spacing-2xl);
  border-top: 1px solid var(--color-divider);
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm) 0;
  font-size: var(--font-size-sm);
  margin-bottom: var(--spacing-sm);
}

.status-label {
  color: var(--color-text-secondary);
}

.status-value {
  color: var(--color-primary);
  font-weight: bold;
}

/* 认证区域样式 */
.auth-area {
  position: absolute;
  top: var(--spacing-xl);
  right: var(--spacing-xl);
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
  z-index: 100;
}

.auth-user {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  background-color: transparent;
  border: 1px solid var(--color-divider);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 20px;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  box-shadow: var(--shadow-sm);
}

.auth-user span {
  color: var(--color-primary);
  font-weight: bold;
}

.auth-buttons {
  display: flex;
  gap: var(--spacing-md);
}

.auth-btn {
  background: transparent;
  border: 1px solid var(--color-primary);
  color: var(--color-primary);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 20px;
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.auth-btn:hover {
  background-color: var(--color-primary);
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px var(--color-primary-glow);
}

.auth-btn.primary {
  background-color: var(--color-primary);
  color: #ffffff;
}

.auth-btn.primary:hover {
  background-color: var(--color-primary-hover);
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
}

.auth-modal {
  background-color: rgba(42, 42, 42, 0.85);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  padding: var(--spacing-2xl);
  max-width: 400px;
  width: 90%;
  text-align: center;
  box-shadow: 0 0 40px var(--color-primary-glow-light);
  animation: modal-appear 0.3s ease-out;
}

.auth-modal h2 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-xl);
  font-size: var(--font-size-2xl);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
}

.form-group {
  text-align: left;
}

.form-group label {
  display: block;
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-sm);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.form-group input {
  width: 100%;
  background-color: var(--color-bg-primary);
  border: 1px solid var(--color-divider);
  border-radius: 6px;
  padding: var(--spacing-md);
  color: var(--color-text-primary);
  font-size: var(--font-size-md);
  transition: all var(--transition-fast);
}

.form-group input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-glow-light);
}

.error-message {
  color: #ff4d4f;
  font-size: var(--font-size-sm);
  margin-top: var(--spacing-xs);
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.modal-actions button {
  padding: var(--spacing-md);
  border-radius: 6px;
  font-size: var(--font-size-md);
  font-weight: bold;
  cursor: pointer;
  transition: all var(--transition-fast);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.modal-actions .submit-btn {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
  color: #ffffff;
  border: none;
}

.modal-actions .submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px var(--color-primary-glow);
}

.modal-actions .cancel-btn {
  background: transparent;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-divider);
}

.modal-actions .cancel-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.modal-link {
  color: var(--color-primary);
  background: none;
  border: none;
  cursor: pointer;
  font-size: var(--font-size-sm);
  text-decoration: underline;
  margin-top: var(--spacing-md);
}

.modal-link:hover {
  color: var(--color-primary-hover);
}

/* 右侧主内容区 - 电脑端专用 */
.main-content {
  flex: 1;
  padding: var(--spacing-2xl);
  overflow-y: auto;
  background-color: transparent;
  position: relative;
}

/* 欢迎页面 - 电脑端专用 */
.welcome-section {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.welcome-content {
  text-align: center;
  max-width: 800px;
}

.welcome-header {
  margin-bottom: var(--spacing-3xl);
}

.welcome-title {
  font-size: var(--font-size-4xl);
  color: var(--color-primary);
  margin-bottom: var(--spacing-xl);
  text-shadow: 0 0 20px var(--color-primary-glow);
  letter-spacing: 2px;
}

.welcome-subtitle {
  font-size: var(--font-size-lg);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-2xl);
}

.game-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-2xl);
  margin-bottom: var(--spacing-3xl);
}

.stat-card {
  background-color: rgba(32, 32, 32, 0.7);
  border: 1px solid var(--color-divider);
  border-radius: 12px;
  padding: var(--spacing-2xl);
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.stat-card:hover {
  border-color: var(--color-primary);
  transform: translateY(-5px);
  box-shadow: var(--shadow-md);
}

.stat-number {
  font-size: var(--font-size-3xl);
  color: var(--color-primary);
  font-weight: bold;
  margin-bottom: var(--spacing-md);
}

.stat-label {
  font-size: var(--font-size-md);
  color: var(--color-text-secondary);
}

.quick-start {
  background-color: rgba(32, 32, 32, 0.7);
  border: 1px solid var(--color-divider);
  border-radius: 12px;
  padding: var(--spacing-2xl);
  max-width: 400px;
  margin: 0 auto;
  box-shadow: var(--shadow-sm);
}

.quick-start h3 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-lg);
  font-size: var(--font-size-xl);
}

.quick-start p {
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-xl);
}

.start-btn {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
  color: #ffffff;
  border: none;
  padding: var(--spacing-lg) var(--spacing-xl);
  font-size: var(--font-size-md);
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px var(--color-primary-glow);
}

/* 内容区域 - 电脑端专用 */
.content-section {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.section-header {
  margin-bottom: var(--spacing-2xl);
  padding-bottom: var(--spacing-lg);
  border-bottom: 1px solid var(--color-divider);
}

.section-title {
  font-size: var(--font-size-3xl);
  color: var(--color-primary);
  margin-bottom: var(--spacing-md);
  text-shadow: 0 0 10px var(--color-primary-glow);
}

.section-desc {
  color: var(--color-text-secondary);
  font-size: var(--font-size-md);
}

/* 水平网格 - 电脑端专用 */
.horizontal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: var(--spacing-xl);
  width: 100%;
}

.horizontal-card {
  background-color: rgba(42, 42, 42, 0.85);
  border: 1px solid var(--color-divider);
  border-radius: 12px;
  padding: var(--spacing-xl);
  cursor: pointer;
  transition: all var(--transition-fast);
  min-width: 300px;
  max-width: 350px;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.horizontal-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, var(--color-primary-glow-light), transparent);
  transition: left 0.5s;
}

.horizontal-card:hover::before {
  left: 100%;
}

.horizontal-card:hover {
  transform: translateY(-5px);
  border-color: var(--color-primary);
  box-shadow: var(--shadow-md);
}

.horizontal-card.active {
  border-color: var(--color-primary);
  background-color: var(--color-bg-active);
}

.card-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.card-icon {
  font-size: var(--font-size-3xl);
  flex-shrink: 0;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: var(--font-size-xl);
  color: var(--color-primary);
  margin-bottom: var(--spacing-md);
  font-weight: bold;
}

.card-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-md);
  line-height: 1.4;
}

.card-stats {
  display: flex;
  gap: var(--spacing-lg);
  font-size: var(--font-size-xs);
}

.stat {
  color: var(--color-text-muted);
}

/* 战术面板样式 - 电脑端专用 */
.tactics-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xl);
  max-width: 1200px;
  margin: 0 auto;
}

.tactics-display {
  background-color: rgba(32, 32, 32, 0.7);
  border: 1px solid var(--color-divider);
  border-radius: 12px;
  padding: var(--spacing-2xl);
  text-align: center;
  margin-bottom: var(--spacing-2xl);
  box-shadow: var(--shadow-sm);
}

.tactics-display h3 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-lg);
  font-size: var(--font-size-xl);
}

.config-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--color-divider);
  transition: background-color var(--transition-fast);
}

.config-item:hover {
  background-color: var(--color-bg-hover);
}

.config-item:last-child {
  border-bottom: none;
}

.config-label {
  color: var(--color-text-secondary);
  font-size: var(--font-size-md);
}

.config-value {
  color: var(--color-primary);
  font-weight: bold;
  font-size: var(--font-size-md);
}

/* 任务详情样式 - 电脑端专用 */
.mission-details {
  margin-bottom: var(--spacing-2xl);
}

.mission-details h3 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-xl);
  font-size: var(--font-size-xl);
  text-align: center;
}

.mission-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-lg);
}

.mission-card {
  background-color: rgba(32, 32, 32, 0.7);
  border: 1px solid var(--color-divider);
  border-radius: 12px;
  padding: var(--spacing-xl);
  text-align: center;
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.mission-card:hover {
  border-color: var(--color-primary);
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}

.mission-icon {
  font-size: var(--font-size-3xl);
  margin-bottom: var(--spacing-lg);
}

.mission-card h4 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-lg);
}

.mission-card p {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

/* 团队组成样式 - 电脑端专用 */
.team-composition {
  margin-bottom: var(--spacing-2xl);
}

.team-composition h3 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-xl);
  font-size: var(--font-size-xl);
  text-align: center;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-lg);
}

.team-member {
  background-color: rgba(32, 32, 32, 0.7);
  border: 1px solid var(--color-divider);
  border-radius: 8px;
  padding: var(--spacing-lg);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  transition: all var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.team-member:hover {
  border-color: var(--color-primary);
  background-color: var(--color-bg-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.member-icon {
  font-size: var(--font-size-xl);
  flex-shrink: 0;
}

.member-info {
  display: flex;
  flex-direction: column;
}

.member-role {
  color: var(--color-primary);
  font-weight: bold;
  font-size: var(--font-size-sm);
}

.member-weapon {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

/* 启动按钮样式 - 电脑端专用 */
.launch-btn {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
  color: #ffffff;
  border: none;
  padding: var(--spacing-lg) var(--spacing-2xl);
  font-size: var(--font-size-lg);
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
  width: 100%;
  text-transform: uppercase;
  letter-spacing: 1px;
  box-shadow: var(--shadow-sm);
}

.launch-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px var(--color-primary-glow);
}

.launch-btn:active:not(:disabled) {
  transform: translateY(0);
}

.launch-btn:disabled {
  background-color: var(--color-bg-secondary);
  color: var(--color-text-muted);
  cursor: not-allowed;
  box-shadow: none;
}

/* 弹窗样式 - 电脑端专用 */
.feedback-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.feedback-modal {
  background-color: rgba(32, 32, 32, 0.7);
  border: 2px solid var(--color-primary);
  border-radius: 12px;
  padding: var(--spacing-2xl);
  max-width: 500px;
  text-align: center;
  box-shadow: 0 0 40px var(--color-primary-glow-light);
  animation: modal-appear 0.3s ease-out;
}

@keyframes modal-appear {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.feedback-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.feedback-icon {
  font-size: 3rem;
  color: var(--color-primary);
  filter: drop-shadow(0 0 10px var(--color-primary-glow));
}

.feedback-modal h3 {
  color: var(--color-primary);
  margin: 0;
  font-size: var(--font-size-xl);
}

.feedback-message {
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-xl);
  line-height: 1.6;
  font-size: var(--font-size-md);
}

.feedback-btn {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
  color: #ffffff;
  border: none;
  padding: var(--spacing-md) var(--spacing-xl);
  font-weight: bold;
  border-radius: 6px;
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: var(--font-size-md);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.feedback-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px var(--color-primary-glow);
}

/* 大屏幕响应式调整 */
@media screen and (min-width: 1400px) {
  .horizontal-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--spacing-2xl);
  }
  
  .mission-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>