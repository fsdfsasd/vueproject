<template>
  <div class="delta-force-horizontal">
    <!-- 左侧导航栏 -->
    <nav class="sidebar">
      <div class="logo-section">
        <div class="game-logo">△ FORCE</div>
        <div class="game-subtitle">三角洲行动</div>
      </div>
      
      <div class="nav-menu">
        <button class="nav-item" :class="{ active: activeSection === 'operators' }" @click="setActiveSection('operators')">
          <span class="nav-icon">👥</span>
          干员选择
        </button>
        <button class="nav-item" :class="{ active: activeSection === 'weapons' }" @click="setActiveSection('weapons')">
          <span class="nav-icon">🔫</span>
          武器装备
        </button>
        <button class="nav-item" :class="{ active: activeSection === 'items' }" @click="setActiveSection('items')">
          <span class="nav-icon">🎒</span>
          战术道具
        </button>
        <button class="nav-item" :class="{ active: activeSection === 'maps' }" @click="setActiveSection('maps')">
          <span class="nav-icon">🗺️</span>
          地图选择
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
        <div class="status-item">
          <span class="status-label">战术道具</span>
          <span class="status-value">{{ selectedItem || '未选择' }}</span>
        </div>
      </div>
    </nav>

    <!-- 右侧主内容区 -->
    <main class="main-content">
      <!-- 认证区域 -->
      <div class="auth-area">
        <!-- 已登录状态显示用户信息 -->
        <div v-if="currentUser" class="auth-user">
          <router-link to="/profile" class="user-avatar">
            <span>{{ currentUser.avatar || '👤' }}</span>
          </router-link>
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
      <section v-if="!selectedOperator && !selectedWeapon && activeSection === 'operators'" class="welcome-section section-transition">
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

      <!-- 战术道具选择区域 -->
      <section v-if="activeSection === 'items'" class="content-section section-transition">
        <div class="section-header">
          <h2 class="section-title">选择战术道具</h2>
          <p class="section-desc">每个道具都有特殊效果，请选择与干员兼容的道具</p>
        </div>
        
        <div class="horizontal-grid">
          <button 
            v-for="item in items" 
            :key="item.id"
            class="horizontal-card item-card"
            :class="{ 
              active: selectedItem === item.name,
              incompatible: selectedOperator && !item.compatibleWith.includes(selectedOperator)
            }"
            @click="selectItem(item)"
          >
            <div class="card-content">
              <div class="card-icon">{{ item.icon }}</div>
              <div class="card-info">
                <h3 class="card-title">{{ item.name }}</h3>
                <p class="card-desc">{{ item.description }}</p>
                <div class="card-details">
                  <span class="detail-item">🎯 {{ item.effect }}</span>
                  <span class="detail-item">⏱️ 冷却: {{ item.cooldown }}</span>
                  <div class="compatibility-info">
                    <span>🤝 兼容:</span>
                    <span v-for="(comp, index) in item.compatibleWith" :key="index" class="compatibility-tag">
                      {{ comp }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </button>
        </div>
        
        <div class="compatibility-tip" v-if="selectedOperator">
          💡 当前干员: <strong>{{ selectedOperator }}</strong>，请选择兼容的道具
        </div>
        <div class="compatibility-tip" v-else>
          ⚠️ 请先选择干员，再选择道具
        </div>
      </section>

      <!-- 干员选择区域 -->
      <section v-if="activeSection === 'operators'" class="content-section section-transition">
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
                <!-- 干员技能信息 -->
                <div class="card-skill" v-if="operator.skill">
                  <div class="skill-info">
                    <span class="skill-icon">🔥</span>
                    <span class="skill-name">{{ operator.skill.name }}</span>
                    <span class="skill-cooldown">{{ operator.skill.cooldown }}</span>
                  </div>
                  <p class="skill-desc">{{ operator.skill.description }}</p>
                  <span class="skill-effect">效果: {{ operator.skill.effect }}</span>
                </div>
              </div>
            </div>
          </button>
        </div>
      </section>

      <!-- 武器装备区域 -->
      <section v-if="activeSection === 'weapons'" class="content-section section-transition">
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
                <!-- 武器特殊能力 -->
                <div class="card-special" v-if="weapon.specialAbility">
                  <div class="special-info">
                    <span class="special-icon">✨</span>
                    <span class="special-name">{{ weapon.specialAbility }}</span>
                  </div>
                  <p class="special-desc">{{ weapon.specialDescription }}</p>
                </div>
              </div>
            </div>
          </button>
        </div>
      </section>

      <!-- 地图选择区域 -->
      <section v-if="activeSection === 'maps'" class="content-section section-transition">
        <div class="section-header">
          <h2 class="section-title">选择作战地图</h2>
          <p class="section-desc">不同的地图适合不同的战术策略</p>
        </div>
        
        <div class="horizontal-grid">
          <button 
            v-for="map in maps" 
            :key="map.id"
            class="horizontal-card map-card"
            :class="{ active: selectedMap === map.name }"
            @click="selectMap(map)"
          >
            <div class="card-content">
              <div class="card-icon">{{ map.icon }}</div>
              <div class="card-info">
                <h3 class="card-title">{{ map.name }}</h3>
                <p class="card-desc">{{ map.description }}</p>
                <div class="card-stats">
                  <span class="stat">复杂度: {{ map.complexity }}</span>
                  <span class="stat">推荐人数: {{ map.recommendedPlayers }}</span>
                </div>
              </div>
            </div>
          </button>
        </div>
        
        <div v-if="selectedMap" class="map-details">
          <h3>地图详情</h3>
          <p>{{ getMapDetails() }}</p>
          <div class="map-tactics">
            <h4>战术建议</h4>
            <p>{{ getMapTacticsAdvice() }}</p>
          </div>
          
          <div v-if="selectedOperator && selectedWeapon" class="mission-readiness">
            <h4>任务准备就绪</h4>
            <div class="mission-loadout">
              <div class="loadout-item">
                <span class="loadout-label">干员:</span>
                <span class="loadout-value">{{ selectedOperator }}</span>
              </div>
              <div class="loadout-item">
                <span class="loadout-label">武器:</span>
                <span class="loadout-value">{{ selectedWeapon }}</span>
              </div>
              <div class="loadout-item">
                <span class="loadout-label">道具:</span>
                <span class="loadout-value">{{ selectedItem || '未装备' }}</span>
              </div>
              <div class="loadout-item">
                <span class="loadout-label">地图:</span>
                <span class="loadout-value">{{ selectedMap }}</span>
              </div>
            </div>
            <button class="launch-btn" @click="launchMission; handleRippleEffect($event)">
              🚀 开始任务
            </button>
          </div>
          
          <div v-else class="mission-not-ready">
            <p class="warning">请先选择干员、武器和地图才能开始任务</p>
          </div>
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
            <!-- 密码强度指示器 -->
            <div class="password-strength">
              <div class="strength-label">密码强度：</div>
              <div class="strength-bars">
                <div 
                  v-for="n in 4" 
                  :key="n"
                  :class="['strength-bar', getStrengthClass(n)]"
                ></div>
              </div>
              <div class="strength-text">{{ getStrengthText() }}</div>
            </div>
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

    <!-- 视频播放器 -->
    <div v-if="showVideoPlayer" class="video-overlay" @click="closeVideoPlayer">
      <div class="video-container" @click.stop>
        <video ref="missionVideo" :src="currentVideoUrl" autoplay controls @ended="onVideoEnded"></video>
        <button class="close-video-btn" @click="closeVideoPlayer">✕</button>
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
const selectedMap = ref('')
const selectedItem = ref('')
const showFeedback = ref(false)
const showVideoPlayer = ref(false)
const currentVideoUrl = ref('')
const missionVideo = ref(null)
const feedbackData = ref({
  icon: '',
  title: '',
  message: ''
})

// 在组件挂载后初始化
onMounted(() => {
  // 初始化干员技能
  updateOperatorsWithSkills()
})

// 选择道具
const selectItem = (item) => {
  // 检查道具是否与当前选择的干员兼容
  if (selectedOperator.value) {
    const operator = operators.find(op => op.name === selectedOperator.value)
    if (item.compatibleWith.includes(operator.name)) {
      selectedItem.value = item.name
      feedbackData.value = {
        icon: item.icon,
        title: `${item.name} - 已装备`,
        message: `${item.description}\n效果: ${item.effect}\n冷却时间: ${item.cooldown}`
      }
      showFeedback.value = true
    } else {
      feedbackData.value = {
        icon: '❌',
        title: '装备失败',
        message: `${item.name} 与 ${operator.name} 不兼容，请选择兼容的道具`
      }
      showFeedback.value = true
    }
  } else {
    feedbackData.value = {
      icon: '⚠️',
      title: '提示',
      message: '请先选择干员，再选择道具'
    }
    showFeedback.value = true
  }
}

// 地图数据
const maps = [
  {
    id: 1,
    name: '零号大坝',
    icon: '💧',
    description: '位于山区的大型水坝设施，具有复杂的内部结构',
    complexity: '高',
    recommendedPlayers: '4-6人',
    terrain: '混合地形',
    keyFeatures: ['水下通道', '控制塔', '发电站'],
    tactics: '适合协同作战，需要团队配合'
  },
  {
    id: 2,
    name: '长工溪谷',
    icon: '🏞️',
    description: '狭长的山谷地形，两侧高山环绕，中间有河流穿过',
    complexity: '中等',
    recommendedPlayers: '3-5人',
    terrain: '室外开阔',
    keyFeatures: ['桥梁', '瞭望点', '丛林掩护'],
    tactics: '适合狙击手和侦察兵发挥'
  },
  {
    id: 3,
    name: '航天基地',
    icon: '🚀',
    description: '废弃的航天发射基地，包含多个大型建筑物',
    complexity: '高',
    recommendedPlayers: '5-7人',
    terrain: '建筑密集',
    keyFeatures: ['发射台', '控制中心', '地下设施'],
    tactics: '室内近距离作战为主'
  },
  {
    id: 4,
    name: '巴克什',
    icon: '🏜️',
    description: '沙漠中的古老城市，迷宫般的街道和建筑',
    complexity: '极高',
    recommendedPlayers: '4-6人',
    terrain: '城市巷战',
    keyFeatures: ['市集', '清真寺', '地下通道'],
    tactics: '需要良好的方向感和团队沟通'
  },
  {
    id: 5,
    name: '潮汐监狱',
    icon: '🏛️',
    description: '位于海边的废弃监狱，涨潮时部分区域会被淹没',
    complexity: '中等',
    recommendedPlayers: '3-5人',
    terrain: '半开放半封闭',
    keyFeatures: ['牢房区', '瞭望塔', '海岸线'],
    tactics: '注意水位变化对战术的影响'
  }
]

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

// 密码强度评估函数
const checkPasswordStrength = (password) => {
  let strength = 0
  
  // 长度检查
  if (password.length >= 8) strength++
  if (password.length >= 12) strength++
  
  // 复杂度检查
  if (/[a-z]/.test(password)) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  if (/[^a-zA-Z0-9]/.test(password)) strength++
  
  // 映射到4级强度
  if (strength <= 2) return 1 // 弱
  if (strength <= 4) return 2 // 中
  if (strength <= 5) return 3 // 强
  return 4 // 非常强
}

// 获取强度等级对应的CSS类
const getStrengthClass = (level) => {
  const strength = checkPasswordStrength(registerForm.value.password)
  if (strength >= level) {
    if (level === 1) return 'weak'
    if (level === 2) return 'medium'
    if (level === 3) return 'strong'
    if (level === 4) return 'very-strong'
  }
  return 'empty'
}

// 获取强度文本提示
const getStrengthText = () => {
  const password = registerForm.value.password
  if (!password) return ''
  
  const strength = checkPasswordStrength(password)
  switch (strength) {
    case 1:
      return '弱 - 建议使用更长且包含字母和数字的密码'
    case 2:
      return '中 - 建议添加大写字母和特殊字符'
    case 3:
      return '强 - 良好的密码强度'
    case 4:
      return '非常强 - 优秀的密码强度'
    default:
      return ''
  }
}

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

// 战术道具系统
const items = [
  {
    id: 1,
    name: '闪光弹',
    icon: '💥',
    description: '造成短暂致盲，干扰敌方视线',
    effect: '增加任务成功率10%',
    cooldown: '30秒',
    compatibleWith: ['突击兵', '侦察兵']
  },
  {
    id: 2,
    name: '烟雾弹',
    icon: '🌫️',
    description: '生成烟雾屏障，提供掩护',
    effect: '减少任务失败率15%',
    cooldown: '45秒',
    compatibleWith: ['支援兵', '工程兵']
  },
  {
    id: 3,
    name: '医疗包',
    icon: '🏥',
    description: '恢复生命值，延长作战时间',
    effect: '任务失败时额外获得30点分数',
    cooldown: '60秒',
    compatibleWith: ['医疗兵', '重装兵']
  },
  {
    id: 4,
    name: 'C4炸药',
    icon: '💣',
    description: '高威力炸药，可摧毁坚固目标',
    effect: '对特定任务目标造成双倍伤害',
    cooldown: '90秒',
    compatibleWith: ['工程兵', '突击兵']
  },
  {
    id: 5,
    name: '侦察无人机',
    icon: '🛸',
    description: '提供战场情报，标记敌人位置',
    effect: '获取额外10%任务分数',
    cooldown: '40秒',
    compatibleWith: ['侦察兵', '支援兵']
  }
]

// 武器系统
const weapons = [
  {
    id: 1,
    name: 'M4A1突击步枪',
    icon: '🔫',
    description: '美军标准制式步枪，平衡性能',
    damage: 85,
    rate: 90,
    accuracy: 95,
    specialAbility: '战术切换',
    specialDescription: '可在单发和全自动模式间切换'
  },
  {
    id: 2,
    name: 'AWP狙击步枪',
    icon: '🎯',
    description: '高精度狙击武器，一击必杀',
    damage: 100,
    rate: 20,
    accuracy: 100,
    specialAbility: '屏息瞄准',
    specialDescription: '提高远距离射击精度'
  },
  {
    id: 3,
    name: 'MP5冲锋枪',
    icon: '🔫',
    description: '高射速近战武器，机动性强',
    damage: 65,
    rate: 95,
    accuracy: 80,
    specialAbility: '快速换弹',
    specialDescription: '减少换弹时间50%'
  },
  {
    id: 4,
    name: 'M870霰弹枪',
    icon: '💥',
    description: '近距离杀伤性武器',
    damage: 95,
    rate: 30,
    accuracy: 70,
    specialAbility: '破门专家',
    specialDescription: '对障碍物造成额外伤害'
  }
]

// 干员技能系统
const updateOperatorsWithSkills = () => {
  operators.forEach(operator => {
    switch (operator.name) {
      case '突击兵':
        operator.skill = {
          name: '战术冲刺',
          description: '短时间内提升移动速度30%，可快速接近或撤离战场',
          cooldown: '40秒',
          effect: '增加机动性至130'
        }
        break
      case '侦察兵':
        operator.skill = {
          name: '侦察标记',
          description: '标记视野内敌人，为团队提供目标位置信息',
          cooldown: '35秒',
          effect: '提升团队命中率15%'
        }
        break
      case '支援兵':
        operator.skill = {
          name: '部署掩体',
          description: '设置临时掩体，提供防护并可作为战术支点',
          cooldown: '50秒',
          effect: '为附近队友提供20点额外防御'
        }
        break
      case '工程兵':
        operator.skill = {
          name: '快速部署',
          description: '加速放置或拆除战术装备，包括炸药和陷阱',
          cooldown: '30秒',
          effect: '装备操作速度提升100%'
        }
        break
      case '医疗兵':
        operator.skill = {
          name: '战场救援',
          description: '恢复队友生命值，并在短时间内提升其防御能力',
          cooldown: '45秒',
          effect: '恢复队友50%生命值'
        }
        break
      case '重装兵':
        operator.skill = {
          name: '重型护甲',
          description: '激活重型护甲，大幅提升防御力但降低移动速度',
          cooldown: '60秒',
          effect: '防御提升至130，机动性降至20'
        }
        break
    }
  })
}

const setActiveSection = (section) => {
  activeSection.value = section
  // 使用全局通知服务
  if (notify) {
    notify({ type: 'info', message: `已切换到${section === 'operators' ? '干员选择' : section === 'weapons' ? '武器装备' : '地图选择'}` })
  }
}

// 选择地图
const selectMap = (map) => {
  selectedMap.value = map.name
  feedbackData.value = {
    icon: map.icon,
    title: `已选择 ${map.name}`,
    message: `${map.description}\n地形复杂度: ${map.complexity}\n推荐人数: ${map.recommendedPlayers}`
  }
  showFeedback.value = true
}

// 获取地图详情
const getMapDetails = () => {
  if (!selectedMap.value) return ''
  const map = maps.find(m => m.name === selectedMap.value)
  if (map) {
    return `${map.description} 该地图包含${map.keyFeatures.join('、')}等关键区域。`
  }
  return ''
}

// 获取地图战术建议
const getMapTacticsAdvice = () => {
  if (!selectedMap.value) return ''
  const map = maps.find(m => m.name === selectedMap.value)
  if (map && selectedOperator.value && selectedWeapon.value) {
    const operator = operators.find(op => op.name === selectedOperator.value)
    const weapon = weapons.find(w => w.name === selectedWeapon.value)
    
    // 根据地图和所选配置提供建议
    if (map.name === '零号大坝') {
      if (operator.name === '工程兵' && weapon.name === 'M4A1突击步枪') {
        return '工程兵在此地图可以发挥爆破特长，M4A1的平衡性很适合复杂地形作战。'
      }
    } else if (map.name === '长工溪谷') {
      if (operator.name === '侦察兵' && weapon.name === 'AWP狙击步枪') {
        return '侦察兵和AWP狙击步枪组合在溪谷地形中可以占据制高点，提供远程支援。'
      }
    } else if (map.name === '航天基地') {
      if (operator.name === '重装兵' && weapon.name === 'M870霰弹枪') {
        return '航天基地的室内环境适合重装兵和霰弹枪组合进行近距离突击。'
      }
    } else if (map.name === '巴克什') {
      if (operator.name === '医疗兵' && weapon.name === 'MP5冲锋枪') {
        return '在巴克什的迷宫街道中，医疗兵能有效保障团队生存，MP5的高射速适合巷战。'
      }
    } else if (map.name === '潮汐监狱') {
      if (operator.name === '支援兵' && weapon.name === 'MP5冲锋枪') {
        return '潮汐监狱的复杂环境需要支援兵提供防御，MP5适合应对各种距离的威胁。'
      }
    }
    
    return `${map.tactics}当前配置与地图适配性良好。`
  }
  return map?.tactics || ''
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

// 打开视频播放器并播放对应地图的视频
const openVideoPlayer = (videoPath) => {
  currentVideoUrl.value = videoPath
  showVideoPlayer.value = true
}

// 关闭视频播放器
const closeVideoPlayer = () => {
  showVideoPlayer.value = false
  if (missionVideo.value) {
    missionVideo.value.pause()
    missionVideo.value.currentTime = 0
  }
}

// 视频播放结束后继续执行任务
const onVideoEnded = () => {
  closeVideoPlayer()
  // 显示任务启动反馈
  feedbackData.value = {
    icon: '🚀',
    title: '任务启动',
    message: `${selectedOperator.value} + ${selectedWeapon.value} 配置已就绪，在${selectedMap.value}开始执行作战任务！`
  }
  showFeedback.value = true
  
  // 如果用户已登录，记录任务启动，并模拟任务完成
  if (currentUser.value) {
    // 延迟1秒显示任务完成结果
    setTimeout(() => {
      saveBattleRecord()
    }, 1000)
  }
}

const launchMission = () => {
  if (selectedOperator.value && selectedWeapon.value && selectedMap.value) {
    // 构建任务启动消息，包含所有已选装备
    let missionMessage = `${selectedOperator.value} + ${selectedWeapon.value}`
    if (selectedItem.value) {
      missionMessage += ` + ${selectedItem.value}`
    }
    missionMessage += ` 配置已就绪，在${selectedMap.value}开始执行作战任务！`
    
    // 检查是否是需要播放视频的地图
    if (selectedMap.value === '零号大坝') {
      openVideoPlayer('/src/assets/静态资源/零号大坝.mp4')
    } else if (selectedMap.value === '长工溪谷') {
      openVideoPlayer('/src/assets/静态资源/长工溪谷.mp4')
    } else {
      // 其他地图直接显示任务启动反馈
      feedbackData.value = {
        icon: '🚀',
        title: '任务启动',
        message: missionMessage
      }
      showFeedback.value = true
      
      // 如果用户已登录，记录任务启动，并模拟任务完成
      if (currentUser.value) {
        // 延迟1秒显示任务完成结果
        setTimeout(() => {
          saveBattleRecord()
        }, 1000)
      }
    }
  }
}

// 保存战绩记录
const saveBattleRecord = () => {
  if (!currentUser.value || !selectedOperator.value || !selectedWeapon.value) return
  
  // 基础成功率
  let successRate = 0.8
  let bonusScore = 0
  let itemEffect = ''
  
  // 应用道具效果
  if (selectedItem.value) {
    const item = items.find(i => i.name === selectedItem.value)
    if (item) {
      switch (item.name) {
        case '闪光弹':
          successRate += 0.1 // 增加10%成功率
          itemEffect = '使用闪光弹干扰敌人视线，提高作战效率'
          break
        case '烟雾弹':
          successRate += 0.15 // 增加15%成功率
          itemEffect = '使用烟雾弹提供掩护，减少受伤风险'
          break
        case '医疗包':
          // 医疗包在失败时提供额外分数
          itemEffect = '携带医疗包保证战场生存能力'
          break
        case 'C4炸药':
          successRate += 0.05 // 增加5%成功率
          bonusScore += 50 // 提供额外50分
          itemEffect = '使用C4炸药快速清除障碍'
          break
        case '侦察无人机':
          bonusScore += 20 // 提供额外20分
          itemEffect = '使用侦察无人机获取情报优势'
          break
      }
    }
  }
  
  // 模拟任务结果，应用道具加成
  const isSuccess = Math.random() < successRate
  const result = isSuccess ? '成功' : '失败'
  
  // 如果失败但使用了医疗包，提供额外分数
  if (!isSuccess && selectedItem.value === '医疗包') {
    bonusScore += 30
    itemEffect += '\n医疗包提供了额外的战场恢复，获得30分奖励'
  }
  
  // 根据难度计算得分
  const difficulty = getDifficultyLevel()
  let baseScore = 0
  switch (difficulty) {
    case '简单':
      baseScore = isSuccess ? 100 : 20
      break
    case '中等':
      baseScore = isSuccess ? 200 : 50
      break
    case '困难':
      baseScore = isSuccess ? 300 : 80
      break
  }
  
  // 计算最终得分（基础分 + 额外分）
  const score = baseScore + bonusScore
  
  // 创建战绩记录
  const record = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    mission: '消灭敌方首领，获取情报数据',
    map: selectedMap.value,
    operator: selectedOperator.value,
    weapon: selectedWeapon.value,
    item: selectedItem.value || '无',
    result: result,
    difficulty: difficulty,
    score: score,
    itemEffect: itemEffect
  }
  
  // 获取现有战绩记录
  const recordsKey = `battleRecords_${currentUser.value.id}`
  const existingRecords = JSON.parse(localStorage.getItem(recordsKey) || '[]')
  
  // 添加新记录（限制最多保存50条记录）
  existingRecords.unshift(record)
  if (existingRecords.length > 50) {
    existingRecords.pop()
  }
  
  // 保存到localStorage
  localStorage.setItem(recordsKey, JSON.stringify(existingRecords))
  
  // 构建详细的反馈消息
  let feedbackMessage = ''
  
  if (isSuccess) {
    feedbackMessage = `恭喜！你成功完成了任务！\n`
  } else {
    feedbackMessage = `任务失败了，不要灰心，再接再厉！\n`
  }
  
  // 添加得分信息
  feedbackMessage += `获得了 ${score} 积分`
  
  // 如果有额外加分，显示加分明细
  if (bonusScore > 0) {
    feedbackMessage += ` (基础分: ${baseScore} + 额外分: ${bonusScore})\n`
  } else {
    feedbackMessage += `\n`
  }
  
  // 添加配置信息
  feedbackMessage += `\n配置: ${selectedOperator.value} + ${selectedWeapon.value}`
  if (selectedItem.value) {
    feedbackMessage += ` + ${selectedItem.value}`
  }
  
  // 如果使用了道具，显示道具效果
  if (itemEffect) {
    feedbackMessage += `\n\n道具效果:\n${itemEffect}`
  }
  
  feedbackMessage += `\n\n快去个人主页查看你的战绩吧！`
  
  // 显示任务完成反馈
  feedbackData.value = {
    icon: isSuccess ? '🎉' : '💥',
    title: isSuccess ? '任务完成！' : '任务失败',
    message: feedbackMessage
  }
  showFeedback.value = true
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
  
  // 密码强度验证
  const passwordStrength = checkPasswordStrength(registerForm.value.password)
  if (passwordStrength < 2) {
    errorMessage.value = '密码强度不足，请使用更长且包含字母和数字的密码'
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
    id: Date.now(),
    // 为新用户分配随机头像
    avatar: ['👮', '🔱', '⚔️', '🎯', '🛡️', '🔧', '🏥', '💥'][Math.floor(Math.random() * 8)]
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

/* 导航按钮样式 */
.nav-item {
  background: transparent;
  border: 1px solid var(--color-divider);
  color: var(--color-text-secondary);
  padding: var(--spacing-lg);
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-normal);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  font-size: var(--font-size-md);
  font-weight: 500;
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.nav-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(74, 158, 255, 0.1), transparent);
  transition: left var(--transition-normal);
  z-index: -1;
}

.nav-item:hover::before {
  left: 100%;
}

.nav-item:hover {
  border-color: var(--color-primary);
  background-color: var(--color-bg-hover);
  transform: translateX(4px);
  color: var(--color-primary);
  box-shadow: 0 0 15px rgba(74, 158, 255, 0.1);
}

.nav-item.active {
  border-color: var(--color-primary);
  background: linear-gradient(135deg, rgba(74, 158, 255, 0.2) 0%, transparent 100%);
  color: var(--color-primary);
  box-shadow: 0 0 20px rgba(74, 158, 255, 0.15);
}

/* 波纹效果样式 */
.ripple {
  position: absolute;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  transform: scale(0);
  animation: ripple-animation 0.6s ease-out;
  pointer-events: none;
  z-index: 0;
}

@keyframes ripple-animation {
  to {
    transform: scale(4);
    opacity: 0;
  }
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

/* 用户头像样式 */
.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
  color: #ffffff;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: 0 2px 8px rgba(74, 158, 255, 0.3);
  text-decoration: none;
}

.user-avatar:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 15px rgba(74, 158, 255, 0.5);
}

