<template>
  <div class="data-analytics">
    <div class="page-header">
      <h1>数据分析</h1>
      <p>查看论坛和游戏的详细数据分析</p>
    </div>
    
    <div class="date-range-selector">
      <label for="dateRange">时间范围:</label>
      <select id="dateRange" v-model="dateRange" @change="updateData">
        <option value="7days">最近7天</option>
        <option value="30days">最近30天</option>
        <option value="90days">最近90天</option>
        <option value="1year">最近一年</option>
        <option value="custom">自定义</option>
      </select>
      
      <div v-if="dateRange === 'custom'" class="custom-date-range">
        <input type="date" v-model="customStartDate" @change="updateData">
        <span>至</span>
        <input type="date" v-model="customEndDate" @change="updateData">
      </div>
    </div>
    
    <!-- 概览卡片 -->
    <div class="overview-cards">
      <div class="card">
        <div class="card-icon users">
          <i class="icon-users"></i>
        </div>
        <div class="card-content">
          <h3>{{ overviewData.totalUsers }}</h3>
          <p>总用户数</p>
          <div class="trend" :class="overviewData.usersTrend > 0 ? 'positive' : 'negative'">
            {{ overviewData.usersTrend > 0 ? '+' : '' }}{{ overviewData.usersTrend }}%
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon posts">
          <i class="icon-posts"></i>
        </div>
        <div class="card-content">
          <h3>{{ overviewData.totalPosts }}</h3>
          <p>总帖子数</p>
          <div class="trend" :class="overviewData.postsTrend > 0 ? 'positive' : 'negative'">
            {{ overviewData.postsTrend > 0 ? '+' : '' }}{{ overviewData.postsTrend }}%
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon comments">
          <i class="icon-comments"></i>
        </div>
        <div class="card-content">
          <h3>{{ overviewData.totalComments }}</h3>
          <p>总评论数</p>
          <div class="trend" :class="overviewData.commentsTrend > 0 ? 'positive' : 'negative'">
            {{ overviewData.commentsTrend > 0 ? '+' : '' }}{{ overviewData.commentsTrend }}%
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-icon games">
          <i class="icon-games"></i>
        </div>
        <div class="card-content">
          <h3>{{ overviewData.totalGames }}</h3>
          <p>游戏数量</p>
          <div class="trend" :class="overviewData.gamesTrend > 0 ? 'positive' : 'negative'">
            {{ overviewData.gamesTrend > 0 ? '+' : '' }}{{ overviewData.gamesTrend }}%
          </div>
        </div>
      </div>
    </div>
    
    <!-- 图表区域 -->
    <div class="charts-container">
      <div class="chart-container">
        <div class="chart-header">
          <h3>用户增长趋势</h3>
          <div class="chart-actions">
            <button 
              class="btn btn-sm" 
              :class="{ active: userGrowthChartType === 'line' }"
              @click="userGrowthChartType = 'line'"
            >
              折线图
            </button>
            <button 
              class="btn btn-sm" 
              :class="{ active: userGrowthChartType === 'bar' }"
              @click="userGrowthChartType = 'bar'"
            >
              柱状图
            </button>
          </div>
        </div>
        <div class="chart-placeholder">
          <!-- 这里应该是一个实际的图表组件 -->
          <div class="mock-chart">
            <div class="chart-bars">
              <div 
                v-for="(value, index) in userGrowthData" 
                :key="index" 
                class="chart-bar"
                :style="{ height: `${(value / Math.max(...userGrowthData)) * 100}%` }"
              ></div>
            </div>
            <div class="chart-labels">
              <span v-for="(label, index) in userGrowthLabels" :key="index">{{ label }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="chart-container">
        <div class="chart-header">
          <h3>内容发布趋势</h3>
          <div class="chart-actions">
            <button 
              class="btn btn-sm" 
              :class="{ active: contentChartType === 'line' }"
              @click="contentChartType = 'line'"
            >
              折线图
            </button>
            <button 
              class="btn btn-sm" 
              :class="{ active: contentChartType === 'bar' }"
              @click="contentChartType = 'bar'"
            >
              柱状图
            </button>
          </div>
        </div>
        <div class="chart-placeholder">
          <!-- 这里应该是一个实际的图表组件 -->
          <div class="mock-chart">
            <div class="chart-bars">
              <div 
                v-for="(value, index) in contentData" 
                :key="index" 
                class="chart-bar"
                :style="{ height: `${(value / Math.max(...contentData)) * 100}%` }"
              ></div>
            </div>
            <div class="chart-labels">
              <span v-for="(label, index) in contentLabels" :key="index">{{ label }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 数据表格区域 -->
    <div class="data-tables">
      <div class="table-tabs">
        <button 
          class="tab" 
          :class="{ active: activeTable === 'users' }"
          @click="activeTable = 'users'"
        >
          用户数据
        </button>
        <button 
          class="tab" 
          :class="{ active: activeTable === 'posts' }"
          @click="activeTable = 'posts'"
        >
          帖子数据
        </button>
        <button 
          class="tab" 
          :class="{ active: activeTable === 'comments' }"
          @click="activeTable = 'comments'"
        >
          评论数据
        </button>
        <button 
          class="tab" 
          :class="{ active: activeTable === 'games' }"
          @click="activeTable = 'games'"
        >
          游戏数据
        </button>
      </div>
      
      <div class="table-container">
        <!-- 用户数据表格 -->
        <div v-if="activeTable === 'users'" class="table-content">
          <div class="table-actions">
            <button class="btn btn-primary" @click="exportData('users')">
              <i class="icon-download"></i> 导出数据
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
          
          <table class="data-table">
            <thead>
              <tr>
                <th>用户ID</th>
                <th>用户名</th>
                <th>注册时间</th>
                <th>发帖数</th>
                <th>评论数</th>
                <th>活跃度</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsersData" :key="user.id">
                <td>{{ user.id }}</td>
                <td>{{ user.name }}</td>
                <td>{{ formatDate(user.registerDate) }}</td>
                <td>{{ user.postCount }}</td>
                <td>{{ user.commentCount }}</td>
                <td>
                  <div class="activity-bar">
                    <div 
                      class="activity-fill" 
                      :style="{ width: `${user.activity}%` }"
                    ></div>
                    <span>{{ user.activity }}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          
          <div class="table-pagination">
            <button 
              class="btn btn-secondary" 
              :disabled="userCurrentPage === 1" 
              @click="userCurrentPage--"
            >
              上一页
            </button>
            <span class="page-info">第 {{ userCurrentPage }} 页，共 {{ userTotalPages }} 页</span>
            <button 
              class="btn btn-secondary" 
              :disabled="userCurrentPage === userTotalPages" 
              @click="userCurrentPage++"
            >
              下一页
            </button>
          </div>
        </div>
        
        <!-- 帖子数据表格 -->
        <div v-if="activeTable === 'posts'" class="table-content">
          <div class="table-actions">
            <button class="btn btn-primary" @click="exportData('posts')">
              <i class="icon-download"></i> 导出数据
            </button>
            <div class="search-box">
              <input 
                type="text" 
                placeholder="搜索帖子..." 
                v-model="postSearchQuery"
              >
              <i class="icon-search"></i>
            </div>
          </div>
          
          <table class="data-table">
            <thead>
              <tr>
                <th>帖子ID</th>
                <th>标题</th>
                <th>作者</th>
                <th>发布时间</th>
                <th>浏览量</th>
                <th>点赞数</th>
                <th>评论数</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="post in filteredPostsData" :key="post.id">
                <td>{{ post.id }}</td>
                <td>{{ post.title }}</td>
                <td>{{ post.author }}</td>
                <td>{{ formatDate(post.publishDate) }}</td>
                <td>{{ post.views }}</td>
                <td>{{ post.likes }}</td>
                <td>{{ post.comments }}</td>
              </tr>
            </tbody>
          </table>
          
          <div class="table-pagination">
            <button 
              class="btn btn-secondary" 
              :disabled="postCurrentPage === 1" 
              @click="postCurrentPage--"
            >
              上一页
            </button>
            <span class="page-info">第 {{ postCurrentPage }} 页，共 {{ postTotalPages }} 页</span>
            <button 
              class="btn btn-secondary" 
              :disabled="postCurrentPage === postTotalPages" 
              @click="postCurrentPage++"
            >
              下一页
            </button>
          </div>
        </div>
        
        <!-- 评论数据表格 -->
        <div v-if="activeTable === 'comments'" class="table-content">
          <div class="table-actions">
            <button class="btn btn-primary" @click="exportData('comments')">
              <i class="icon-download"></i> 导出数据
            </button>
            <div class="search-box">
              <input 
                type="text" 
                placeholder="搜索评论..." 
                v-model="commentSearchQuery"
              >
              <i class="icon-search"></i>
            </div>
          </div>
          
          <table class="data-table">
            <thead>
              <tr>
                <th>评论ID</th>
                <th>内容</th>
                <th>作者</th>
                <th>帖子</th>
                <th>发布时间</th>
                <th>点赞数</th>
                <th>举报数</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="comment in filteredCommentsData" :key="comment.id">
                <td>{{ comment.id }}</td>
                <td>{{ truncateText(comment.content, 50) }}</td>
                <td>{{ comment.author }}</td>
                <td>{{ comment.postTitle }}</td>
                <td>{{ formatDate(comment.publishDate) }}</td>
                <td>{{ comment.likes }}</td>
                <td>{{ comment.reports }}</td>
              </tr>
            </tbody>
          </table>
          
          <div class="table-pagination">
            <button 
              class="btn btn-secondary" 
              :disabled="commentCurrentPage === 1" 
              @click="commentCurrentPage--"
            >
              上一页
            </button>
            <span class="page-info">第 {{ commentCurrentPage }} 页，共 {{ commentTotalPages }} 页</span>
            <button 
              class="btn btn-secondary" 
              :disabled="commentCurrentPage === commentTotalPages" 
              @click="commentCurrentPage++"
            >
              下一页
            </button>
          </div>
        </div>
        
        <!-- 游戏数据表格 -->
        <div v-if="activeTable === 'games'" class="table-content">
          <div class="table-actions">
            <button class="btn btn-primary" @click="exportData('games')">
              <i class="icon-download"></i> 导出数据
            </button>
            <div class="search-box">
              <input 
                type="text" 
                placeholder="搜索游戏..." 
                v-model="gameSearchQuery"
              >
              <i class="icon-search"></i>
            </div>
          </div>
          
          <table class="data-table">
            <thead>
              <tr>
                <th>游戏ID</th>
                <th>名称</th>
                <th>类型</th>
                <th>发布时间</th>
                <th>评分</th>
                <th>讨论数</th>
                <th>收藏数</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="game in filteredGamesData" :key="game.id">
                <td>{{ game.id }}</td>
                <td>{{ game.name }}</td>
                <td>{{ game.genre }}</td>
                <td>{{ formatDate(game.releaseDate) }}</td>
                <td>{{ game.rating }}</td>
                <td>{{ game.discussionCount }}</td>
                <td>{{ game.favoriteCount }}</td>
              </tr>
            </tbody>
          </table>
          
          <div class="table-pagination">
            <button 
              class="btn btn-secondary" 
              :disabled="gameCurrentPage === 1" 
              @click="gameCurrentPage--"
            >
              上一页
            </button>
            <span class="page-info">第 {{ gameCurrentPage }} 页，共 {{ gameTotalPages }} 页</span>
            <button 
              class="btn btn-secondary" 
              :disabled="gameCurrentPage === gameTotalPages" 
              @click="gameCurrentPage++"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'

export default {
  name: 'DataAnalytics',
  setup() {
    // 数据
    const dateRange = ref('30days')
    const customStartDate = ref('')
    const customEndDate = ref('')
    const activeTable = ref('users')
    const userGrowthChartType = ref('line')
    const contentChartType = ref('line')
    
    // 概览数据
    const overviewData = reactive({
      totalUsers: 12580,
      usersTrend: 12.5,
      totalPosts: 3420,
      postsTrend: 8.3,
      totalComments: 15670,
      commentsTrend: 15.2,
      totalGames: 128,
      gamesTrend: 5.7
    })
    
    // 图表数据
    const userGrowthData = ref([120, 135, 125, 145, 160, 175, 190, 205, 220, 235, 250, 265])
    const userGrowthLabels = ref(['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'])
    const contentData = ref([45, 52, 48, 58, 63, 70, 65, 72, 78, 85, 92, 88])
    const contentLabels = ref(['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'])
    
    // 表格数据
    const usersData = ref([])
    const postsData = ref([])
    const commentsData = ref([])
    const gamesData = ref([])
    
    // 搜索查询
    const userSearchQuery = ref('')
    const postSearchQuery = ref('')
    const commentSearchQuery = ref('')
    const gameSearchQuery = ref('')
    
    // 分页
    const userCurrentPage = ref(1)
    const postCurrentPage = ref(1)
    const commentCurrentPage = ref(1)
    const gameCurrentPage = ref(1)
    const itemsPerPage = 10
    
    // 计算属性
    const filteredUsersData = computed(() => {
      let result = [...usersData.value]
      if (userSearchQuery.value) {
        const query = userSearchQuery.value.toLowerCase()
        result = result.filter(user => 
          user.name.toLowerCase().includes(query)
        )
      }
      const start = (userCurrentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return result.slice(start, end)
    })
    
    const filteredPostsData = computed(() => {
      let result = [...postsData.value]
      if (postSearchQuery.value) {
        const query = postSearchQuery.value.toLowerCase()
        result = result.filter(post => 
          post.title.toLowerCase().includes(query) ||
          post.author.toLowerCase().includes(query)
        )
      }
      const start = (postCurrentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return result.slice(start, end)
    })
    
    const filteredCommentsData = computed(() => {
      let result = [...commentsData.value]
      if (commentSearchQuery.value) {
        const query = commentSearchQuery.value.toLowerCase()
        result = result.filter(comment => 
          comment.content.toLowerCase().includes(query) ||
          comment.author.toLowerCase().includes(query)
        )
      }
      const start = (commentCurrentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return result.slice(start, end)
    })
    
    const filteredGamesData = computed(() => {
      let result = [...gamesData.value]
      if (gameSearchQuery.value) {
        const query = gameSearchQuery.value.toLowerCase()
        result = result.filter(game => 
          game.name.toLowerCase().includes(query) ||
          game.genre.toLowerCase().includes(query)
        )
      }
      const start = (gameCurrentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return result.slice(start, end)
    })
    
    const userTotalPages = computed(() => {
      return Math.ceil(usersData.value.length / itemsPerPage)
    })
    
    const postTotalPages = computed(() => {
      return Math.ceil(postsData.value.length / itemsPerPage)
    })
    
    const commentTotalPages = computed(() => {
      return Math.ceil(commentsData.value.length / itemsPerPage)
    })
    
    const gameTotalPages = computed(() => {
      return Math.ceil(gamesData.value.length / itemsPerPage)
    })
    
    // 方法
    const updateData = () => {
      // 在实际应用中，这里应该根据日期范围从API获取数据
      console.log('更新数据', dateRange.value, customStartDate.value, customEndDate.value)
      
      // 模拟数据更新
      if (dateRange.value === '7days') {
        overviewData.totalUsers = 12580
        overviewData.usersTrend = 12.5
        overviewData.totalPosts = 3420
        overviewData.postsTrend = 8.3
        overviewData.totalComments = 15670
        overviewData.commentsTrend = 15.2
        overviewData.totalGames = 128
        overviewData.gamesTrend = 5.7
      } else if (dateRange.value === '30days') {
        overviewData.totalUsers = 13250
        overviewData.usersTrend = 15.2
        overviewData.totalPosts = 3680
        overviewData.postsTrend = 10.5
        overviewData.totalComments = 16250
        overviewData.commentsTrend = 18.7
        overviewData.totalGames = 135
        overviewData.gamesTrend = 7.2
      } else if (dateRange.value === '90days') {
        overviewData.totalUsers = 14520
        overviewData.usersTrend = 18.7
        overviewData.totalPosts = 3950
        overviewData.postsTrend = 12.8
        overviewData.totalComments = 17850
        overviewData.commentsTrend = 22.3
        overviewData.totalGames = 142
        overviewData.gamesTrend = 8.9
      } else if (dateRange.value === '1year') {
        overviewData.totalUsers = 16850
        overviewData.usersTrend = 25.3
        overviewData.totalPosts = 4520
        overviewData.postsTrend = 18.5
        overviewData.totalComments = 20500
        overviewData.commentsTrend = 30.2
        overviewData.totalGames = 158
        overviewData.gamesTrend = 12.5
      }
    }
    
    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString()
    }
    
    const truncateText = (text, maxLength) => {
      if (text.length <= maxLength) return text
      return text.substring(0, maxLength) + '...'
    }
    
    const exportData = (type) => {
      // 在实际应用中，这里应该调用API导出数据
      alert(`导出${type === 'users' ? '用户' : type === 'posts' ? '帖子' : type === 'comments' ? '评论' : '游戏'}数据`)
    }
    
    const fetchUsersData = () => {
      // 模拟从API获取用户数据
      usersData.value = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        name: `用户${i + 1}`,
        registerDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
        postCount: Math.floor(Math.random() * 100),
        commentCount: Math.floor(Math.random() * 500),
        activity: Math.floor(Math.random() * 100)
      }))
    }
    
    const fetchPostsData = () => {
      // 模拟从API获取帖子数据
      postsData.value = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        title: `帖子标题 ${i + 1}`,
        author: `用户${Math.floor(Math.random() * 20) + 1}`,
        publishDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
        views: Math.floor(Math.random() * 10000),
        likes: Math.floor(Math.random() * 1000),
        comments: Math.floor(Math.random() * 200)
      }))
    }
    
    const fetchCommentsData = () => {
      // 模拟从API获取评论数据
      commentsData.value = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        content: `这是评论内容 ${i + 1}，包含了一些讨论和观点。`.repeat(Math.floor(Math.random() * 5) + 1),
        author: `用户${Math.floor(Math.random() * 20) + 1}`,
        postTitle: `帖子标题 ${Math.floor(Math.random() * 20) + 1}`,
        publishDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
        likes: Math.floor(Math.random() * 100),
        reports: Math.floor(Math.random() * 5)
      }))
    }
    
    const fetchGamesData = () => {
      // 模拟从API获取游戏数据
      const gameNames = ['艾尔登法环', '塞尔达传说：王国之泪', '星空', '博德之门3', '霍格沃茨之遗', '原子之心', '生化危机4重制版', '暗黑破坏神4']
      const genres = ['RPG', '动作', '冒险', '射击', '策略']
      
      gamesData.value = Array.from({ length: 30 }, (_, i) => ({
        id: i + 1,
        name: gameNames[Math.floor(Math.random() * gameNames.length)],
        genre: genres[Math.floor(Math.random() * genres.length)],
        releaseDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
        rating: (Math.random() * 5 + 5).toFixed(1),
        discussionCount: Math.floor(Math.random() * 1000),
        favoriteCount: Math.floor(Math.random() * 500)
      }))
    }
    
    // 生命周期
    onMounted(() => {
      updateData()
      fetchUsersData()
      fetchPostsData()
      fetchCommentsData()
      fetchGamesData()
    })
    
    return {
      dateRange,
      customStartDate,
      customEndDate,
      activeTable,
      userGrowthChartType,
      contentChartType,
      overviewData,
      userGrowthData,
      userGrowthLabels,
      contentData,
      contentLabels,
      usersData,
      postsData,
      commentsData,
      gamesData,
      userSearchQuery,
      postSearchQuery,
      commentSearchQuery,
      gameSearchQuery,
      userCurrentPage,
      postCurrentPage,
      commentCurrentPage,
      gameCurrentPage,
      filteredUsersData,
      filteredPostsData,
      filteredCommentsData,
      filteredGamesData,
      userTotalPages,
      postTotalPages,
      commentTotalPages,
      gameTotalPages,
      updateData,
      formatDate,
      truncateText,
      exportData
    }
  }
}
</script>

