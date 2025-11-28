<template>
  <div class="recommended-games-page">
    <!-- 顶部导航栏 -->
    <header class="main-header">
      <div class="header-content">
        <router-link to="/" class="back-link">
          <svg class="back-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 10L5 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M10 15L5 10L10 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          返回首页
        </router-link>
        
        <div class="logo-section">
          <img src="/favicon.ico" alt="次元回廊" class="logo-img">
          <span class="logo-text">次元回廊</span>
        </div>
        
        <div class="user-section">
          <button class="login-btn">登录</button>
        </div>
      </div>
    </header>
    
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>推荐游戏</h1>
      <p>精选热门游戏，总有一款适合你</p>
    </div>
    
    <!-- 游戏分类标签 -->
    <div class="game-tabs">
      <button class="tab-btn active">热门单机</button>
      <button class="tab-btn">近期新作</button>
      <button class="tab-btn">即将上市</button>
      <button class="tab-btn">碗饭特卖</button>
    </div>
    
    <!-- 游戏列表 -->
    <div class="game-listings">
      <!-- 热门单机 -->
      <div class="game-category">
        <h2 class="category-title">热门单机</h2>
        <div class="game-grid">
          <router-link 
            v-for="game in hotGames" 
            :key="game.name"
            :to="`/game/${game.name}`"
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
            :key="game.name"
            :to="`/game/${game.name}`"
            class="game-card-link"
          >
            <GameCard :game="game" />
          </router-link>
        </div>
      </div>
      
      <!-- 即将上市 -->
      <div class="game-category">
        <h2 class="category-title">即将上市</h2>
        <div class="game-grid">
          <router-link 
            v-for="game in upcomingGames" 
            :key="game.name"
            :to="`/game/${game.name}`"
            class="game-card-link"
          >
            <GameCard :game="game" :is-upcoming="true" />
          </router-link>
        </div>
      </div>
      
      <!-- 碗饭特卖 -->
      <div class="game-category">
        <h2 class="category-title">碗饭特卖</h2>
        <div class="game-grid">
          <router-link 
            v-for="game in discountedGames" 
            :key="game.name"
            :to="`/game/${game.name}`"
            class="game-card-link"
          >
            <GameCard :game="game" :has-discount="true" />
          </router-link>
        </div>
      </div>
    </div>
    
    <!-- 页脚 -->
    <footer class="main-footer">
      <div class="footer-content">
        <p>© 2024 次元回廊 - 游戏社区平台</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref } from 'vue'
import GameCard from '../components/GameCard.vue'

export default {
  name: 'RecommendedGamesPage',
  components: {
    GameCard
  },
  setup() {
    // 热门单机游戏数据
    const hotGames = ref([
      {
        name: '怪物猎人：荒野',
        rating: 8.2,
        image: '🏔️',
        date: '1月17日'
      },
      {
        name: '上古卷轴5：天际',
        rating: 9.5,
        image: '🐉',
        date: '11月11日'
      },
      {
        name: '天国：拯救2',
        rating: 8.8,
        image: '⚔️',
        date: '2月22日'
      },
      {
        name: '光影与：33号远征队',
        rating: 8.0,
        image: '🎮',
        date: '3月15日'
      },
      {
        name: '刺客信条：影',
        rating: 8.5,
        image: '🗡️',
        date: '4月20日'
      },
      {
        name: '巫师3：狂猎',
        rating: 9.7,
        image: '🧙',
        date: '5月18日'
      }
    ])
    
    // 近期新作游戏数据
    const newGames = ref([
      {
        name: '逃离塔科夫',
        rating: 8.3,
        image: '🏙️',
        date: '6月10日'
      },
      {
        name: '使命召唤：黑色行动7',
        rating: 8.7,
        image: '🔥',
        date: '7月15日'
      },
      {
        name: '欧洲风云5',
        rating: 8.9,
        image: '🗺️',
        date: '8月22日'
      },
      {
        name: '超级巴基球',
        rating: 7.8,
        image: '⚽',
        date: '9月30日'
      },
      {
        name: '破坏领主2',
        rating: 7.5,
        image: '⚒️',
        date: '10月12日'
      },
      {
        name: '密室逃脱模拟器2',
        rating: 8.1,
        image: '🔑',
        date: '11月5日'
      }
    ])
    
    // 即将上市游戏数据
    const upcomingGames = ref([
      {
        name: '地痞街区2',
        rating: 0,
        image: '🌆',
        date: '2025-01-23',
        isUpcoming: true
      },
      {
        name: '最终幻想14：水晶世界',
        rating: 0,
        image: '💎',
        date: '2025-02-14',
        isUpcoming: true
      },
      {
        name: '百面千相',
        rating: 0,
        image: '🎭',
        date: '2025-03-08',
        isUpcoming: true
      },
      {
        name: '噬血代码2',
        rating: 0,
        image: '🧛',
        date: '2025-04-17',
        isUpcoming: true
      },
      {
        name: '生化危机9：安魂曲',
        rating: 0,
        image: '🧟',
        date: '2025-05-24',
        isUpcoming: true
      },
      {
        name: '哥将王：重制版',
        rating: 0,
        image: '👑',
        date: '2025-06-30',
        isUpcoming: true
      }
    ])
    
    // 碗饭特卖游戏数据
    const discountedGames = ref([
      {
        name: '艾尔登法环：黑夜降临',
        rating: 9.3,
        image: '👑',
        date: '12月15日',
        discount: '70% OFF'
      },
      {
        name: '光影与：33号远征队',
        rating: 8.0,
        image: '🎮',
        date: '3月15日',
        discount: '50% OFF'
      },
      {
        name: '全面战争：三国',
        rating: 8.6,
        image: '🏛️',
        date: '5月23日',
        discount: '60% OFF'
      },
      {
        name: '生化危机5：黄金版',
        rating: 8.2,
        image: '🧟',
        date: '7月14日',
        discount: '80% OFF'
      },
      {
        name: '死亡细胞',
        rating: 9.0,
        image: '⚔️',
        date: '8月25日',
        discount: '75% OFF'
      },
      {
        name: '生化危机2：重制版',
        rating: 9.1,
        image: '🧟',
        date: '1月25日',
        discount: '65% OFF'
      }
    ])
    
    return {
      hotGames,
      newGames,
      upcomingGames,
      discountedGames
    }
  }
}
</script>

<style scoped>
.recommended-games-page {
  min-height: 100vh;
  background-color: #f8fafc;
}

.main-header {
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.back-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: #374151;
  font-weight: 500;
  transition: color 0.05s;
}

.back-link:hover {
  color: #4a9eff;
}

.back-icon {
  width: 20px;
  height: 20px;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-img {
  width: 24px;
  height: 24px;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: bold;
  color: #1f2937;
}

.login-btn {
  padding: 0.5rem 1rem;
  background-color: #4a9eff;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.05s;
}

.login-btn:hover {
  background-color: #3b82f6;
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