.user-avatar span {
  font-size: var(--font-size-base);
  color: #ffffff;
  font-weight: normal;
  line-height: 1;
}

.auth-buttons {
  display: flex;
  gap: var(--spacing-md);
}

/* 认证按钮样式 */
/* 密码强度指示器样式 */
.password-strength {
  margin-top: var(--spacing-xs);
  font-size: var(--font-size-xs);
}

.strength-label {
  display: block;
  margin-bottom: var(--spacing-xxs);
  color: var(--color-text-secondary);
}

.strength-bars {
  display: flex;
  gap: 4px;
  margin-bottom: var(--spacing-xxs);
}

.strength-bar {
  flex: 1;
  height: 4px;
  border-radius: 2px;
  transition: background-color var(--transition-fast);
}

.strength-bar.empty {
  background-color: var(--color-background-tertiary);
}

.strength-bar.weak {
  background-color: #ff4d4f;
}

.strength-bar.medium {
  background-color: #faad14;
}

.strength-bar.strong {
  background-color: #52c41a;
}

.strength-bar.very-strong {
  background-color: #1890ff;
}

.strength-text {
  color: var(--color-text-secondary);
  font-size: var(--font-size-xs);
}

/* 干员技能样式 */
.card-skill {
  margin-top: var(--spacing-md);
  padding: var(--spacing-md);
  background: linear-gradient(135deg, rgba(255, 105, 180, 0.1), rgba(255, 215, 0, 0.1));
  border-radius: 8px;
  border-left: 3px solid #ff69b4;
  animation: glow 2s infinite alternate;
}