<style scoped>
.data-analytics {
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
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.date-range-selector label {
  font-weight: 500;
}

.date-range-selector select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.custom-date-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.custom-date-range input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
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
  gap: 15px;
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.card-icon.users {
  background-color: #e3f2fd;
  color: #1976d2;
}

.card-icon.posts {
  background-color: #e8f5e9;
  color: #388e3c;
}

.card-icon.comments {
  background-color: #fff3e0;
  color: #f57c00;
}

.card-icon.games {
  background-color: #f3e5f5;
  color: #7b1fa2;
}

.card-content h3 {
  margin: 0 0 5px 0;
  font-size: 24px;
  color: #333;
}

.card-content p {
  margin: 0 0 10px 0;
  color: #666;
}

.trend {
  font-size: 14px;
  font-weight: 500;
}

.trend.positive {
  color: #388e3c;
}

.trend.negative {
  color: #d32f2f;
}

.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.chart-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.chart-header h3 {
  margin: 0;
  color: #333;
}

.chart-actions {
  display: flex;
  gap: 5px;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mock-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  height: 250px;
  gap: 10px;
}

.chart-bar {
  flex: 1;
  background-color: #4285f4;
  border-radius: 4px 4px 0 0;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
}

.data-tables {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-tabs {
  display: flex;
  border-bottom: 1px solid #ddd;
}

.tab {
  padding: 12px 20px;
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

.table-container {
  padding: 20px;
}

.table-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.table-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  background-color: #f9f9f9;
  font-weight: 500;
  color: #333;
}

.data-table tr:hover {
  background-color: #f9f9f9;
}

.activity-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100px;
}

.activity-fill {
  height: 8px;
  background-color: #4caf50;
  border-radius: 4px;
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
.icon-users::before {
  content: "👥";
}

.icon-posts::before {
  content: "📝";
}

.icon-comments::before {
  content: "💬";
}

.icon-games::before {
  content: "🎮";
}

.icon-download::before {
  content: "⬇️";
}

.icon-search::before {
  content: "🔍";
}
</style>