<template>
  <AdminMainContent title="仪表盘" description="查看系统运营数据和关键指标">
    <!-- 数据维度切换 -->
    <template #actions>
      <el-radio-group v-model="timeRange" @change="handleTimeRangeChange">
        <el-radio-button label="day">今日</el-radio-button>
        <el-radio-button label="week">本周</el-radio-button>
        <el-radio-button label="month">本月</el-radio-button>
        <el-radio-button label="year">本年</el-radio-button>
      </el-radio-group>
    </template>
    
    <!-- 主要内容区域 -->
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :xs="24" :sm="12" :md="6" v-for="stat in statsCards" :key="stat.title">
        <el-card class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <el-icon :size="24">
                <component :is="stat.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-title">{{ stat.title }}</div>
              <div class="stat-trend" :class="stat.trend > 0 ? 'up' : 'down'">
                <el-icon>
                  <ArrowUp v-if="stat.trend > 0" />
                  <ArrowDown v-else />
                </el-icon>
                {{ Math.abs(stat.trend) }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <!-- 用户增长图表 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>用户增长趋势</span>
              <el-button-group size="small">
                <el-button 
                  :type="userGrowthChartType === 'line' ? 'primary' : ''" 
                  @click="userGrowthChartType = 'line'"
                >
                  折线图
                </el-button>
                <el-button 
                  :type="userGrowthChartType === 'bar' ? 'primary' : ''" 
                  @click="userGrowthChartType = 'bar'"
                >
                  柱状图
                </el-button>
              </el-button-group>
            </div>
          </template>
          <div ref="userGrowthChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <!-- 订单统计图表 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>订单统计</span>
              <el-button-group size="small">
                <el-button 
                  :type="orderChartType === 'line' ? 'primary' : ''" 
                  @click="orderChartType = 'line'"
                >
                  折线图
                </el-button>
                <el-button 
                  :type="orderChartType === 'bar' ? 'primary' : ''" 
                  @click="orderChartType = 'bar'"
                >
                  柱状图
                </el-button>
              </el-button-group>
            </div>
          </template>
          <div ref="orderChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="charts-row">
      <!-- 游戏类型分布 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>游戏类型分布</span>
              <el-button-group size="small">
                <el-button 
                  :type="gameTypeChartType === 'pie' ? 'primary' : ''" 
                  @click="gameTypeChartType = 'pie'"
                >
                  饼图
                </el-button>
                <el-button 
                  :type="gameTypeChartType === 'doughnut' ? 'primary' : ''" 
                  @click="gameTypeChartType = 'doughnut'"
                >
                  环形图
                </el-button>
              </el-button-group>
            </div>
          </template>
          <div ref="gameTypeChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <!-- 用户活跃度 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>用户活跃度</span>
              <el-button-group size="small">
                <el-button 
                  :type="activityChartType === 'radar' ? 'primary' : ''" 
                  @click="activityChartType = 'radar'"
                >
                  雷达图
                </el-button>
                <el-button 
                  :type="activityChartType === 'bar' ? 'primary' : ''" 
                  @click="activityChartType = 'bar'"
                >
                  柱状图
                </el-button>
              </el-button-group>
            </div>
          </template>
          <div ref="activityChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 最新动态表格 -->
    <el-card class="activity-table">
      <template #header>
        <div class="card-header">
          <span>最新动态</span>
          <el-button type="primary" link @click="viewAllActivities">查看全部</el-button>
        </div>
      </template>
      <el-table :data="recentActivities" style="width: 100%">
        <el-table-column prop="time" label="时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.time) }}
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getActivityTypeColor(row.type)">
              {{ getActivityTypeText(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="user" label="用户" width="150" />
        <el-table-column prop="description" label="描述" />
      </el-table>
    </el-card>
  </AdminMainContent>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import {
  User,
  ShoppingCart,
  Trophy,
  Document,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'
import AdminMainContent from './components/AdminMainContent.vue'

// 路由
const router = useRouter()

// 响应式数据
const timeRange = ref('day')
const userGrowthChartType = ref('line')
const orderChartType = ref('line')
const gameTypeChartType = ref('pie')
const activityChartType = ref('radar')

// 图表引用
const userGrowthChartRef = ref(null)
const orderChartRef = ref(null)
const gameTypeChartRef = ref(null)
const activityChartRef = ref(null)

// 图表实例
let userGrowthChart = null
let orderChart = null
let gameTypeChart = null
let activityChart = null

// 统计卡片数据
const statsCards = ref([
  {
    title: '总用户数',
    value: '12,345',
    icon: User,
    color: '#409EFF',
    trend: 12.5
  },
  {
    title: '总订单数',
    value: '8,765',
    icon: ShoppingCart,
    color: '#67C23A',
    trend: -3.2
  },
  {
    title: '游戏数量',
    value: '432',
    icon: Trophy,
    color: '#E6A23C',
    trend: 8.7
  },
  {
    title: '帖子数量',
    value: '2,109',
    icon: Document,
    color: '#F56C6C',
    trend: 15.3
  }
])

// 最新动态数据
const recentActivities = ref([
  {
    time: new Date(Date.now() - 3600000),
    type: 'user_register',
    user: 'user123',
    description: '新用户注册'
  },
  {
    time: new Date(Date.now() - 7200000),
    type: 'order_create',
    user: 'buyer456',
    description: '创建了新订单 #12345'
  },
  {
    time: new Date(Date.now() - 10800000),
    type: 'post_create',
    user: 'gamer789',
    description: '发布了新帖子《如何提高游戏技巧》'
  },
  {
    time: new Date(Date.now() - 14400000),
    type: 'comment_create',
    user: 'reviewer012',
    description: '评论了游戏《星际争霸》'
  },
  {
    time: new Date(Date.now() - 18000000),
    type: 'user_login',
    user: 'player345',
    description: '用户登录'
  }
])

// 处理时间范围变化
const handleTimeRangeChange = () => {
  // 更新统计数据
  updateStatsData()
  
  // 更新图表
  updateCharts()
}

// 更新统计数据
const updateStatsData = () => {
  // 模拟不同时间范围的数据变化
  const range = timeRange.value
  let multiplier = 1
  
  if (range === 'week') multiplier = 5
  if (range === 'month') multiplier = 20
  if (range === 'year') multiplier = 100
  
  // 更新统计卡片
  statsCards.value[0].value = (12345 * multiplier).toLocaleString()
  statsCards.value[1].value = (8765 * multiplier).toLocaleString()
  statsCards.value[2].value = (432 + Math.floor(Math.random() * 10 * multiplier)).toLocaleString()
  statsCards.value[3].value = (2109 * multiplier).toLocaleString()
  
  // 更新图表数据
  if (userGrowthChart) {
    const baseData = [120, 132, 101, 134, 90, 230, 210]
    const newData = baseData.map(val => val * multiplier)
    const newActiveData = newData.map(val => val * 1.5)
    
    userGrowthChart.setOption({
      series: [
        { data: newData },
        { data: newActiveData }
      ]
    })
  }
  
  if (orderChart) {
    const baseCount = [20, 49, 70, 31, 26, 60, 55]
    const baseAmount = [3200, 3320, 3010, 3340, 3900, 4300, 4100]
    
    orderChart.setOption({
      series: [
        { data: baseCount.map(v => v * multiplier) },
        { data: baseAmount.map(v => v * multiplier) }
      ]
    })
  }
}

// 初始化用户增长图表
const initUserGrowthChart = () => {
  if (!userGrowthChartRef.value) return
  
  userGrowthChart = echarts.init(userGrowthChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['新增用户', '活跃用户']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增用户',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210]
      },
      {
        name: '活跃用户',
        type: 'line',
        data: [220, 182, 191, 234, 290, 330, 310]
      }
    ]
  }
  
  userGrowthChart.setOption(option)
}

// 初始化订单统计图表
const initOrderChart = () => {
  if (!orderChartRef.value) return
  
  orderChart = echarts.init(orderChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['订单数量', '订单金额']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: [
      {
        type: 'value',
        name: '订单数量'
      },
      {
        type: 'value',
        name: '订单金额'
      }
    ],
    series: [
      {
        name: '订单数量',
        type: 'bar',
        data: [20, 49, 70, 31, 26, 60, 55]
      },
      {
        name: '订单金额',
        type: 'line',
        yAxisIndex: 1,
        data: [3200, 3320, 3010, 3340, 3900, 4300, 4100]
      }
    ]
  }
  
  orderChart.setOption(option)
}

// 初始化游戏类型分布图表
const initGameTypeChart = () => {
  if (!gameTypeChartRef.value) return
  
  gameTypeChart = echarts.init(gameTypeChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 10,
      data: ['动作游戏', '角色扮演', '策略游戏', '休闲游戏', '体育游戏', '其他']
    },
    series: [
      {
        name: '游戏类型',
        type: 'pie',
        radius: gameTypeChartType.value === 'doughnut' ? ['50%', '70%'] : '70%',
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 335, name: '动作游戏' },
          { value: 310, name: '角色扮演' },
          { value: 234, name: '策略游戏' },
          { value: 135, name: '休闲游戏' },
          { value: 148, name: '体育游戏' },
          { value: 100, name: '其他' }
        ]
      }
    ]
  }
  
  gameTypeChart.setOption(option)
}