@keyframes glow {
  from { box-shadow: 0 0 5px rgba(255, 105, 180, 0.3); }
  to { box-shadow: 0 0 15px rgba(255, 105, 180, 0.6); }
}

.skill-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: 6px;
  font-weight: bold;
}

.skill-icon {
  font-size: var(--font-size-base);
}

.skill-name {
  flex: 1;
  color: #ff69b4;
}

.skill-cooldown {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  background-color: rgba(255, 255, 255, 0.3);
  padding: 2px 6px;
  border-radius: 10px;
}

.skill-desc {
  margin: 6px 0;
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  line-height: 1.4;
}

.skill-effect {
  display: block;
  font-size: var(--font-size-xs);
  color: #4CAF50;
  font-weight: 500;
}

/* 武器特殊能力样式 */
.card-special {
  margin-top: var(--spacing-md);
  padding: var(--spacing-md);
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.1), rgba(33, 150, 243, 0.1));
  border-radius: 8px;
  border-left: 3px solid #4CAF50;
}

.special-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: 6px;
  font-weight: bold;
}

.special-icon {
  font-size: var(--font-size-base);
}

.special-name {
  color: #4CAF50;
}

.special-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  line-height: 1.4;
}

/* 道具样式 */
.item-card {
  transition: all var(--transition-normal);
}

