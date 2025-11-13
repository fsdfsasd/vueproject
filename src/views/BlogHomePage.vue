<template>
  <div class="blog-homepage">
    <!-- 顶部导航栏 -->
    <header class="blog-header">
      <div class="header-content">
        <div class="logo-section">
          <h1 class="blog-title">游戏前线</h1>
          <p class="blog-subtitle">专注游戏资讯与攻略</p>
        </div>
        <nav class="main-nav">
          <router-link to="/" class="nav-item active">首页</router-link>
          <router-link to="/news" class="nav-item">游戏资讯</router-link>
          <router-link to="/guides" class="nav-item">游戏攻略</router-link>
          <router-link to="/reviews" class="nav-item">游戏评测</router-link>
          <!-- 游戏分类导航 -->
          <div class="games-dropdown">
            <span class="nav-item dropdown-toggle">热门游戏 ▾</span>
            <div class="dropdown-menu">
              <router-link to="/deltaforce" class="dropdown-item" v-for="game in featuredGames" :key="game.id">
                {{ game.icon }} {{ game.title }}
              </router-link>
            </div>
          </div>
        </nav>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="blog-main">
      <!-- 多游戏轮播Banner -->
      <section class="featured-carousel">
        <div class="carousel-container" ref="carouselContainer">
          <div 
            class="carousel-slides" 
            :style="{ transform: `translateX(-${currentSlide * 100}%)` }"
          >
            <div class="carousel-slide" v-for="game in featuredGames" :key="game.id">
              <div class="banner-content">
                <h2>{{ game.icon }} {{ game.title }} - {{ game.tagline }}</h2>
                <p>{{ game.description }}</p>
                <router-link :to="game.path" class="banner-cta">立即体验</router-link>
              </div>
              <div 
                class="banner-bg" 
                :style="{ 
                  backgroundImage: `linear-gradient(135deg, ${game.primaryColor}33, transparent), url('${game.bgImage}')`
                }"
              ></div>
            </div>
          </div>
          <!-- 轮播控制 -->
          <div class="carousel-controls">
            <button class="carousel-control prev" @click="prevSlide">&lt;</button>
            <button class="carousel-control next" @click="nextSlide">&gt;</button>
            <div class="carousel-indicators">
              <button 
                v-for="(game, index) in featuredGames" 
                :key="game.id"
                class="indicator" 
                :class="{ active: index === currentSlide }"
                @click="goToSlide(index)"
              ></button>
            </div>
          </div>
        </div>
      </section>

      <!-- 最新游戏资讯 -->
      <section class="latest-news">
        <div class="section-header">
          <h2>最新资讯</h2>
          <a href="#" class="view-all">查看全部</a>
        </div>
        <div class="news-grid">
          <article class="news-card" v-for="news in latestNews" :key="news.id">
            <div class="news-img" :style="{ backgroundColor: news.gameColor || 'var(--color-bg-tertiary)' }"></div>
            <div class="news-content">
              <span class="news-category" :style="{ backgroundColor: news.gameColor + '33' || 'var(--color-primary-light)' }">{{ news.category }}</span>
              <h3>{{ news.title }}</h3>
              <p>{{ news.excerpt }}</p>
              <div class="news-meta">
                <span>{{ formatDate(news.date) }}</span>
                <a href="#" class="read-more">阅读全文</a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- 游戏分类浏览 -->
      <section class="game-categories">
        <div class="section-header">
          <h2>游戏分类</h2>
        </div>
        <div class="categories-grid">
          <div class="category-card" v-for="category in gameCategories" :key="category.id">
            <div class="category-icon">{{ category.icon }}</div>
            <h3>{{ category.name }}</h3>
            <p>{{ category.description }}</p>
            <a href="#" class="category-link">浏览 {{ category.count }} 款游戏</a>
          </div>
        </div>
      </section>

      <!-- 热门游戏 -->
      <section class="popular-games">
        <div class="section-header">
          <h2>热门游戏</h2>
        </div>
        <div class="games-grid">
          <div class="game-card-large" v-for="game in popularGames" :key="game.id">
            <div 
              class="game-img" 
              :style="{ 
                backgroundColor: game.primaryColor || '#4a9eff'
              }"
            >
              <div class="game-platforms">
                <span v-for="platform in game.platforms" :key="platform" class="platform-badge">{{ platform }}</span>
              </div>
            </div>
            <div class="game-info">
              <div class="game-header">
                <h3>{{ game.title }}</h3>
                <div class="game-rating">{{ game.rating }} ★</div>
              </div>
              <p class="game-short-desc">{{ game.shortDescription }}</p>
              <div class="game-actions">
                <router-link :to="game.path" class="game-link">了解详情</router-link>
                <span class="game-type">{{ game.type }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 精选攻略 -->
      <section class="featured-guides">
        <div class="section-header">
          <h2>精选攻略</h2>
          <a href="#" class="view-all">查看全部</a>
        </div>
        <div class="guides-list">
          <article class="guide-item" v-for="guide in featuredGuides" :key="guide.id">
            <div class="guide-icon">{{ guide.gameIcon }}</div>
            <div class="guide-content">
              <h3>{{ guide.title }}</h3>
              <p>{{ guide.excerpt }}</p>
              <div class="guide-meta">
                <span class="guide-game">{{ guide.gameTitle }}</span>
                <a href="#" class="read-guide">阅读攻略</a>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>

    <!-- 页脚 -->
    <footer class="blog-footer">
      <div class="footer-content">
        <div class="footer-info">
          <h3>游戏前线</h3>
          <p>专注于提供最新、最全面的游戏资讯与攻略，涵盖多种游戏类型和平台</p>
        </div>
        <div class="footer-links">
          <div class="link-group">
            <h4>快速链接</h4>
            <ul>
              <li><a href="#">关于我们</a></li>
              <li><a href="#">联系方式</a></li>
              <li><a href="#">隐私政策</a></li>
            </ul>
          </div>
          <div class="link-group">
            <h4>热门游戏</h4>
            <ul>
              <li v-for="game in featuredGames" :key="game.id">
                <router-link :to="game.path">{{ game.title }}</router-link>
              </li>
            </ul>
          </div>
          <div class="link-group">
            <h4>关注我们</h4>
            <ul>
              <li><a href="#">微博</a></li>
              <li><a href="#">微信</a></li>
              <li><a href="#">B站</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="copyright">
        <p>&copy; 2023 游戏前线. 保留所有权利.</p>
      </div>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'BlogHomePage',
  data() {
    return {
      currentSlide: 0,
      // 精选游戏数据，用于轮播Banner
      featuredGames: [
        {
          id: 1,
          title: '三角洲行动',
          icon: '🔵',
          tagline: '全新战术射击体验',
          description: '沉浸式战术射击游戏，选择你的干员，定制你的装备，完成各种高难度任务！',
          path: '/deltaforce',
          primaryColor: '#4a9eff',
          bgImage: '/src/assets/static_assets/banner-bg.jpg'
        },
        {
          id: 2,
          title: '星际战争',
          icon: '🚀',
          tagline: '太空战略对决',
          description: '指挥你的星际舰队，征服星系，建立你的太空帝国！',
          path: '/spacewar',
          primaryColor: '#9c27b0',
          bgImage: '/src/assets/static_assets/space-bg.jpg'
        },
        {
          id: 3,
          title: '魔法世界',
          icon: '🧙‍♂️',
          tagline: '奇幻冒险之旅',
          description: '掌握强大魔法，探索神秘世界，成为传奇魔法师！',
          path: '/magicworld',
          primaryColor: '#ff9800',
          bgImage: '/src/assets/static_assets/magic-bg.jpg'
        }
      ],
      // 游戏分类数据
      gameCategories: [
        {
          id: 1,
          name: '射击游戏',
          icon: '🔫',
          description: '考验反应和精准度的射击体验',
          count: 15
        },
        {
          id: 2,
          name: '角色扮演',
          icon: '🎭',
          description: '沉浸式剧情和角色成长体验',
          count: 21
        },
          {
            id: 5,
            name: '生存与建造',
            icon: '🏠',
            description: '在危机四伏的世界中收集资源、建造庇护所并生存下去',
            count: 2
          },
          {
            id: 6,
            name: '独立游戏',
            icon: '🎮',
            description: '创意独特、玩法创新的独立开发游戏作品',
            count: 3
          },
          {
            id: 7,
            name: '模拟经营',
            icon: '📊',
            description: '管理资源、规划发展，体验经营各类产业的乐趣',
            count: 2
          },
        {
          id: 3,
          name: '策略游戏',
          icon: '⚔️',
          description: '锻炼思维和决策能力的策略对决',
          count: 15
        },
        {
          id: 4,
          name: '体育竞技',
          icon: '⚽',
          description: '体验各种体育项目的竞技乐趣',
          count: 10
        }
      ],
      // 热门游戏数据
      popularGames: [
        {
          id: 1,
          title: '三角洲行动',
          rating: 4.8,
          shortDescription: '现代战术射击游戏，支持多人联机对战',
          platforms: ['PC', '主机'],
          type: '射击',
          path: '/deltaforce',
          cardImage: '/src/assets/static_assets/game1-card.jpg'
        },
        {
          id: 5,
          title: 'CS2',
          rating: 4.9,
          shortDescription: '竞技射击领域的顶流作品，凭借快节奏对战和对射击精准度的高要求，长期占据 Steam 动作游戏热度前列。支持创意工坊，众多玩家自制地图和模组不断丰富玩法。',
          platforms: ['PC'],
          type: '射击',
          path: '/cs2',
          cardImage: '/src/assets/static_assets/cs2-card.jpg'
        },
        {
          id: 6,
          title: '半衰期：爱莉克斯',
          rating: 4.9,
          shortDescription: '专为 VR 打造的 FPS 神作，在 Steam 获 98% 好评。游戏以细腻的 VR 交互、沉浸的剧情和世界观构建，成为 VR 设备的标杆级作品。',
          platforms: ['PC-VR'],
          type: '射击',
          path: '/halflife-alyx',
          cardImage: '/src/assets/static_assets/halflife-alyx-card.jpg'
        },
        {
          id: 7,
          title: '求生之路 2',
          rating: 4.9,
          shortDescription: '经典的僵尸题材合作射击游戏，98% 的好评率印证其高人气。玩家需组队和队友携手对抗潮水般的僵尸，通过不同关卡逃离险境。',
          platforms: ['PC', '主机'],
          type: '射击',
          path: '/left4dead2',
          cardImage: '/src/assets/static_assets/l4d2-card.jpg'
        },
        {
          id: 2,
          title: '星际战争',
          rating: 4.6,
          shortDescription: '太空战略游戏，建造舰队征服星系',
          platforms: ['PC', '移动'],
          type: '策略',
          path: '/spacewar',
          cardImage: '/src/assets/static_assets/game2-card.jpg'
        },
          {
            id: 3,
            title: '魔法世界',
            rating: 4.7,
            shortDescription: '奇幻RPG冒险，探索广阔的魔法世界',
            platforms: ['PC', '主机', '移动'],
            type: '角色扮演',
            path: '/magicworld',
            cardImage: '/src/assets/static_assets/game3-card.jpg'
          },
          {
            id: 8,
            title: '博德之门 3',
            rating: 4.9,
            shortDescription: '基于龙与地下城规则的 RPG 大作，Steam 好评率 97%。游戏有着超高自由度的剧情分支，玩家的每一个选择都会影响故事走向，同时丰富的角色养成、技能搭配和联机协作玩法。',
            platforms: ['PC', '主机'],
            type: '角色扮演',
            path: '/baldurs-gate3',
            cardImage: '/src/assets/static_assets/bg3-card.jpg'
          },
          {
            id: 9,
            title: '黑神话：悟空',
            rating: 4.9,
            shortDescription: '以中国神话为背景的动作 RPG，上线后迅速引爆热度，好评率达 97%。游戏凭借惊艳的东方美学画面、还原神话的角色设计和流畅的战斗系统，成为国产游戏在 Steam 的标杆之作。',
            platforms: ['PC', '主机'],
            type: '角色扮演',
            path: '/black-myth-wukong',
            cardImage: '/src/assets/static_assets/wukong-card.jpg'
          },
          {
            id: 10,
            title: '巫师 3：狂猎',
            rating: 4.9,
            shortDescription: '开放世界 RPG 的经典，Steam 好评率 96%。游戏拥有宏大的奇幻世界观、跌宕起伏的主线剧情和丰富的支线任务，同时角色养成、装备打造以及对抉择与后果的深刻刻画。',
            platforms: ['PC', '主机', '移动'],
            type: '角色扮演',
            path: '/witcher3',
            cardImage: '/src/assets/static_assets/witcher3-card.jpg'
          },
        {
          id: 4,
          title: '赛车传奇',
          rating: 4.5,
          shortDescription: '竞速游戏，体验真实驾驶和激烈竞争',
          platforms: ['PC', '主机'],
          type: '竞速',
          path: '/racing',
          cardImage: '/src/assets/static_assets/game4-card.jpg'
        },
        {
          id: 11,
          title: '饥荒',
          rating: 4.8,
          shortDescription: '生存类游戏的常青树，以独特的手绘风格和高难度生存挑战著称。玩家要在充满奇幻怪物的世界里收集资源、制作工具、搭建基地，抵御季节变化和怪物侵袭。',
          platforms: ['PC', '主机', '移动'],
          type: '生存与建造',
          path: '/dont-starve',
          cardImage: '/src/assets/static_assets/dontstarve-card.jpg'
        },
        {
            id: 12,
            title: '深海迷航',
            rating: 4.9,
            shortDescription: '海洋题材的开放世界生存游戏，好评率 97%。玩家坠落在外星海洋星球后，需探索水下未知区域，收集资源建造生存设施，同时揭开星球的神秘面纱。',
            platforms: ['PC', '主机'],
            type: '生存与建造',
            path: '/subnautica',
            cardImage: '/src/assets/static_assets/subnautica-card.jpg'
          },
          {
            id: 13,
            title: '星露谷物语',
            rating: 4.9,
            shortDescription: 'Steam250 榜单榜首作品，好评率 98%。这款农场模拟类独立游戏节奏舒缓，玩家可开垦土地、种植作物、养殖牲畜，还能与小镇居民互动、结婚。',
            platforms: ['PC', '主机', '移动'],
            type: '独立游戏',
            path: '/stardew-valley',
            cardImage: '/src/assets/static_assets/stardew-card.jpg'
          },
          {
            id: 14,
            title: '空洞骑士',
            rating: 4.9,
            shortDescription: 'Metroidvania 类型的代表作，97% 好评率。游戏以幽暗的地下王国为舞台，有着精妙的地图设计、硬核的战斗系统和隐晦动人的剧情。',
            platforms: ['PC', '主机', '移动'],
            type: '独立游戏',
            path: '/hollow-knight',
            cardImage: '/src/assets/static_assets/hollowknight-card.jpg'
          },
          {
            id: 15,
            title: '蔚蓝',
            rating: 4.9,
            shortDescription: '精准平台跳跃类独立游戏，好评率 98%。游戏不仅有着极具挑战性的关卡设计，还通过主角的登山之旅传递出治愈的内核，搭配动感的配乐。',
            platforms: ['PC', '主机', '移动'],
            type: '独立游戏',
            path: '/celeste',
            cardImage: '/src/assets/static_assets/celeste-card.jpg'
          },
          {
            id: 16,
            title: '欧洲卡车模拟 2',
            rating: 4.9,
            shortDescription: '好评率 97% 的驾驶模拟神作。玩家将化身卡车司机，穿梭于欧洲各国运送货物，游戏高度还原了卡车驾驶体验和欧洲的沿途风光。',
            platforms: ['PC'],
            type: '模拟经营',
            path: '/euro-truck-simulator-2',
            cardImage: '/src/assets/static_assets/ets2-card.jpg'
          },
          {
            id: 17,
            title: '环世界',
            rating: 4.9,
            shortDescription: '殖民地模拟游戏，好评率 98%。玩家需管理一群流落外星球的殖民者，规划基地建设、分配角色工作、应对灾害和外敌。',
            platforms: ['PC'],
            type: '模拟经营',
            path: '/rimworld',
            cardImage: '/src/assets/static_assets/rimworld-card.jpg'
          }
      ],
      // 最新资讯数据
      latestNews: [
        {
          id: 1,
          title: '《三角洲行动》全新干员即将上线',
          excerpt: '全新战术干员将于下月加入游戏，带来独特技能和战术玩法...',
          category: '新闻',
          date: '2023-10-15',
          gameColor: '#4a9eff'
        },
        {
          id: 2,
          title: '《星际战争》星系争夺战赛季开启',
          excerpt: '全新赛季上线，参与星系争夺赢取限定奖励...',
          category: '赛事',
          date: '2023-10-14',
          gameColor: '#9c27b0'
        },
        {
          id: 3,
          title: '《魔法世界》新资料片预告片发布',
          excerpt: '全新区域、新职业、新剧情，12月正式上线...',
          category: '更新',
          date: '2023-10-12',
          gameColor: '#ff9800'
        }
      ],
      // 精选攻略数据
      featuredGuides: [
        {
          id: 1,
          title: '三角洲行动：新手入门指南',
          excerpt: '从干员选择到武器搭配，全面了解游戏基础玩法...',
          gameTitle: '三角洲行动',
          gameIcon: '🔵'
        },
        {
          id: 2,
          title: '星际战争：舰队配置最佳方案',
          excerpt: '解析不同场景下的舰队搭配策略，提升战斗效率...',
          gameTitle: '星际战争',
          gameIcon: '🚀'
        },
        {
          id: 3,
          title: '魔法世界：魔法师技能加点攻略',
          excerpt: '详细解析各流派魔法师的技能加点和使用技巧...',
          gameTitle: '魔法世界',
          gameIcon: '🧙‍♂️'
        }
      ]
    }
  },
  mounted() {
    // 启动自动轮播
    this.startAutoSlide()
  },
  beforeUnmount() {
    // 清除定时器
    if (this.slideTimer) {
      clearInterval(this.slideTimer)
    }
  },
  methods: {
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
    },
    nextSlide() {
      this.currentSlide = (this.currentSlide + 1) % this.featuredGames.length
      this.restartAutoSlide()
    },
    prevSlide() {
      this.currentSlide = (this.currentSlide - 1 + this.featuredGames.length) % this.featuredGames.length
      this.restartAutoSlide()
    },
    goToSlide(index) {
      this.currentSlide = index
      this.restartAutoSlide()
    },
    startAutoSlide() {
      this.slideTimer = setInterval(() => {
        this.nextSlide()
      }, 5000)
    },
    restartAutoSlide() {
      if (this.slideTimer) {
        clearInterval(this.slideTimer)
      }
      this.startAutoSlide()
    }
  }
}
</script>