// 初始化用户活跃度图表
const initActivityChart = () => {
  if (!activityChartRef.value) return
  
  activityChart = echarts.init(activityChartRef.value)
  
  const option = {
    tooltip: {},
    legend: {
      data: ['用户活跃度']
    },
    radar: {
      indicator: [
        { name: '发帖', max: 100 },
        { name: '评论', max: 100 },
        { name: '点赞', max: 100 },
        { name: '分享', max: 100 },
        { name: '游戏时长', max: 100 }
      ]
    },
    series: [
      {
        name: '用户活跃度',
        type: 'radar',
        data: [
          {
            value: [80, 70, 90, 60, 85],
            name: '活跃度指标'
          }
        ]
      }
    ]
  }
  
  activityChart.setOption(option)
}

// 更新图表
const updateCharts = () => {
  // 根据图表类型更新图表
  if (userGrowthChart) {
    const seriesType = userGrowthChartType.value === 'line' ? 'line' : 'bar'
    userGrowthChart.setOption({
      series: [
        { type: seriesType },
        { type: seriesType }
      ]
    })
  }
  
  if (orderChart) {
    const seriesType = orderChartType.value === 'line' ? 'line' : 'bar'
    orderChart.setOption({
      series: [
        { type: seriesType },
        { type: seriesType }
      ]
    })
  }
  
  if (gameTypeChart) {
    const radius = gameTypeChartType.value === 'doughnut' ? ['50%', '70%'] : '70%'
    gameTypeChart.setOption({
      series: [
        { radius }
      ]
    })
  }
  
  if (activityChart) {
    if (activityChartType.value === 'bar') {
      // 切换为柱状图
      activityChart.setOption({
        radar: undefined,
        xAxis: {
          type: 'category',
          data: ['发帖', '评论', '点赞', '分享', '游戏时长']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            type: 'bar',
            data: [80, 70, 90, 60, 85]
          }
        ]
      })
    } else {
      // 切换为雷达图
      activityChart.setOption({
        xAxis: undefined,
        yAxis: undefined,
        radar: {
          indicator: [
            { name: '发帖', max: 100 },
            { name: '评论', max: 100 },
            { name: '点赞', max: 100 },
            { name: '分享', max: 100 },
            { name: '游戏时长', max: 100 }
          ]
        },
        series: [
          {
            type: 'radar',
            data: [
              {
                value: [80, 70, 90, 60, 85],
                name: '活跃度指标'
              }
            ]
          }
        ]
      })
    }
  }
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

