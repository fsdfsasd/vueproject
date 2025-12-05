<template>
  <div class="game-management">
    <div class="page-header">
      <h1>游戏管理</h1>
      <p>管理平台上的所有游戏信息</p>
    </div>
    
    <div class="actions-bar">
      <button class="btn btn-primary" @click="showAddGameModal = true">
        <i class="icon-plus"></i> 添加游戏
      </button>
      <div class="search-box">
        <input 
          type="text" 
          placeholder="搜索游戏..." 
          v-model="searchQuery"
          @input="filterGames"
        >
        <i class="icon-search"></i>
      </div>
    </div>
    
    <div class="games-table-container">
      <table class="games-table">
        <thead>
          <tr>
            <th>游戏名称</th>
            <th>类型</th>
            <th>开发商</th>
            <th>发布日期</th>
            <th>评分</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="game in filteredGames" :key="game.id">
            <td>
              <div class="game-info">
                <img :src="game.coverImage || '/placeholder-game.jpg'" alt="游戏封面" class="game-cover">
                <span>{{ game.name }}</span>
              </div>
            </td>
            <td>{{ game.genre }}</td>
            <td>{{ game.developer }}</td>
            <td>{{ formatDate(game.releaseDate) }}</td>
            <td>
              <div class="rating">
                <span class="score">{{ game.rating }}</span>
                <div class="stars">
                  <i 
                    v-for="i in 5" 
                    :key="i" 
                    class="icon-star"
                    :class="{ filled: i <= Math.round(game.rating / 2) }"
                  ></i>
                </div>
              </div>
            </td>
            <td>
              <span 
                class="status" 
                :class="{ active: game.status === 'published', inactive: game.status === 'draft' }"
              >
                {{ game.status === 'published' ? '已发布' : '草稿' }}
              </span>
            </td>
            <td>
              <div class="actions">
                <button class="btn btn-sm btn-secondary" @click="editGame(game)">编辑</button>
                <button class="btn btn-sm btn-danger" @click="confirmDelete(game)">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div class="pagination">
      <button 
        class="btn btn-secondary" 
        :disabled="currentPage === 1" 
        @click="currentPage--"
      >
        上一页
      </button>
      <span class="page-info">第 {{ currentPage }} 页，共 {{ totalPages }} 页</span>
      <button 
        class="btn btn-secondary" 
        :disabled="currentPage === totalPages" 
        @click="currentPage++"
      >
        下一页
      </button>
    </div>
    
    <!-- 添加/编辑游戏模态框 -->
    <div v-if="showAddGameModal || editingGame" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingGame ? '编辑游戏' : '添加游戏' }}</h2>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveGame">
            <div class="form-group">
              <label for="gameName">游戏名称</label>
              <input type="text" id="gameName" v-model="gameForm.name" required>
            </div>
            <div class="form-group">
              <label for="gameGenre">游戏类型</label>
              <select id="gameGenre" v-model="gameForm.genre" required>
                <option value="">请选择</option>
                <option value="动作">动作</option>
                <option value="冒险">冒险</option>
                <option value="角色扮演">角色扮演</option>
                <option value="策略">策略</option>
                <option value="模拟">模拟</option>
                <option value="体育">体育</option>
                <option value="竞速">竞速</option>
              </select>
            </div>
            <div class="form-group">
              <label for="gameDeveloper">开发商</label>
              <input type="text" id="gameDeveloper" v-model="gameForm.developer" required>
            </div>
            <div class="form-group">
              <label for="gameReleaseDate">发布日期</label>
              <input type="date" id="gameReleaseDate" v-model="gameForm.releaseDate" required>
            </div>
            <div class="form-group">
              <label for="gameDescription">游戏描述</label>
              <textarea id="gameDescription" v-model="gameForm.description" rows="4"></textarea>
            </div>
            <div class="form-group">
              <label for="gameCoverImage">封面图片URL</label>
              <input type="url" id="gameCoverImage" v-model="gameForm.coverImage">
            </div>
            <div class="form-group">
              <label for="gameStatus">状态</label>
              <select id="gameStatus" v-model="gameForm.status">
                <option value="draft">草稿</option>
                <option value="published">已发布</option>
              </select>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeModal">取消</button>
              <button type="submit" class="btn btn-primary">保存</button>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <!-- 删除确认模态框 -->
    <div v-if="deletingGame" class="modal-overlay" @click="cancelDelete">
      <div class="modal-content modal-sm" @click.stop>
        <div class="modal-header">
          <h2>确认删除</h2>
        </div>
        <div class="modal-body">
          <p>确定要删除游戏 "{{ deletingGame.name }}" 吗？此操作不可撤销。</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="cancelDelete">取消</button>
          <button class="btn btn-danger" @click="deleteGame">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'