<style scoped>
/* 博客主页样式 */
.blog-homepage {
  min-height: 100vh;
  background-color: var(--color-bg-primary);
  color: var(--color-text-primary);
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 */
.blog-header {
  background-color: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(10px);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-section .blog-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
  margin: 0;
  text-shadow: 0 0 8px var(--color-primary-glow);
}

.logo-section .blog-subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin: 0.25rem 0 0 0;
}

.main-nav {
  display: flex;
  gap: 2rem;
  align-items: center;
}

.nav-item {
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--font-size-md);
  transition: all 0.3s ease;
  position: relative;
  padding: 0.5rem 0;
  cursor: pointer;
}

.nav-item:hover,
.nav-item.active {
  color: var(--color-primary);
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: var(--color-primary);
  border-radius: var(--radius-full);
}

/* 游戏下拉菜单 */
.games-dropdown {
  position: relative;
  display: inline-block;
}

.dropdown-toggle {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background-color: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  margin-top: 0.5rem;
  min-width: 180px;
  box-shadow: var(--shadow-lg);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s ease;
  z-index: 101;
}

.games-dropdown:hover .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: block;
  padding: 0.75rem 1rem;
  color: var(--color-text-primary);
  text-decoration: none;
  transition: background-color 0.3s ease;
  white-space: nowrap;
}