.item-card.incompatible {
  opacity: 0.5;
  filter: grayscale(50%);
  cursor: not-allowed;
}

.item-card.incompatible:hover {
  transform: none !important;
  box-shadow: none !important;
}

.card-details {
  margin-top: var(--spacing-sm);
}

.detail-item {
  display: block;
  font-size: var(--font-size-xs);
  margin: 4px 0;
  color: var(--color-text-secondary);
}

.compatibility-info {
  margin-top: var(--spacing-sm);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.compatibility-tag {
  background-color: #E3F2FD;
  color: #1976D2;
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}

.compatibility-tip {
  margin-top: var(--spacing-lg);
  padding: var(--spacing-md);
  background-color: #FFF9C4;
  border-radius: 8px;
  color: #FF6F00;
  text-align: center;
  font-weight: 500;
}

/* 任务准备就绪样式 */
.mission-readiness {
  text-align: center;
  padding: var(--spacing-xl);
}

.mission-loadout {
  background-color: rgba(255, 255, 255, 0.05);
  padding: var(--spacing-lg);
  border-radius: 12px;
  margin: var(--spacing-lg) 0;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.loadout-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: var(--spacing-sm) 0;
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.loadout-item:last-child {
  border-bottom: none;
}

.loadout-label {
  font-weight: bold;
  color: #BBDEFB;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-size: var(--font-size-sm);
}

.loadout-value {
  color: #FFEB3B;
  font-weight: 500;
  font-size: var(--font-size-base);
  text-shadow: 0 0 10px rgba(255, 235, 59, 0.3);
}

.auth-btn {
  background: transparent;
  border: 1px solid var(--color-primary);
  color: var(--color-primary);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 20px;
  cursor: pointer;
  transition: all var(--transition-normal);
  font-size: var(--font-size-sm);
  font-weight: 500;
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.auth-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(74, 158, 255, 0.2), transparent);
  transition: left 0.5s;
  z-index: -1;
}

.auth-btn:hover::before {
  left: 100%;
}

.auth-btn:hover {
  background-color: var(--color-primary);
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(74, 158, 255, 0.4);
}

.auth-btn:active {
  transform: translateY(0);
  box-shadow: 0 3px 10px rgba(74, 158, 255, 0.4);
}

.auth-btn.primary {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
  color: #ffffff;
  border: none;
}

.auth-btn.primary:hover {
  background: linear-gradient(135deg, var(--color-primary-hover) 0%, var(--color-accent-blue) 100%);
  box-shadow: 0 8px 25px rgba(74, 158, 255, 0.5);
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(8px);
  transition: background-color var(--transition-normal);
}

.auth-modal {
  background: linear-gradient(180deg, rgba(42, 42, 42, 0.95) 0%, rgba(30, 30, 30, 0.98) 100%);
  border: 1px solid var(--color-primary);
  border-radius: 16px;
  padding: var(--spacing-2xl);
  max-width: 400px;
  width: 90%;
  text-align: center;
  box-shadow: 0 0 60px rgba(74, 158, 255, 0.25);
  animation: modal-appear 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(10px);
}

.auth-modal::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent-purple), var(--color-primary));
  animation: gradientShift 4s ease infinite;
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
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
  position: relative;
  animation: fadeIn 1s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.welcome-content {
  text-align: center;
  max-width: 800px;
  padding: var(--spacing-2xl);
  animation: slideInUp 0.8s ease-out;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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

/* 游戏统计卡片样式 */
.game-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-2xl);
  margin-bottom: var(--spacing-3xl);
}