export default {
  name: 'GameManagement',
  setup() {
    // 数据
    const games = ref([])
    const searchQuery = ref('')
    const currentPage = ref(1)
    const itemsPerPage = 10
    const showAddGameModal = ref(false)
    const editingGame = ref(null)
    const deletingGame = ref(null)
    
    // 游戏表单
    const gameForm = reactive({
      name: '',
      genre: '',
      developer: '',
      releaseDate: '',
      description: '',
      coverImage: '',
      status: 'draft'
    })
    
    // 计算属性
    const filteredGames = computed(() => {
      let result = games.value
      
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(game => 
          game.name.toLowerCase().includes(query) ||
          game.genre.toLowerCase().includes(query) ||
          game.developer.toLowerCase().includes(query)
        )
      }
      
      return result
    })
    
    const totalPages = computed(() => {
      return Math.ceil(filteredGames.value.length / itemsPerPage)
    })
    
    const paginatedGames = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return filteredGames.value.slice(start, end)
    })
    
    // 方法
    const fetchGames = () => {
      // 模拟从API获取游戏数据
      // 在实际应用中，这里应该调用API
      games.value = [
        {
          id: 1,
          name: '赛博朋克2077',
          genre: '角色扮演',
          developer: 'CD Projekt Red',
          releaseDate: '2020-12-10',
          rating: 7.5,
          status: 'published',
          coverImage: '/cyberpunk2077.jpg',
          description: '一款开放世界动作冒险RPG游戏'
        },
        {
          id: 2,
          name: '艾尔登法环',
          genre: '动作',
          developer: 'FromSoftware',
          releaseDate: '2022-02-25',
          rating: 9.5,
          status: 'published',
          coverImage: '/eldenring.jpg',
          description: '一款开放世界动作RPG游戏'
        },
        {
          id: 3,
          name: '塞尔达传说：王国之泪',
          genre: '冒险',
          developer: '任天堂',
          releaseDate: '2023-05-12',
          rating: 9.8,
          status: 'published',
          coverImage: '/zelda.jpg',
          description: '一款开放世界冒险游戏'
        },
        {
          id: 4,
          name: '霍格沃茨之遗',
          genre: '角色扮演',
          developer: 'Avalanche Software',
          releaseDate: '2023-02-10',
          rating: 8.2,
          status: 'published',
          coverImage: '/hogwarts.jpg',
          description: '一款基于哈利波特世界的开放世界RPG游戏'
        }
      ]
    }
    
    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString()
    }
    
    const filterGames = () => {
      currentPage.value = 1
    }
    
    const editGame = (game) => {
      editingGame.value = { ...game }
      Object.assign(gameForm, editingGame.value)
    }
    
    const saveGame = () => {
      if (editingGame.value) {
        // 更新现有游戏
        const index = games.value.findIndex(g => g.id === editingGame.value.id)
        if (index !== -1) {
          games.value[index] = { ...gameForm, id: editingGame.value.id }
        }
      } else {
        // 添加新游戏
        const newGame = {
          ...gameForm,
          id: Date.now(),
          rating: 0
        }
        games.value.push(newGame)
      }
      
      closeModal()
    }
    
    const confirmDelete = (game) => {
      deletingGame.value = game
    }
    
    const deleteGame = () => {
      if (deletingGame.value) {
        games.value = games.value.filter(g => g.id !== deletingGame.value.id)
        cancelDelete()
      }
    }
    
    const cancelDelete = () => {
      deletingGame.value = null
    }
    
    const closeModal = () => {
      showAddGameModal.value = false
      editingGame.value = null
      
      // 重置表单
      Object.assign(gameForm, {
        name: '',
        genre: '',
        developer: '',
        releaseDate: '',
        description: '',
        coverImage: '',
        status: 'draft'
      })
    }
    
    // 生命周期
    onMounted(() => {
      fetchGames()
    })
    
    return {
      games,
      searchQuery,
      currentPage,
      totalPages,
      filteredGames,
      paginatedGames,
      showAddGameModal,
      editingGame,
      deletingGame,
      gameForm,
      formatDate,
      filterGames,
      editGame,
      saveGame,
      confirmDelete,
      deleteGame,
      cancelDelete,
      closeModal
    }
  }
}
</script>

<style scoped>
.game-management {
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

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-box {
  position: relative;
  width: 300px;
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

.games-table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.games-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 4px;
  overflow: hidden;
}

.games-table th,
.games-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.games-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.game-info {
  display: flex;
  align-items: center;
}

.game-cover {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
  margin-right: 10px;
}

.rating {
  display: flex;
  align-items: center;
}

.rating .score {
  margin-right: 8px;
  font-weight: 600;
}

.stars {
  display: flex;
}

.icon-star {
  color: #ddd;
  margin-right: 2px;
}

.icon-star.filled {
  color: #f5c518;
}

.status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status.active {
  background-color: #e6f7e6;
  color: #2e7d32;
}

.status.inactive {
  background-color: #f3f3f3;
  color: #757575;
}

.actions {
  display: flex;
  gap: 8px;
}

.pagination {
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
  background-color: #4caf50;
  color: white;
}

.btn-primary:hover {
  background-color: #3d8b40;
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

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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

.modal-content.modal-sm {
  max-width: 400px;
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

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
</style>