.dropdown-item:hover {
  background-color: var(--color-bg-tertiary);
}

/* 轮播Banner样式 */
.featured-carousel {
  position: relative;
  height: 450px;
  margin: 2rem 0;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.carousel-container {
  position: relative;
  height: 100%;
}

.carousel-slides {
  display: flex;
  height: 100%;
  transition: transform 0.5s ease;
}

.carousel-slide {
  position: relative;
  min-width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
}

.banner-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: var(--color-bg-primary);
  z-index: 1;
}

.banner-content {
  position: relative;
  z-index: 2;
  padding: 0 3rem;
  max-width: 600px;
}

.banner-content h2 {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  margin-bottom: 1rem;
  color: var(--color-text-primary);
}

.banner-content p {
  font-size: var(--font-size-lg);
  margin-bottom: 2rem;
  color: var(--color-text-secondary);
}

.banner-cta {
  display: inline-block;
  background-color: var(--color-primary);
  color: white;
  padding: 0.75rem 2rem;
  border-radius: var(--radius-full);
  text-decoration: none;
  font-weight: var(--font-weight-semibold);
  transition: all 0.3s ease;
}

.banner-cta:hover {
  background-color: var(--color-primary-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74, 158, 255, 0.3);
}

/* 轮播控制 */
.carousel-controls {
  position: absolute;
  bottom: 2rem;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  z-index: 3;
}