.stat-card {
  background: linear-gradient(180deg, rgba(32, 32, 32, 0.9) 0%, rgba(25, 25, 25, 0.95) 100%);
  border: 1px solid var(--color-divider);
  border-radius: 16px;
  padding: var(--spacing-2xl);
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(5px);
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.stat-card::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent-blue));
  transform: scaleX(0);
  transition: transform var(--transition-normal);
  z-index: -1;
}

.stat-card:hover::after {
  transform: scaleX(1);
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

/* 开始按钮样式 */
.start-btn {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
  color: #ffffff;
  border: none;
  padding: var(--spacing-lg) var(--spacing-xl);
  font-size: var(--font-size-md);
  font-weight: bold;
  border-radius: 12px;
  cursor: pointer;
  transition: all var(--transition-normal);
  text-transform: uppercase;
  letter-spacing: 1px;
  position: relative;
  overflow: hidden;
  z-index: 1;
  box-shadow: 0 4px 15px rgba(74, 158, 255, 0.3);
}

.start-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s;
  z-index: -1;
}

.start-btn:hover::before {
  left: 100%;
}

.start-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(74, 158, 255, 0.5);
}

.start-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 15px rgba(74, 158, 255, 0.3);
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

/* 水平卡片样式 */
.horizontal-card {
  background: linear-gradient(180deg, rgba(42, 42, 42, 0.9) 0%, rgba(30, 30, 30, 0.95) 100%);
  border: 1px solid var(--color-divider);
  border-radius: 12px;
  padding: var(--spacing-xl);
  cursor: pointer;
  transition: all var(--transition-normal);
  min-width: 300px;
  max-width: 350px;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(5px);
  z-index: 1;
}

