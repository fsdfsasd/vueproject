<template>
  <div class="profile-page">
    <div class="profile-header">
      <h1>个人主页</h1>
      <p>查看你的游戏数据和个人信息</p>
    </div>
    
    <div class="profile-content">
      <div class="profile-info">
        <div class="avatar-large">
          {{ currentUser?.avatar || '👤' }}
        </div>
        <div class="user-details">
          <h2>{{ currentUser?.username || '未登录用户' }}</h2>
          <p>账户ID: {{ currentUser?.id || '未知' }}</p>
          <p>注册时间: {{ formatDate(currentUser?.registerDate) }}</p>
        </div>
      </div>
      
      <!-- 游戏统计概览 -->
      <div class="stats-overview">
        <div class="stat-card">
          <div class="stat-icon">🎯</div>
          <div class="stat-value">{{ totalMissions }}</div>
          <div class="stat-label">总任务数</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✓</div>
          <div class="stat-value">{{ successfulMissions }}</div>
          <div class="stat-label">成功任务</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⚡</div>
          <div class="stat-value">{{ winRate }}%</div>
          <div class="stat-label">胜率</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-value">{{ totalScore }}</div>
          <div class="stat-label">总积分</div>
        </div>
      </div>
      
      <!-- 历史战绩 -->
      <div class="profile-section">
        <h3>历史战绩</h3>
        
        <div v-if="battleRecords.length > 0" class="battle-records">
          <div class="record-header">
            <span>日期</span>
            <span>任务</span>
            <span>地图</span>
            <span>干员</span>
            <span>武器</span>
            <span>结果</span>
            <span>积分</span>
          </div>
          
          <div v-for="record in battleRecords" :key="record.id" class="record-item">
            <span>{{ formatDate(record.date) }}</span>
            <span>{{ record.mission }}</span>
            <span>{{ record.map || '默认地图' }}</span>
            <span>{{ record.operator }}</span>
            <span>{{ record.weapon }}</span>
            <span :class="{ 'success': record.result === '成功', 'failure': record.result === '失败' }">
              {{ record.result }}
            </span>
            <span>{{ record.score }}</span>
          </div>
        </div>
        
        <div v-else class="no-records">
          <p>暂无战绩记录，快去完成任务吧！</p>
        </div>
      </div>
      
      <!-- 常用干员和武器 -->
      <div class="profile-section">
        <h3>常用装备</h3>
        <div class="favorites">
          <div class="favorite-item">
            <h4>常用干员</h4>
            <div v-if="topOperators.length > 0" class="operator-list">
              <div v-for="op in topOperators" :key="op.name" class="favorite-operator">
                <span class="op-icon">{{ op.icon }}</span>
                <span class="op-name">{{ op.name }}</span>
                <span class="op-count">{{ op.count }}次</span>
              </div>
            </div>
            <p v-else>暂无使用记录</p>
          </div>
          
          <div class="favorite-item">
            <h4>常用武器</h4>
            <div v-if="topWeapons.length > 0" class="weapon-list">
              <div v-for="weapon in topWeapons" :key="weapon.name" class="favorite-weapon">
                <span class="weapon-icon">{{ weapon.icon }}</span>
                <span class="weapon-name">{{ weapon.name }}</span>
                <span class="weapon-count">{{ weapon.count }}次</span>
              </div>
            </div>
            <p v-else>暂无使用记录</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { inject } from 'vue'

const notify = inject('notify', null)
const currentUser = ref(null)
const battleRecords = ref([])

// 干员和武器数据 - 从原页面复制
const operators = [
  { id: 1, name: '侦察兵', icon: '🔍', description: '情报收集与渗透专家', attack: 85, defense: 60, mobility: 100 },
  { id: 2, name: '支援兵', icon: '🛡️', description: '团队支援与防御专家', attack: 70, defense: 90, mobility: 60 },
  { id: 3, name: '工程兵', icon: '🔧', description: '战术装备与爆破专家', attack: 75, defense: 70, mobility: 75 },
  { id: 4, name: '医疗兵', icon: '🏥', description: '战场医疗与救援', attack: 60, defense: 80, mobility: 85 },
  { id: 5, name: '重装兵', icon: '💥', description: '重火力压制专家', attack: 95, defense: 95, mobility: 40 }
]