.carousel-control {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.carousel-control:hover {
  background-color: var(--color-primary);
  transform: scale(1.1);
}

.carousel-indicators {
  display: flex;
  gap: 0.5rem;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator.active,
.indicator:hover {
  background-color: var(--color-primary);
  transform: scale(1.3);
}

/* 主要内容样式 */
.blog-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  flex: 1;
}

/* 区块标题 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--color-border);
}

.section-header h2 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  margin: 0;
}

.view-all {
  color: var(--color-primary);
  text-decoration: none;
  font-size: var(--font-size-md);
  transition: color 0.3s ease;
}

.view-all:hover {
  color: var(--color-primary-hover);
}

/* 最新资讯 */
.latest-news {
  margin-bottom: 3rem;
}

.news-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
}

.news-card {
  background-color: var(--color-bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid var(--color-border);
}

.news-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.news-img {
  height: 180px;
  background-color: var(--color-bg-tertiary);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
}

.news-content {
  padding: 1.5rem;
}

.news-category {
  display: inline-block;
  color: var(--color-primary);
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  margin-bottom: 0.75rem;
}

.news-content h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin: 0 0 0.75rem 0;
  color: var(--color-text-primary);
}

.news-content p {
  font-size: var(--font-size-md);
  color: var(--color-text-secondary);
  margin: 0 0 1rem 0;
  line-height: 1.6;
}

