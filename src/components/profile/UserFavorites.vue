<template>
  <div class="favorites-container">
    <h2>收藏的游戏</h2>
    <div v-if="isLoading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载收藏游戏中...</p>
    </div>
    <div v-else-if="favoriteGames.length === 0" class="empty-state">
      <div class="empty-icon">🎮</div>
      <h3>还没有收藏任何游戏</h3>
      <p>快去游戏商城发现您喜欢的游戏吧！</p>
      <button class="btn-primary" @click="goToGameStore">前往游戏商城</button>
    </div>
    <div v-else class="games-grid">
      <div 
        v-for="game in favoriteGames" 
        :key="game.id" 
        class="game-card"
        @click="viewGameDetail(game.id)"
      >
        <div class="game-image">
          <img :src="convertToLocalImage(game.image || 'https://picsum.photos/seed/game/300/200.jpg')" :alt="game.name" />
        </div>
        <div class="game-info">
          <h3 class="game-title">{{ game.name }}</h3>
          <div class="game-meta">
            <span class="game-genre">{{ game.genre }}</span>
            <div class="game-rating">
              <span class="rating-stars">★★★★★</span>
              <span class="rating-value">{{ game.rating }}</span>
            </div>
          </div>
          <div class="game-price">¥{{ game.price }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useGameStore } from '@/stores/gameStore'
import { convertToLocalImage } from '@/utils/imageManager'

export default {
  name: 'UserFavorites',
  setup() {
    const userStore = useUserStore()
    const gameStore = useGameStore()
    const isLoading = ref(true)
    const favoriteGames = ref([])

    const loadFavoriteGames = async () => {
      try {
        if (gameStore.games.length === 0) {
          await gameStore.fetchGames()
        }
        
        const userFavorites = userStore.user?.favorites || []
        
        if (userFavorites.length === 0) {
          favoriteGames.value = []
          return
        }
        
        let matchedGames = gameStore.games.filter(game => 
          userFavorites.includes(game.id)
        )
        
        if (matchedGames.length === 0) {
          matchedGames = gameStore.games.filter(game => {
            const gameTitleForMatch = game.title.toLowerCase()
              .replace(/[^a-z0-9\s]/g, '')
              .replace(/\s+/g, '-')
            return userFavorites.some(favId => favId === gameTitleForMatch)
          })
        }
        
        if (matchedGames.length === 0) {
          matchedGames = gameStore.games.filter(game => {
            const gameTitle = game.title.toLowerCase()
            return userFavorites.some(favId => {
              const favIdForMatch = favId.replace(/-/g, ' ')
              return gameTitle.includes(favIdForMatch) || favIdForMatch.includes(gameTitle)
            })
          })
        }
        
        favoriteGames.value = matchedGames
      } catch (error) {
        console.error('加载收藏游戏失败:', error)
        favoriteGames.value = []
      } finally {
        isLoading.value = false
      }
    }

    const viewGameDetail = (gameId) => {
      // Implement navigation or emit event
      console.log('View game detail', gameId)
    }

    const goToGameStore = () => {
      // Implement navigation
      console.log('Go to game store')
    }

    onMounted(() => {
      loadFavoriteGames()
    })

    return {
      isLoading,
      favoriteGames,
      convertToLocalImage,
      viewGameDetail,
      goToGameStore
    }
  }
}
</script>

<style scoped>
.favorites-container {
  width: 100%;
}

.loading-container, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top: 4px solid #4a9eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.game-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.3s;
  cursor: pointer;
}

.game-card:hover {
  transform: translateY(-5px);
}

.game-image img {
  width: 100%;
  height: 120px;
  object-fit: cover;
}

.game-info {
  padding: 15px;
}

.game-title {
  color: white;
  font-size: 16px;
  margin: 0 0 10px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.game-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.game-price {
  color: #4a9eff;
  font-weight: bold;
}

.btn-primary {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  margin-top: 15px;
}
</style>