.horizontal-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(74, 158, 255, 0.1), transparent);
  transition: left 0.6s;
  z-index: -1;
}

.horizontal-card:hover::before {
  left: 100%;
}

.horizontal-card:hover {
  transform: translateY(-5px) scale(1.02);
  border-color: var(--color-primary);
  box-shadow: 0 10px 30px rgba(74, 158, 255, 0.2);
}

.horizontal-card.active {
  border-color: var(--color-primary);
  background: linear-gradient(135deg, rgba(74, 158, 255, 0.15) 0%, rgba(30, 30, 30, 0.95) 100%);
  box-shadow: 0 0 30px rgba(74, 158, 255, 0.25);
  transform: translateY(-2px);
}

/* 卡片发光效果 */
.horizontal-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 12px;
  background: linear-gradient(45deg, var(--color-primary-glow), transparent 70%);
  opacity: 0;
  transition: opacity var(--transition-normal);
  z-index: -1;
}

.horizontal-card:hover::after {
  opacity: 0.3;
}

.horizontal-card.active::after {
  opacity: 0.5;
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
  animation: fadeInUp 0.6s ease-out;
}

.tactics-display {
  background: linear-gradient(180deg, rgba(32, 32, 32, 0.9) 0%, rgba(25, 25, 25, 0.95) 100%);
  border: 1px solid var(--color-divider);
  border-radius: 16px;
  padding: var(--spacing-2xl);
  text-align: center;
  margin-bottom: var(--spacing-2xl);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(5px);
  position: relative;
  overflow: hidden;
}

