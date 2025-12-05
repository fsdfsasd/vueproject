<template>
  <div class="analytics-dashboard">
    <div class="page-header">
      <h1>数据分析</h1>
      <p>查看平台运营数据和用户行为分析</p>
    </div>
    
    <div class="date-range-selector">
      <label for="dateRange">时间范围:</label>
      <select id="dateRange" v-model="selectedRange" @change="updateDateRange">
        <option value="7">最近7天</option>
        <option value="30">最近30天</option>
        <option value="90">最近3个月</option>
        <option value="365">最近1年</option>
        <option value="custom">自定义</option>
      </select>
      <div v-if="selectedRange === 'custom'" class="custom-range">
        <input type="date" v-model="customStartDate" @change="updateCustomDateRange">
        <span>至</span>
        <input type="date" v-model="customEndDate" @change="updateCustomDateRange">
      </div>
    </div>
    
    <!-- 概览卡片 -->
    <div class="overview-cards">
      <div class="card">
        <div class="card-icon user-icon">
          <i class="icon-users"></i>
        </div>
        <div class="card-content">
          <h3>{{ totalUsers }}</h3>
          <p>总用户数</p>
          <span class="change" :class="userGrowth >= 0 ? 'positive' : 'negative'">
            {{ userGrowth >= 0 ? '+' : '' }}{{ userGrowth }}%
          </span>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon post-icon">
          <i class="icon-documents"></i>
        </div>
        <div class="card-content">
          <h3>{{ totalPosts }}</h3>
          <p>总帖子数</p>
          <span class="change" :class="postGrowth >= 0 ? 'positive' : 'negative'">
            {{ postGrowth >= 0 ? '+' : '' }}{{ postGrowth }}%
          </span>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon comment-icon">
          <i class="icon-comments"></i>
        </div>
        <div class="card-content">
          <h3>{{ totalComments }}</h3>
          <p>总评论数</p>
          <span class="change" :class="commentGrowth >= 0 ? 'positive' : 'negative'">
            {{ commentGrowth >= 0 ? '+' : '' }}{{ commentGrowth }}%
          </span>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon activity-icon">
          <i class="icon-activity"></i>
        </div>
        <div class="card-content">
          <h3>{{ activeUsers }}</h3>
          <p>活跃用户</p>
          <span class="change" :class="activityGrowth >= 0 ? 'positive' : 'negative'">
            {{ activityGrowth >= 0 ? '+' : '' }}{{ activityGrowth }}%
          </span>
        </div>
      </div>
    </div>
    
    <!-- 图表区域 -->
    <div class="charts-container">
      <!-- 用户增长趋势图 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>用户增长趋势</h3>
          <div class="chart-controls">
            <button 
              class="btn btn-sm" 
              :class="{ active: userChartType === 'daily' }"
              @click="userChartType = 'daily'"
            >
              日
            </button>
            <button 
              class="btn btn-sm" 
              :class="{ active: userChartType === 'weekly' }"
              @click="userChartType = 'weekly'"
            >
              周
            </button>
            <button 
              class="btn btn-sm" 
              :class="{ active: userChartType === 'monthly' }"
              @click="userChartType = 'monthly'"
            >
              月
            </button>
          </div>
        </div>
        <div class="chart-content">
          <div class="chart-placeholder">
            <div class="chart-bars">
              <div 
                v-for="(bar, index) in userChartData" 
                :key="index" 
                class="chart-bar"
                :style="{ height: `${bar.height}%` }"
              ></div>
            </div>
            <div class="chart-labels">
              <span v-for="(label, index) in userChartLabels" :key="index">{{ label }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 内容发布趋势图 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>内容发布趋势</h3>
          <div class="chart-controls">
            <button 
              class="btn btn-sm" 
              :class="{ active: contentChartType === 'daily' }"
              @click="contentChartType = 'daily'"
            >
              日
            </button>
            <button 
              class="btn btn-sm" 
              :class="{ active: contentChartType === 'weekly' }"
              @click="contentChartType = 'weekly'"
            >
              周
            </button>
            <button 
              class="btn btn-sm" 
              :class="{ active: contentChartType === 'monthly' }"
              @click="contentChartType = 'monthly'"
            >
              月
            </button>
          </div>
        </div>
        <div class="chart-content">
          <div class="chart-placeholder">
            <div class="chart-bars">
              <div 
                v-for="(bar, index) in contentChartData" 
                :key="index" 
                class="chart-bar"
                :style="{ height: `${bar.height}%` }"
              ></div>
            </div>
            <div class="chart-labels">
              <span v-for="(label, index) in contentChartLabels" :key="index">{{ label }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 用户活跃度分布 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>用户活跃度分布</h3>
        </div>
        <div class="chart-content">
          <div class="pie-chart-placeholder">
            <div class="pie-chart">
              <div class="pie-segment active" :style="{ transform: `rotate(${activeAngle}deg)` }"></div>
              <div class="pie-segment inactive" :style="{ transform: `rotate(${inactiveAngle}deg)` }"></div>
              <div class="pie-segment new" :style="{ transform: `rotate(${newAngle}deg)` }"></div>
            </div>
            <div class="pie-legend">
              <div class="legend-item">
                <span class="legend-color active"></span>
                <span>活跃用户 ({{ activePercentage }}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-color inactive"></span>
                <span>不活跃用户 ({{ inactivePercentage }}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-color new"></span>
                <span>新用户 ({{ newPercentage }}%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 热门内容标签 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>热门内容标签</h3>
        </div>
        <div class="chart-content">
          <div class="tag-cloud">
            <span 
              v-for="tag in popularTags" 
              :key="tag.name"
              class="tag"
              :style="{ fontSize: `${tag.size}px`, opacity: tag.opacity }"
            >
              {{ tag.name }}
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 详细数据表格 -->
    <div class="data-table-container">
      <div class="table-header">
        <h3>详细数据</h3>
        <div class="table-controls">
          <select v-model="selectedDataType" @change="updateTableData">
            <option value="users">用户数据</option>
            <option value="posts">帖子数据</option>
            <option value="comments">评论数据</option>
            <option value="games">游戏数据</option>
          </select>
          <button class="btn btn-primary" @click="exportData">
            <i class="icon-download"></i>
            导出数据
          </button>
        </div>
      </div>
      
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th v-for="column in tableColumns" :key="column.key">{{ column.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in tableData" :key="row.id">
              <td v-for="column in tableColumns" :key="column.key">
                {{ row[column.key] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="table-pagination">
        <button 
          class="btn btn-secondary" 
          :disabled="currentTablePage === 1" 
          @click="currentTablePage--"
        >
          上一页
        </button>
        <span class="page-info">第 {{ currentTablePage }} 页，共 {{ totalTablePages }} 页</span>
        <button 
          class="btn btn-secondary" 
          :disabled="currentTablePage === totalTablePages" 
          @click="currentTablePage++"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'

export default {
  name: 'AnalyticsDashboard',
  setup() {
    // 数据
    const selectedRange = ref('30')
    const customStartDate = ref('')
    const customEndDate = ref('')
    const userChartType = ref('daily')
    const contentChartType = ref('daily')
    const selectedDataType = ref('users')
    const currentTablePage = ref(1)
    const itemsPerPage = 10
    
    // 概览数据
    const totalUsers = ref(12456)
    const userGrowth = ref(12.5)
    const totalPosts = ref(3456)
    const postGrowth = ref(8.3)
    const totalComments = ref(23456)
    const commentGrowth = ref(15.7)
    const activeUsers = ref(7890)
    const activityGrowth = ref(5.2)
    
    // 图表数据
    const userChartData = ref([
      { height: 65 }, { height: 70 }, { height: 80 }, { height: 75 }, 
      { height: 85 }, { height: 90 }, { height: 95 }, { height: 88 },
      { height: 92 }, { height: 85 }, { height: 78 }, { height: 82 }
    ])
    
    const userChartLabels = ref(['1日', '2日', '3日', '4日', '5日', '6日', '7日', '8日', '9日', '10日', '11日', '12日'])
    
    const contentChartData = ref([
      { height: 45 }, { height: 55 }, { height: 60 }, { height: 52 }, 
      { height: 65 }, { height: 70 }, { height: 68 }, { height: 75 },
      { height: 72 }, { height: 78 }, { height: 65 }, { height: 70 }
    ])
    
    const contentChartLabels = ref(['1日', '2日', '3日', '4日', '5日', '6日', '7日', '8日', '9日', '10日', '11日', '12日'])
    
    // 用户活跃度数据
    const activePercentage = ref(63)
    const inactivePercentage = ref(25)
    const newPercentage = ref(12)
    
    const activeAngle = computed(() => (activePercentage.value / 100) * 360)
    const inactiveAngle = computed(() => (inactivePercentage.value / 100) * 360)
    const newAngle = computed(() => (newPercentage.value / 100) * 360)
    
    // 热门标签
    const popularTags = ref([
      { name: '艾尔登法环', size: 24, opacity: 1 },
      { name: '塞尔达传说', size: 22, opacity: 0.9 },
      { name: '攻略', size: 20, opacity: 0.8 },
      { name: 'PS5', size: 18, opacity: 0.7 },
      { name: 'Switch', size: 16, opacity: 0.6 },
      { name: 'Xbox', size: 14, opacity: 0.5 },
      { name: 'Steam', size: 12, opacity: 0.4 },
      { name: '独立游戏', size: 10, opacity: 0.3 }
    ])
    
    // 表格数据
    const tableColumns = computed(() => {
      switch (selectedDataType.value) {
        case 'users':
          return [
            { key: 'id', label: 'ID' },
            { key: 'username', label: '用户名' },
            { key: 'email', label: '邮箱' },
            { key: 'registerDate', label: '注册日期' },
            { key: 'lastActive', label: '最后活跃' },
            { key: 'postsCount', label: '帖子数' },
            { key: 'status', label: '状态' }
          ]
        case 'posts':
          return [
            { key: 'id', label: 'ID' },
            { key: 'title', label: '标题' },
            { key: 'author', label: '作者' },
            { key: 'category', label: '分类' },
            { key: 'views', label: '浏览量' },
            { key: 'comments', label: '评论数' },
            { key: 'createdAt', label: '创建时间' }
          ]
        case 'comments':
          return [
            { key: 'id', label: 'ID' },
            { key: 'author', label: '作者' },
            { key: 'postTitle', label: '所属帖子' },
            { key: 'content', label: '内容' },
            { key: 'likes', label: '点赞数' },
            { key: 'createdAt', label: '创建时间' }
          ]
        case 'games':
          return [
            { key: 'id', label: 'ID' },
            { key: 'name', label: '游戏名称' },
            { key: 'platform', label: '平台' },
            { key: 'genre', label: '类型' },
            { key: 'releaseDate', label: '发布日期' },
            { key: 'rating', label: '评分' },
            { key: 'postsCount', label: '相关帖子' }
          ]
        default:
          return []
      }
    })
    
    const tableData = ref([])
    const totalTablePages = computed(() => Math.ceil(tableData.value.length / itemsPerPage))
    
    // 方法
    const updateDateRange = () => {
      if (selectedRange.value !== 'custom') {
        // 根据选择的时间范围更新数据
        fetchAnalyticsData()
      }
    }
    
    const updateCustomDateRange = () => {
      if (customStartDate.value && customEndDate.value) {
        // 根据自定义日期范围更新数据
        fetchAnalyticsData()
      }
    }
    
    const fetchAnalyticsData = () => {
      // 模拟从API获取分析数据
      // 在实际应用中，这里应该调用API获取数据
      
      // 更新图表数据
      if (userChartType.value === 'weekly') {
        userChartLabels.value = ['第1周', '第2周', '第3周', '第4周']
        userChartData.value = [
          { height: 60 }, { height: 75 }, { height: 85 }, { height: 90 }
        ]
      } else if (userChartType.value === 'monthly') {
        userChartLabels.value = ['1月', '2月', '3月', '4月', '5月', '6月']
        userChartData.value = [
          { height: 50 }, { height: 60 }, { height: 70 }, { height: 80 }, 
          { height: 85 }, { height: 90 }
        ]
      } else {
        userChartLabels.value = ['1日', '2日', '3日', '4日', '5日', '6日', '7日', '8日', '9日', '10日', '11日', '12日']
        userChartData.value = [
          { height: 65 }, { height: 70 }, { height: 80 }, { height: 75 }, 
          { height: 85 }, { height: 90 }, { height: 95 }, { height: 88 },
          { height: 92 }, { height: 85 }, { height: 78 }, { height: 82 }
        ]
      }
      
      // 更新内容图表数据
      if (contentChartType.value === 'weekly') {
        contentChartLabels.value = ['第1周', '第2周', '第3周', '第4周']
        contentChartData.value = [
          { height: 40 }, { height: 55 }, { height: 65 }, { height: 70 }
        ]
      } else if (contentChartType.value === 'monthly') {
        contentChartLabels.value = ['1月', '2月', '3月', '4月', '5月', '6月']
        contentChartData.value = [
          { height: 35 }, { height: 45 }, { height: 55 }, { height: 65 }, 
          { height: 70 }, { height: 75 }
        ]
      } else {
        contentChartLabels.value = ['1日', '2日', '3日', '4日', '5日', '6日', '7日', '8日', '9日', '10日', '11日', '12日']
        contentChartData.value = [
          { height: 45 }, { height: 55 }, { height: 60 }, { height: 52 }, 
          { height: 65 }, { height: 70 }, { height: 68 }, { height: 75 },
          { height: 72 }, { height: 78 }, { height: 65 }, { height: 70 }
        ]
      }
    }
    
    const updateTableData = () => {
      // 根据选择的数据类型更新表格数据
      currentTablePage.value = 1
      
      switch (selectedDataType.value) {
        case 'users':
          tableData.value = [
            { id: 1, username: 'player001', email: 'player001@example.com', registerDate: '2023-01-15', lastActive: '2023-05-20', postsCount: 12, status: '活跃' },
            { id: 2, username: 'gamer2023', email: 'gamer2023@example.com', registerDate: '2023-02-20', lastActive: '2023-05-18', postsCount: 8, status: '活跃' },
            { id: 3, username: 'casualPlayer', email: 'casual@example.com', registerDate: '2023-03-10', lastActive: '2023-04-05', postsCount: 3, status: '不活跃' },
            { id: 4, username: 'proGamer', email: 'pro@example.com', registerDate: '2023-01-05', lastActive: '2023-05-22', postsCount: 25, status: '活跃' },
            { id: 5, username: 'newbie123', email: 'newbie@example.com', registerDate: '2023-05-15', lastActive: '2023-05-22', postsCount: 1, status: '新用户' }
          ]
          break
        case 'posts':
          tableData.value = [
            { id: 1, title: '《艾尔登法环》全Boss攻略指南', author: '游戏达人', category: '攻略', views: 15420, comments: 234, createdAt: '2023-05-15' },
            { id: 2, title: '《塞尔达传说：王国之泪》深度评测', author: '游戏评论家', category: '评测', views: 12350, comments: 189, createdAt: '2023-05-20' },
            { id: 3, title: 'PS5独占游戏推荐清单', author: '主机玩家', category: '推荐', views: 9870, comments: 156, createdAt: '2023-05-18' },
            { id: 4, title: '《星空》首发体验分享', author: '太空探险家', category: '体验', views: 8650, comments: 142, createdAt: '2023-05-22' },
            { id: 5, title: '独立游戏《Hades》为什么值得一玩', author: '独立爱好者', category: '评测', views: 7540, comments: 98, createdAt: '2023-05-10' }
          ]
          break
        case 'comments':
          tableData.value = [
            { id: 1, author: '热心玩家', postTitle: '《艾尔登法环》全Boss攻略指南', content: '这个攻略写得很好，但是我觉得有些Boss的打法还可以优化...', likes: 45, createdAt: '2023-05-16' },
            { id: 2, author: '新手小白', postTitle: '《塞尔达传说：王国之泪》深度评测', content: '看完评测后决定入手了，果然没有失望！', likes: 32, createdAt: '2023-05-21' },
            { id: 3, author: '资深玩家', postTitle: 'PS5独占游戏推荐清单', content: '推荐清单很全面，但是我觉得还应该加上《战神：诸神黄昏》', likes: 28, createdAt: '2023-05-19' },
            { id: 4, author: '科幻迷', postTitle: '《星空》首发体验分享', content: '期待这款游戏很久了，希望不要让玩家失望', likes: 56, createdAt: '2023-05-23' },
            { id: 5, author: '游戏收藏家', postTitle: '独立游戏《Hades》为什么值得一玩', content: 'Hades确实是一款非常优秀的独立游戏，美术风格和游戏机制都很棒', likes: 41, createdAt: '2023-05-11' }
          ]
          break
        case 'games':
          tableData.value = [
            { id: 1, name: '艾尔登法环', platform: 'PS5, Xbox, PC', genre: '动作RPG', releaseDate: '2022-02-25', rating: 9.5, postsCount: 342 },
            { id: 2, name: '塞尔达传说：王国之泪', platform: 'Switch', genre: '冒险', releaseDate: '2023-05-12', rating: 9.8, postsCount: 256 },
            { id: 3, name: '星空', platform: 'Xbox, PC', genre: 'RPG', releaseDate: '2023-09-06', rating: 8.5, postsCount: 189 },
            { id: 4, name: '战神：诸神黄昏', platform: 'PS5, PS4', genre: '动作', releaseDate: '2022-11-09', rating: 9.2, postsCount: 178 },
            { id: 5, name: 'Hades', platform: 'Switch, PC, PS5, Xbox', genre: 'Roguelike', releaseDate: '2020-09-17', rating: 9.0, postsCount: 123 }
          ]
          break
        default:
          tableData.value = []
      }
    }
    
    const exportData = () => {
      // 在实际应用中，这里应该实现数据导出功能
      alert(`正在导出${selectedDataType.value === 'users' ? '用户' : selectedDataType.value === 'posts' ? '帖子' : selectedDataType.value === 'comments' ? '评论' : '游戏'}数据...`)
    }
    
    // 生命周期
    onMounted(() => {
      fetchAnalyticsData()
      updateTableData()
    })
    
    return {
      selectedRange,
      customStartDate,
      customEndDate,
      userChartType,
      contentChartType,
      selectedDataType,
      currentTablePage,
      totalTablePages,
      totalUsers,
      userGrowth,
      totalPosts,
      postGrowth,
      totalComments,
      commentGrowth,
      activeUsers,
      activityGrowth,
      userChartData,
      userChartLabels,
      contentChartData,
      contentChartLabels,
      activePercentage,
      inactivePercentage,
      newPercentage,
      activeAngle,
      inactiveAngle,
      newAngle,
      popularTags,
      tableColumns,
      tableData,
      updateDateRange,
      updateCustomDateRange,
      updateTableData,
      exportData
    }
  }
}
</script>

<style scoped>
.analytics-dashboard {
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

.date-range-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.date-range-selector label {
  font-weight: 500;
}

.date-range-selector select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.custom-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.custom-range input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  display: flex;
  align-items: center;
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 15px;
  font-size: 24px;
  color: white;
}

.user-icon {
  background-color: #4285f4;
}

.post-icon {
  background-color: #34a853;
}

.comment-icon {
  background-color: #fbbc05;
}

.activity-icon {
  background-color: #ea4335;
}

.card-content h3 {
  margin: 0 0 5px 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.card-content p {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}

.change {
  font-size: 12px;
  font-weight: 500;
}

.change.positive {
  color: #34a853;
}

.change.negative {
  color: #ea4335;
}

.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.chart-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.chart-controls {
  display: flex;
  gap: 5px;
}

.chart-content {
  height: 250px;
}

.chart-placeholder {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  height: 200px;
  gap: 10px;
}

.chart-bar {
  flex: 1;
  background-color: #4285f4;
  border-radius: 4px 4px 0 0;
  min-height: 10px;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
}

.pie-chart-placeholder {
  height: 100%;
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.pie-chart {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  position: relative;
  overflow: hidden;
}

.pie-segment {
  position: absolute;
  width: 100%;
  height: 100%;
  clip-path: polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 50% 100%);
  transform-origin: center;
}

.pie-segment.active {
  background-color: #4285f4;
}

.pie-segment.inactive {
  background-color: #fbbc05;
}

.pie-segment.new {
  background-color: #34a853;
}

.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.legend-color.active {
  background-color: #4285f4;
}

.legend-color.inactive {
  background-color: #fbbc05;
}

.legend-color.new {
  background-color: #34a853;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.tag {
  display: inline-block;
  padding: 5px 10px;
  background-color: #f5f5f5;
  border-radius: 20px;
  color: #333;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.tag:hover {
  background-color: #e0e0e0;
}

.data-table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.table-controls {
  display: flex;
  gap: 10px;
  align-items: center;
}

.table-controls select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  background-color: #f5f5f5;
  font-weight: 500;
  color: #333;
}

.data-table tr:hover {
  background-color: #f9f9f9;
}

.table-pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
}

.page-info {
  color: #666;
}

/* 按钮样式 */
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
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

.btn-sm {
  padding: 5px 10px;
  font-size: 12px;
}

.btn.active {
  background-color: #4285f4;
  color: white;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 图标样式 */
.icon-download::before {
  content: "↓";
  margin-right: 5px;
}

.icon-users::before {
  content: "👥";
}

.icon-documents::before {
  content: "📄";
}

.icon-comments::before {
  content: "💬";
}

.icon-activity::before {
  content: "📊";
}
</style>