.news-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.read-more {
  color: var(--color-primary);
  text-decoration: none;
  transition: color 0.3s ease;
}

.read-more:hover {
  color: var(--color-primary-hover);
}

/* 游戏分类 */
.game-categories {
  margin-bottom: 3rem;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

.category-card {
  background-color: var(--color-bg-card);
  padding: 2rem;
  border-radius: var(--radius-lg);
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid var(--color-border);
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.category-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.category-card h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin: 0 0 0.5rem 0;
}

.category-card p {
  font-size: var(--font-size-md);
  color: var(--color-text-secondary);
  margin: 0 0 1.5rem 0;
  line-height: 1.6;
}

.category-link {
  display: inline-block;
  color: var(--color-primary);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  transition: color 0.3s ease;
}

.category-link:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

/* 热门游戏 */
.popular-games {
  margin-bottom: 3rem;
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
}

.game-card-large {
  background-color: var(--color-bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid var(--color-border);
}

.game-card-large:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.game-img {
  height: 200px;
  position: relative;
  display: flex;
  align-items: flex-end;
  padding: 1rem;
}

.game-platforms {
  display: flex;
  gap: 0.5rem;
}

.platform-badge {
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
}

.game-info {
  padding: 1.5rem;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.game-header h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin: 0;
}

.game-rating {
  font-size: var(--font-size-sm);
  color: var(--color-warning);
}

.game-short-desc {
  font-size: var(--font-size-md);
  color: var(--color-text-secondary);
  margin: 0 0 1.5rem 0;
  line-height: 1.6;
}

.game-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.game-link {
  color: var(--color-primary);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  transition: color 0.3s ease;
}

.game-link:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.game-type {
  background-color: var(--color-bg-tertiary);
  color: var(--color-text-secondary);
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
}

/* 精选攻略 */
.featured-guides {
  margin-bottom: 3rem;
}

.guides-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.guide-item {
  display: flex;
  align-items: flex-start;
  background-color: var(--color-bg-card);
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 1px solid var(--color-border);
}

.guide-item:hover {
  transform: translateX(10px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.guide-icon {
  font-size: 2rem;
  margin-right: 1.5rem;
  min-width: 40px;
  text-align: center;
}

.guide-content {
  flex: 1;
}

.guide-content h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin: 0 0 0.5rem 0;
}

.guide-content p {
  font-size: var(--font-size-md);
  color: var(--color-text-secondary);
  margin: 0 0 1rem 0;
  line-height: 1.6;
}

.guide-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.guide-game {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  background-color: var(--color-bg-tertiary);
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-full);
}

.read-guide {
  color: var(--color-primary);
  text-decoration: none;
  font-size: var(--font-size-md);
  transition: color 0.3s ease;
}

.read-guide:hover {
  color: var(--color-primary-hover);
}

/* 页脚 */
.blog-footer {
  background-color: var(--color-bg-secondary);
  border-top: 1px solid var(--color-border);
  padding: 3rem 0 1.5rem;
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 2rem;
}

.footer-info h3 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-primary);
  margin: 0 0 1rem 0;
}