.tactics-display::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent-purple));
}

/* 配置项样式增强 */
.config-item {
  position: relative;
  overflow: hidden;
}

.config-item::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--color-divider), transparent);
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
  position: relative;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.mission-details h3::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -8px;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--color-primary), transparent);
}

.mission-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-lg);
}

.mission-card {
  background: linear-gradient(180deg, rgba(32, 32, 32, 0.9) 0%, rgba(25, 25, 25, 0.95) 100%);
  border: 1px solid var(--color-divider);
  border-radius: 16px;
  padding: var(--spacing-xl);
  text-align: center;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(5px);
  position: relative;
  overflow: hidden;
}

.mission-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(to bottom, var(--color-primary), var(--color-accent-blue));
}

.mission-card:hover::before {
  width: 8px;
  box-shadow: 0 0 15px rgba(74, 158, 255, 0.5);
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
  position: relative;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.team-composition h3::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -8px;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--color-primary), transparent);
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-lg);
}

.team-member {
  background: linear-gradient(180deg, rgba(32, 32, 32, 0.9) 0%, rgba(25, 25, 25, 0.95) 100%);
  border: 1px solid var(--color-divider);
  border-radius: 12px;
  padding: var(--spacing-lg);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(5px);
  position: relative;
  overflow: hidden;
}