// 获取活动类型颜色
const getActivityTypeColor = (type) => {
  const colorMap = {
    'user_register': 'success',
    'user_login': 'info',
    'order_create': 'warning',
    'post_create': 'primary',
    'comment_create': 'success'
  }
  return colorMap[type] || 'info'
}

// 获取活动类型文本
const getActivityTypeText = (type) => {
  const textMap = {
    'user_register': '用户注册',
    'user_login': '用户登录',
    'order_create': '创建订单',
    'post_create': '发布帖子',
    'comment_create': '发表评论'
  }
  return textMap[type] || type
}

// 查看所有活动
const viewAllActivities = () => {
  router.push('/admin/activity')
}

// 窗口大小变化时重新调整图表大小
const handleResize = () => {
  userGrowthChart?.resize()
  orderChart?.resize()
  gameTypeChart?.resize()
  activityChart?.resize()
}

// 组件挂载时初始化图表
onMounted(() => {
  nextTick(() => {
    initUserGrowthChart()
    initOrderChart()
    initGameTypeChart()
    initActivityChart()
    
    // 监听窗口大小变化
    window.addEventListener('resize', handleResize)
  })
})

// 组件卸载前清理
onBeforeUnmount(() => {
  // 销毁图表实例
  userGrowthChart?.dispose()
  orderChart?.dispose()
  gameTypeChart?.dispose()
  activityChart?.dispose()
  
  // 移除事件监听
  window.removeEventListener('resize', handleResize)
})

// 监听图表类型变化
const updateChartType = () => {
  updateCharts()
}

watch(userGrowthChartType, updateChartType)
watch(orderChartType, updateChartType)
watch(gameTypeChartType, updateChartType)
watch(activityChartType, updateChartType)
</script>

<style scoped>
.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 16px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  color: #606266;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  display: flex;
  align-items: center;
}

.stat-trend.up {
  color: #67C23A;
}

.stat-trend.down {
  color: #F56C6C;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-card {
  height: 400px;
  margin-bottom: 20px;
}

.chart-container {
  height: 320px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.activity-table {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stat-content {
    flex-direction: column;
    text-align: center;
  }
  
  .stat-icon {
    margin-right: 0;
    margin-bottom: 12px;
  }
  
  .chart-card {
    height: 300px;
  }
  
  .chart-container {
    height: 220px;
  }
}
</style>