.footer-info p {
  color: var(--color-text-secondary);
  max-width: 400px;
  margin: 0;
  line-height: 1.6;
}

.footer-links {
  display: flex;
  gap: 3rem;
}

.link-group h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  margin: 0 0 1rem 0;
  color: var(--color-text-primary);
}

.link-group ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.link-group li {
  margin-bottom: 0.75rem;
}

.link-group a {
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: color 0.3s ease;
}

.link-group a:hover {
  color: var(--color-primary);
}

.copyright {
  text-align: center;
  padding-top: 2rem;
  margin-top: 2rem;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

/* 响应式设计 */

/* 平板设备 (768px - 1023px) */
@media (max-width: 1023px) {
  .header-content {
    max-width: 100%;
    padding: 0 1rem;
  }
  
  .logo-section .blog-title {
    font-size: var(--font-size-xl);
  }
  
  .main-nav {
    gap: 1.5rem;
  }
  
  .featured-carousel {
    height: 380px;
    margin: 1.5rem 0;
  }
  
  .banner-content {
    padding: 0 2rem;
    max-width: 500px;
  }
  
  .banner-content h2 {
    font-size: var(--font-size-2xl);
  }
  
  .banner-content p {
    font-size: var(--font-size-md);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .blog-main {
    padding: 0 1rem;
  }
  
  .news-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
  }
  
  .games-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.5rem;
  }
  
  .footer-content {
    padding: 0 1rem;
    gap: 1.5rem;
  }
  
  .footer-links {
    gap: 2rem;
  }
}