const weapons = [
  { id: 1, name: 'M4A1突击步枪', icon: '🔫', description: '美军标准制式步枪，平衡性能', damage: 85, rate: 90, accuracy: 95 },
  { id: 2, name: 'AWP狙击步枪', icon: '🎯', description: '高精度狙击武器，一击必杀', damage: 100, rate: 20, accuracy: 100 },
  { id: 3, name: 'MP5冲锋枪', icon: '🔫', description: '高射速近战武器，机动性强', damage: 65, rate: 95, accuracy: 80 },
  { id: 4, name: 'M870霰弹枪', icon: '💥', description: '近距离杀伤性武器', damage: 95, rate: 30, accuracy: 70 }
]

const checkAuth = () => {
  const user = localStorage.getItem('deltaForceUser')
  if (user) {
    currentUser.value = JSON.parse(user)
    loadBattleRecords()
  }
}

// 加载战绩记录
const loadBattleRecords = () => {
  if (currentUser.value) {
    const records = localStorage.getItem(`battleRecords_${currentUser.value.id}`)
    if (records) {
      battleRecords.value = JSON.parse(records)
    }
  }
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 统计计算
const totalMissions = computed(() => battleRecords.value.length)

const successfulMissions = computed(() => {
  return battleRecords.value.filter(record => record.result === '成功').length
})

const winRate = computed(() => {
  if (totalMissions.value === 0) return 0
  return Math.round((successfulMissions.value / totalMissions.value) * 100)
})

const totalScore = computed(() => {
  return battleRecords.value.reduce((sum, record) => sum + record.score, 0)
})

// 常用干员统计
const topOperators = computed(() => {
  const operatorCount = {}
  battleRecords.value.forEach(record => {
    operatorCount[record.operator] = (operatorCount[record.operator] || 0) + 1
  })
  
  return Object.entries(operatorCount)
    .map(([name, count]) => {
      const op = operators.find(o => o.name === name)
      return { name, icon: op?.icon || '👤', count }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
})

// 常用武器统计
const topWeapons = computed(() => {
  const weaponCount = {}
  battleRecords.value.forEach(record => {
    weaponCount[record.weapon] = (weaponCount[record.weapon] || 0) + 1
  })
  
  return Object.entries(weaponCount)
    .map(([name, count]) => {
      const weapon = weapons.find(w => w.name === name)
      return { name, icon: weapon?.icon || '🔫', count }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
})

onMounted(() => {
  checkAuth()
})
</script>

<style scoped>
.profile-page {
  background: linear-gradient(180deg, rgba(32, 32, 32, 0.9) 0%, rgba(25, 25, 25, 0.95) 100%);
  border-radius: 16px;
  padding: var(--spacing-2xl);
  margin: var(--spacing-xl);
  backdrop-filter: blur(5px);
}

.profile-header {
  text-align: center;
  margin-bottom: var(--spacing-2xl);
  position: relative;
}

.profile-header h1 {
  color: var(--color-primary);
  font-size: var(--font-size-2xl);
  margin-bottom: var(--spacing-md);
}

.profile-header p {
  color: var(--color-text-muted);
  font-size: var(--font-size-lg);
}

.profile-content {
  max-width: 1000px;
  margin: 0 auto;
}

.profile-info {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  margin-bottom: var(--spacing-2xl);
  padding: var(--spacing-xl);
  background: rgba(25, 25, 25, 0.8);
  border-radius: 12px;
  border: 1px solid var(--color-divider);
}

.avatar-large {
  font-size: 80px;
  margin-bottom: var(--spacing-lg);
}

.user-details {
  text-align: center;
}

.user-details h2 {
  color: var(--color-text-primary);
  font-size: var(--font-size-xl);
  margin-bottom: var(--spacing-sm);
}

.user-details p {
  color: var(--color-text-muted);
  font-size: var(--font-size-base);
  margin-bottom: 5px;
}

/* 统计概览 */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-2xl);
}

.stat-card {
  background: rgba(25, 25, 25, 0.8);
  border-radius: 12px;
  padding: var(--spacing-xl);
  text-align: center;
  border: 1px solid var(--color-divider);
  transition: all var(--transition-normal);
}

.stat-card:hover {
  transform: translateY(-5px);
  border-color: var(--color-primary);
  box-shadow: 0 6px 20px rgba(74, 158, 255, 0.15);
}

.stat-icon {
  font-size: var(--font-size-2xl);
  margin-bottom: var(--spacing-md);
}

.stat-value {
  font-size: var(--font-size-2xl);
  font-weight: bold;
  color: var(--color-primary);
  margin-bottom: var(--spacing-sm);
}

.stat-label {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

/* 战绩表格 */
.battle-records {
  max-height: 400px;
  overflow-y: auto;
  border-radius: 8px;
  border: 1px solid var(--color-divider);
}

.record-header {
  display: grid;
  grid-template-columns: 150px 1fr 120px 100px 1fr 80px 80px;
  padding: var(--spacing-md);
  background: rgba(74, 158, 255, 0.1);
  font-weight: bold;
  color: var(--color-text-secondary);
  position: sticky;
  top: 0;
  z-index: 1;
}

.record-item {
  display: grid;
  grid-template-columns: 150px 1fr 120px 100px 1fr 80px 80px;
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--color-divider);
  transition: background-color var(--transition-fast);
}

.record-item:hover {
  background-color: rgba(255, 255, 255, 0.03);
}

.record-item:last-child {
  border-bottom: none;
}

.record-item span {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.record-item .success {
  color: var(--color-success);
}

.record-item .failure {
  color: var(--color-error);
}

/* 常用装备 */
.favorites {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-xl);
}

.favorite-item h4 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-lg);
  font-size: var(--font-size-base);
}

.operator-list, .weapon-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.favorite-operator, .favorite-weapon {
  display: flex;
  align-items: center;
  padding: var(--spacing-md);
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  transition: background-color var(--transition-fast);
}

.favorite-operator:hover, .favorite-weapon:hover {
  background: rgba(255, 255, 255, 0.05);
}

.op-icon, .weapon-icon {
  font-size: var(--font-size-lg);
  margin-right: var(--spacing-md);
  min-width: 24px;
}

.op-name, .weapon-name {
  flex: 1;
  color: var(--color-text-primary);
}

.op-count, .weapon-count {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

/* 无记录提示 */
.no-records {
  text-align: center;
  padding: var(--spacing-2xl);
  color: var(--color-text-muted);
}

/* 通用区块样式 */
.profile-section {
  margin-bottom: var(--spacing-xl);
  padding: var(--spacing-xl);
  background: rgba(25, 25, 25, 0.8);
  border-radius: 12px;
  border: 1px solid var(--color-divider);
  transition: all var(--transition-normal);
}

.profile-section:hover {
  border-color: var(--color-primary);
  box-shadow: 0 6px 20px rgba(74, 158, 255, 0.1);
}

.profile-section h3 {
  color: var(--color-primary);
  font-size: var(--font-size-lg);
  margin-bottom: var(--spacing-md);
  position: relative;
  display: inline-block;
}

.profile-section h3::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, var(--color-primary), transparent);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .favorites {
    grid-template-columns: 1fr;
  }
  
  .record-header, .record-item {
    grid-template-columns: 100px 1fr 80px;
  }
  
  .record-header span:nth-child(3),
  .record-header span:nth-child(4),
  .record-header span:nth-child(5),
  .record-item span:nth-child(3),
  .record-item span:nth-child(4),
  .record-item span:nth-child(5) {
    display: none;
  }
}
</style>