.team-member::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 40px;
  height: 40px;
  background: radial-gradient(circle, rgba(74, 158, 255, 0.1) 0%, transparent 70%);
}

.team-member:hover {
    border-color: var(--color-primary);
    background: linear-gradient(180deg, rgba(32, 32, 32, 0.9) 0%, rgba(25, 25, 25, 0.95) 100%);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(74, 158, 255, 0.2);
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
  border-radius: 16px;
  cursor: pointer;
  transition: all var(--transition-normal);
  width: 100%;
  text-transform: uppercase;
  letter-spacing: 1px;
  box-shadow: 0 6px 20px rgba(74, 158, 255, 0.3);
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.launch-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s;
  z-index: -1;
}

.launch-btn:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(74, 158, 255, 0.4);
}

.launch-btn:hover:not(:disabled)::before {
  left: 100%;
}

.launch-btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 6px 20px rgba(74, 158, 255, 0.3);
}

.launch-btn:disabled {
  background: linear-gradient(135deg, var(--color-bg-secondary) 0%, #2a2a2a 100%);
  color: var(--color-text-muted);
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

/* 视频播放器样式 */
.video-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  backdrop-filter: blur(5px);
}

.video-container {
  position: relative;
  max-width: 90%;
  max-height: 80vh;
}

.video-container video {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.close-video-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  font-size: 24px;
  cursor: pointer;
  transition: all var(--transition-fast);
  z-index: 10;
}

.close-video-btn:hover {
  background-color: rgba(255, 0, 0, 0.8);
  transform: scale(1.1);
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

/* 局部内容区域切换动画 */
.section-transition {
  animation: sectionFadeIn 0.5s ease-out;
}

@keyframes sectionFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 卡片悬停动画效果增强 */
.horizontal-card {
  transition: all 0.3s ease;
}

.horizontal-card:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

/* 按钮点击动画 */
.auth-btn, .nav-item, .start-btn {
  transition: all 0.2s ease;
}

.auth-btn:active, .nav-item:active, .start-btn:active {
  transform: scale(0.97);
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