/* 移动设备 (480px - 767px) */
@media (max-width: 767px) {
  .header-content {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
    padding: 0 0.75rem;
  }
  
  .logo-section .blog-title {
    font-size: var(--font-size-xl);
  }
  
  .logo-section .blog-subtitle {
    font-size: var(--font-size-xs);
  }
  
  .main-nav {
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  
  .nav-item {
    font-size: var(--font-size-sm);
    padding: 0.25rem 0;
  }
  
  .games-dropdown {
    width: 100%;
  }
  
  .dropdown-menu {
    left: 50%;
    transform: translateX(-50%) translateY(-10px);
    min-width: 160px;
  }
  
  .featured-carousel {
    height: 300px;
    margin: 1rem 0;
  }
  
  .banner-content {
    padding: 0 1.5rem;
    max-width: 100%;
  }
  
  .banner-content h2 {
    font-size: var(--font-size-xl);
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .banner-content p {
    font-size: var(--font-size-sm);
    margin-bottom: 1.5rem;
    -webkit-line-clamp: 1;
  }
  
  .banner-cta {
    padding: 0.5rem 1.5rem;
    font-size: var(--font-size-sm);
  }
  
  .carousel-control {
    display: none;
  }
  
  .blog-main {
    padding: 0 0.75rem;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .section-header h2 {
    font-size: var(--font-size-lg);
  }
  
  .view-all {
    font-size: var(--font-size-sm);
  }
  
  .news-grid,
  .categories-grid,
  .games-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .news-img {
    height: 150px;
  }
  
  .news-content {
    padding: 1rem;
  }
  
  .category-card {
    padding: 1.5rem;
  }
  
  .category-icon {
    font-size: 2.5rem;
  }
  
  .game-img {
    height: 180px;
    padding: 0.75rem;
  }
  
  .game-info {
    padding: 1rem;
  }
  
  .guide-item {
    padding: 1rem;
    align-items: center;
  }
  
  .guide-icon {
    font-size: 1.5rem;
    margin-right: 1rem;
    min-width: 30px;
  }
  
  .guide-content h3 {
    font-size: var(--font-size-md);
  }
  
  .guide-content p {
    font-size: var(--font-size-sm);
  }
  
  .footer-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 0 0.75rem;
  }
  
  .footer-info p {
    font-size: var(--font-size-sm);
  }
  
  .footer-links {
    flex-direction: column;
    gap: 1.5rem;
    width: 100%;
  }
  
  .link-group {
    width: 100%;
  }
}

/* 小屏幕移动设备 (小于480px) */
@media (max-width: 479px) {
  .blog-header {
    padding: 0.75rem 0;
  }
  
  .header-content {
    gap: 0.75rem;
  }
  
  .logo-section .blog-title {
    font-size: var(--font-size-lg);
  }
  
  .main-nav {
    gap: 0.5rem;
  }
  
  .nav-item {
    font-size: var(--font-size-xs);
  }
  
  .featured-carousel {
    height: 250px;
    margin: 0.75rem 0;
    border-radius: var(--radius-md);
  }
  
  .banner-content {
    padding: 0 1rem;
  }
  
  .banner-content h2 {
    font-size: var(--font-size-lg);
    margin-bottom: 0.5rem;
  }
  
  .banner-content p {
    font-size: var(--font-size-xs);
    margin-bottom: 1rem;
  }
  
  .banner-cta {
    padding: 0.4rem 1rem;
    font-size: var(--font-size-xs);
  }
  
  .carousel-indicators {
    gap: 0.25rem;
  }
  
  .indicator {
    width: 10px;
    height: 10px;
  }
  
  .blog-main {
    padding: 0 0.5rem;
  }
  
  .section-header {
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
  }
  
  .section-header h2 {
    font-size: var(--font-size-md);
  }
  
  .news-grid,
  .categories-grid,
  .games-grid {
    gap: 0.75rem;
  }
  
  .news-img {
    height: 120px;
  }
  
  .news-content {
    padding: 0.75rem;
  }
  
  .news-content h3 {
    font-size: var(--font-size-md);
  }
  
  .news-content p {
    font-size: var(--font-size-sm);
  }
  
  .category-card {
    padding: 1rem;
  }
  
  .category-icon {
    font-size: 2rem;
    margin-bottom: 0.75rem;
  }
  
  .category-card h3 {
    font-size: var(--font-size-md);
  }
  
  .game-img {
    height: 150px;
    padding: 0.5rem;
  }
  
  .platform-badge {
    font-size: 10px;
    padding: 0.2rem 0.5rem;
  }
  
  .game-info {
    padding: 0.75rem;
  }
  
  .game-header h3 {
    font-size: var(--font-size-md);
  }
  
  .game-short-desc {
    font-size: var(--font-size-sm);
    margin-bottom: 1rem;
  }
  
  .guide-item {
    padding: 0.75rem;
  }
  
  .guide-icon {
    font-size: 1.25rem;
    margin-right: 0.75rem;
    min-width: 25px;
  }
  
  .guide-content h3 {
    font-size: var(--font-size-sm);
  }
  
  .guide-content p {
    font-size: var(--font-size-xs);
  }
  
  .blog-footer {
    padding: 2rem 0 1rem;
  }
  
  .footer-content {
    padding: 0 0.5rem;
  }
  
  .footer-info h3 {
    font-size: var(--font-size-lg);
  }
  
  .copyright {
    padding-top: 1.5rem;
    margin-top: 1.5rem;
    font-size: var(--font-size-xs);
  }
}

/* 超小屏幕移动设备 (小于360px) */
@media (max-width: 359px) {
  .featured-carousel {
    height: 200px;
  }
  
  .banner-content {
    padding: 0 0.75rem;
  }
  
  .banner-content h2 {
    font-size: var(--font-size-md);
  }
  
  .banner-cta {
    padding: 0.3rem 0.75rem;
    font-size: 10px;
  }
  
  .news-content,
  .game-info,
  .guide-item,
  .category-card {
    padding: 0.5rem;
  }
  
  .news-content h3,
  .category-card h3,
  .game-header h3,
  .guide-content h3 {
    font-size: var(--font-size-sm);
  }
  
  .footer-content {
    gap: 1rem;
  }
}
</style>