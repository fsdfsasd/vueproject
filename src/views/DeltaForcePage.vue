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
            <button class="start-btn" @click="setActiveSection('operators')">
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
          
          <button class="launch-btn" @click="launchMission" :disabled="!selectedOperator || !selectedWeapon">
            🚀 开始任务
          </button>
        </div>
      </section>
    </main>

    <!-- 弹窗反馈 -->
    <div v-if="showFeedback" class="feedback-overlay" @click="closeFeedback">
      <div class="feedback-modal" @click.stop>
        <div class="feedback-header">
          <span class="feedback-icon">{{ feedbackData.icon }}</span>
          <h3>{{ feedbackData.title }}</h3>
        </div>
        <p class="feedback-message">{{ feedbackData.message }}</p>
        <button class="feedback-btn" @click="closeFeedback">确认</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const activeSection = ref('operators')
const selectedOperator = ref('')
const selectedWeapon = ref('')
const showFeedback = ref(false)
const feedbackData = ref({
  icon: '',
  title: '',
  message: ''
})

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
</script>

<style scoped>
.delta-force-horizontal {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
  color: #e0e0e0;
  font-family: 'Arial', sans-serif;
}

/* 左侧导航栏 */
.sidebar {
  width: 280px;
  background: linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 100%);
  border-right: 1px solid #333;
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.logo-section {
  text-align: center;
  padding-bottom: 2rem;
  border-bottom: 1px solid #333;
}

.game-logo {
  font-size: 1.8rem;
  font-weight: bold;
  color: #00ff41;
  text-shadow: 0 0 10px #00ff41;
  letter-spacing: 2px;
}

.game-subtitle {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.5rem;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-item {
  background: transparent;
  border: 1px solid #333;
  color: #ccc;
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-size: 0.9rem;
}

.nav-item:hover {
  border-color: #00ff41;
  background: rgba(0, 255, 65, 0.1);
}

.nav-item.active {
  border-color: #00ff41;
  background: rgba(0, 255, 65, 0.2);
  color: #00ff41;
}

.nav-icon {
  font-size: 1.2rem;
}

.status-panel {
  margin-top: auto;
  padding-top: 2rem;
  border-top: 1px solid #333;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  font-size: 0.8rem;
}

.status-label {
  color: #666;
}

.status-value {
  color: #00ff41;
  font-weight: bold;
}

/* 右侧主内容区 */
.main-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
}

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
  margin-bottom: 3rem;
}

.welcome-title {
  font-size: 3rem;
  color: #00ff41;
  margin-bottom: 1rem;
  text-shadow: 0 0 20px #00ff41;
  letter-spacing: 2px;
}

.welcome-subtitle {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 2rem;
}

.game-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 2rem;
  transition: all 0.3s ease;
}

.stat-card:hover {
  border-color: #00ff41;
  transform: translateY(-5px);
}

.stat-number {
  font-size: 2.5rem;
  color: #00ff41;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 1rem;
  color: #ccc;
}

.quick-start {
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 2rem;
  max-width: 400px;
  margin: 0 auto;
}

.quick-start h3 {
  color: #00ff41;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.quick-start p {
  color: #666;
  margin-bottom: 1.5rem;
}

.start-btn {
  background: linear-gradient(135deg, #00ff41 0%, #00cc33 100%);
  color: #000;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 255, 65, 0.4);
}

.content-section {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.section-header {
  margin-bottom: 2rem;
}

.section-title {
  font-size: 2rem;
  color: #00ff41;
  margin-bottom: 0.5rem;
  text-shadow: 0 0 10px #00ff41;
}

.section-desc {
  color: #666;
  font-size: 1rem;
}

.horizontal-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 2rem;
      width: 100%;
    }

.horizontal-card {
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 300px;
  max-width: 350px;
  position: relative;
  overflow: hidden;
}

.horizontal-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 65, 0.1), transparent);
  transition: left 0.5s;
}

.horizontal-card:hover::before {
  left: 100%;
}

.horizontal-card:hover {
  transform: translateY(-5px);
  border-color: #00ff41;
  box-shadow: 0 10px 30px rgba(0, 255, 65, 0.3);
}

.horizontal-card.active {
  border-color: #00ff41;
  background: rgba(0, 255, 65, 0.1);
}

.card-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.card-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 1.2rem;
  color: #00ff41;
  margin-bottom: 0.5rem;
  font-weight: bold;
}

.card-desc {
  font-size: 0.9rem;
  color: #ccc;
  margin-bottom: 0.8rem;
  line-height: 1.3;
}

.card-stats {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
}

.stat {
  color: #666;
}

.tactics-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.tactics-display {
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  margin-bottom: 2rem;
}

.tactics-display h3 {
  color: #00ff41;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.config-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #333;
}

.config-label {
  color: #666;
}

.config-value {
  color: #00ff41;
  font-weight: bold;
}

.mission-details {
  margin-bottom: 2rem;
}

.mission-details h3 {
  color: #00ff41;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  text-align: center;
}

.mission-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.mission-card {
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  transition: all 0.3s ease;
}

.mission-card:hover {
  border-color: #00ff41;
  transform: translateY(-3px);
}

.mission-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.mission-card h4 {
  color: #00ff41;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.mission-card p {
  color: #ccc;
  font-size: 0.9rem;
}

.team-composition {
  margin-bottom: 2rem;
}

.team-composition h3 {
  color: #00ff41;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  text-align: center;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.team-member {
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  border: 1px solid #333;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
}

.team-member:hover {
  border-color: #00ff41;
  background: rgba(0, 255, 65, 0.1);
}

.member-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.member-info {
  display: flex;
  flex-direction: column;
}

.member-role {
  color: #00ff41;
  font-weight: bold;
  font-size: 0.9rem;
}

.member-weapon {
  color: #666;
  font-size: 0.8rem;
}

.launch-btn {
  background: linear-gradient(135deg, #00ff41 0%, #00cc33 100%);
  color: #000;
  border: none;
  padding: 1rem 3rem;
  font-size: 1.2rem;
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.launch-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 255, 65, 0.4);
}

.launch-btn:disabled {
  background: #333;
  color: #666;
  cursor: not-allowed;
}

/* 弹窗样式 */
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
}

.feedback-modal {
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
  border: 1px solid #00ff41;
  border-radius: 12px;
  padding: 2rem;
  max-width: 400px;
  text-align: center;
  box-shadow: 0 0 30px rgba(0, 255, 65, 0.5);
}

.feedback-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.feedback-icon {
  font-size: 2.5rem;
  color: #00ff41;
}

.feedback-modal h3 {
  color: #00ff41;
  margin: 0;
}

.feedback-message {
  color: #ccc;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.feedback-btn {
  background: linear-gradient(135deg, #00ff41 0%, #00cc33 100%);
  color: #000;
  border: none;
  padding: 0.8rem 2rem;
  font-weight: bold;
  border-radius: 6px;
  cursor: pointer;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .delta-force-horizontal {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100%;
    flex-direction: row;
    overflow-x: auto;
    padding: 1rem;
  }
  
  .nav-menu {
    flex-direction: row;
    gap: 1rem;
  }
  
  .horizontal-grid {
    flex-direction: column;
    align-items: center;
  }
  
  .horizontal-card {
    width: 100%;
    max-width: none;
  }
}
</style>