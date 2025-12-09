<template>
  <div class="recommended-games-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>推荐游戏</h1>
      <p>精选热门游戏，总有一款适合你</p>
    </div>
    

    
    <!-- 游戏列表 -->
    <div class="game-listings">
      <!-- 热门单机 -->
      <div class="game-category">
        <h2 class="category-title">热门单机</h2>
        <div class="game-grid">
          <router-link 
            v-for="game in hotGames" 
            :key="game.id"
            :to="`/game/${game.id}`"
            class="game-card-link"
          >
            <GameCard :game="game" />
          </router-link>
        </div>
      </div>
      
      <!-- 近期新作 -->
      <div class="game-category">
        <h2 class="category-title">近期新作</h2>
        <div class="game-grid">
          <router-link 
            v-for="game in newGames" 
            :key="game.id"
            :to="`/game/${game.id}`"
            class="game-card-link"
          >
            <GameCard :game="game" />
          </router-link>
        </div>
      </div>
      

    </div>
    
    <!-- 页脚 -->
    <footer class="main-footer">
      <div class="footer-content">
        <p>© 2025 次元回廊 - 游戏社区平台</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref } from 'vue'
import GameCard from '../components/GameCard.vue'
// 导入所有游戏图片
import gwlrImage from '@/assets/static_assets/怪物猎人：荒野.jpg'
import skyrimImage from '@/assets/static_assets/上古卷轴5：天际.jpg'
import kingdomComeImage from '@/assets/static_assets/天国：拯救2.jpg'
import lightShadowImage from '@/assets/static_assets/光与影：33号远征队.jpg'
import assassinImage from '@/assets/static_assets/刺客信条：影.jpg'
import witcherImage from '@/assets/static_assets/巫师3：狂猎.jpg'
import escapeTarkovImage from '@/assets/static_assets/逃离塔科夫.jpg'
import codImage from '@/assets/static_assets/使命召唤：黑色行动7.jpg'
import europaImage from '@/assets/static_assets/欧洲风云5.jpeg'
import superBakiBallImage from '@/assets/static_assets/超级巴基球.jpg'
import destroyCreateKingImage from '@/assets/static_assets/破坏创造王.jpg'
import escapeRoomImage from '@/assets/static_assets/密室逃脱模拟器2.jpg'

export default {
  name: 'RecommendedGamesPage',
  components: {
    GameCard
  },
  setup() {
    // 热门单机游戏数据
    const hotGames = ref([
      {
        id: 'game-7',
        name: '怪物猎人：荒野',
        rating: 8.2,
        image: gwlrImage,
        imageType: 'url',
        date: '1月17日'
      },
      {
        id: 'game-8',
        name: '上古卷轴5：天际',
        rating: 9.5,
        image: skyrimImage,
        imageType: 'url',
        date: '11月11日'
      },
      {
        id: 'game-9',
        name: '天国：拯救2',
        rating: 8.8,
        image: kingdomComeImage,
        imageType: 'url',
        date: '2月22日'
      },
      {
        id: 'game-10',
        name: '光与影：33号远征队',
        rating: 8.0,
        image: lightShadowImage,
        imageType: 'url',
        date: '3月15日'
      },
      {
        id: 'game-11',
        name: '刺客信条：影',
        rating: 8.5,
        image: assassinImage,
        imageType: 'url',
        date: '4月20日'
      },
      {
        id: 'game-12',
        name: '巫师3：狂猎',
        rating: 9.7,
        image: witcherImage,
        imageType: 'url',
        date: '5月18日'
      }
    ])
    
    // 近期新作游戏数据
    const newGames = ref([
      {
        id: 'game-13',
        name: '逃离塔科夫',
        rating: 8.3,
        image: escapeTarkovImage,
        imageType: 'url',
        date: '6月10日'
      },
      {
        id: 'game-14',
        name: '使命召唤：黑色行动7',
        rating: 8.7,
        image: codImage,
        imageType: 'url',
        date: '7月15日'
      },
      {
        id: 'game-15',
        name: '欧洲风云5',
        rating: 8.9,
        image: europaImage,
        imageType: 'url',
        date: '8月22日'
      },
      {
        id: 'game-16',
        name: '超级巴基球',
        rating: 7.8,
        image: superBakiBallImage,
        imageType: 'url',
        date: '9月30日'
      },
      {
        id: 'game-17',
        name: '破坏创造王',
        rating: 7.5,
        image: destroyCreateKingImage,
        imageType: 'url',
        date: '10月12日'
      },
      {
        id: 'game-18',
        name: '密室逃脱模拟器2',
        rating: 8.1,
        image: escapeRoomImage,
        imageType: 'url',
        date: '11月5日'
      }
    ])
    

    
    return {
      hotGames,
      newGames
    }
  }
}
</script>

<style scoped>
.recommended-games-page {
  min-height: 100vh;
  background-color: #f8fafc;
}

.page-header {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
  text-align: center;
}

.page-header h1 {
  font-size: 2.5rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.page-header p {
  font-size: 1.125rem;
  color: #6b7280;
}

.game-tabs {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.game-tabs::-webkit-scrollbar {
  display: none;
}

.tab-btn {
  padding: 0.75rem 1.5rem;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.05s;
  white-space: nowrap;
}

.tab-btn:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.tab-btn.active {
  background-color: #4a9eff;
  color: white;
  border-color: #4a9eff;
}

.game-listings {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 1rem;
}

.game-category {
  margin-bottom: 3rem;
}

.category-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e5e7eb;
}

.game-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 1rem;
  }
  
  .game-card-link {
    text-decoration: none;
    color: inherit;
    display: block;
    transition: transform 0.05s;
  }
  
  .game-card-link:hover {
    transform: translateY(-2px);
  }

.main-footer {
  background-color: #1f2937;
  color: #d1d5db;
  padding: 2rem 0;
  margin-top: 4rem;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  text-align: center;
}
</style>