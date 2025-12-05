import { defineStore } from 'pinia'
import { convertToLocalImage } from '@/utils/imageManager'
import { ref, computed } from 'vue'

export const useGameStore = defineStore('games', () => {
  // 状态
  const games = ref([])
  const featuredGames = ref([])
  const recommendedGames = ref([])
  const newGames = ref([])
  const loading = ref(false)
  const error = ref(null)
  
  // 计算属性
  const gameById = computed(() => {
    return (gameId) => games.value.find(game => game.id === gameId)
  })
  
  const gamesByCategory = computed(() => {
    return (category) => games.value.filter(game => game.category === category)
  })
  
  const searchGames = computed(() => {
    return (query) => {
      if (!query.trim()) return games.value
      
      const searchTerm = query.toLowerCase()
      return games.value.filter(game => 
        game.title.toLowerCase().includes(searchTerm) ||
        game.description.toLowerCase().includes(searchTerm) ||
        game.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      )
    }
  })
  
  // 获取所有游戏
  const fetchGames = async () => {
    loading.value = true
    error.value = null
    
    try {
      // 这里应该是实际的API调用
      // const response = await apiService.getGames()
      
      // 模拟API响应
      const mockGames = [
        {
          id: 'game-1',
          title: '赛博朋克2077',
          description: '在夜之城这座充满权力、魅力和身体改造的大都市中，你扮演一名雇佣兵，追寻一种独一无二的植入体——这是获得永生的关键。',
          image: convertToLocalImage('https://picsum.photos/seed/cyberpunk2077/400/500.jpg'),
          category: 'RPG',
          tags: ['开放世界', '科幻', 'RPG'],
          rating: 4.2,
          releaseDate: '2020-12-10',
          developer: 'CD Projekt Red',
          platforms: ['PC', 'PlayStation', 'Xbox'],
          price: 298,
          discountPrice: 198,
          isDiscounted: true,
          screenshots: [
            convertToLocalImage('https://picsum.photos/seed/cyberpunk1/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/cyberpunk2/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/cyberpunk3/800/450.jpg')
          ],
          trailer: 'https://example.com/trailer.mp4',
          features: ['开放世界', '角色定制', '多结局'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i5-3570K',
              memory: '8 GB',
              graphics: 'NVIDIA GeForce GTX 970'
            },
            recommended: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i7-4790',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1060'
            }
          }
        },
        {
          id: 'game-2',
          title: '艾尔登法环',
          description: '在辽阔的世界中探索未知，挑战强大的敌人，成为艾尔登之王。由宫崎英高和乔治·R·R·马丁联手打造的史诗级动作RPG。',
          image: convertToLocalImage('https://picsum.photos/seed/eldenring/400/500.jpg'),
          category: '动作',
          tags: ['魂系', '开放世界', '高难度'],
          rating: 4.8,
          releaseDate: '2022-02-25',
          developer: 'FromSoftware',
          platforms: ['PC', 'PlayStation', 'Xbox'],
          price: 298,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://picsum.photos/seed/elden1/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/elden2/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/elden3/800/450.jpg')
          ],
          trailer: 'https://example.com/trailer.mp4',
          features: ['开放世界', '高难度', '多武器系统'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10',
              processor: 'Intel Core i5-8400',
              memory: '12 GB',
              graphics: 'NVIDIA GeForce GTX 1060'
            },
            recommended: {
              os: 'Windows 10',
              processor: 'Intel Core i7-8700K',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1070'
            }
          }
        },
        {
          id: 'game-3',
          title: '原神',
          description: '在七种元素交汇的幻想世界「提瓦特」，每个人都可以成为神。你从世界之外漂流而来，降临大地。',
          image: convertToLocalImage('https://picsum.photos/seed/genshin/400/500.jpg'),
          category: 'RPG',
          tags: ['开放世界', '二次元', '免费'],
          rating: 4.5,
          releaseDate: '2020-09-28',
          developer: 'miHoYo',
          platforms: ['PC', 'PlayStation', 'Mobile'],
          price: 0,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://picsum.photos/seed/genshin1/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/genshin2/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/genshin3/800/450.jpg')
          ],
          trailer: 'https://example.com/trailer.mp4',
          features: ['开放世界', '元素反应', '角色收集'],
          systemRequirements: {
            minimum: {
              os: 'Windows 7',
              processor: 'Intel Core i5',
              memory: '8 GB',
              graphics: 'NVIDIA GeForce GT 1030'
            },
            recommended: {
              os: 'Windows 10',
              processor: 'Intel Core i7',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1060'
            }
          }
        },
        {
          id: 'game-4',
          title: '战神：诸神黄昏',
          description: '克雷多斯和阿特柔斯必须踏上九界的神话之旅，寻找答案，同时阿斯加德军队的威胁也迫在眉睫。',
          image: convertToLocalImage('https://picsum.photos/seed/godofwar/400/500.jpg'),
          category: '动作',
          tags: ['动作冒险', '北欧神话', '单机'],
          rating: 4.7,
          releaseDate: '2022-11-09',
          developer: 'Santa Monica Studio',
          platforms: ['PlayStation', 'PC'],
          price: 399,
          discountPrice: 299,
          isDiscounted: true,
          screenshots: [
            convertToLocalImage('https://picsum.photos/seed/gow1/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/gow2/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/gow3/800/450.jpg')
          ],
          trailer: 'https://example.com/trailer.mp4',
          features: ['动作冒险', '剧情丰富', '画面精美'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i5-4670',
              memory: '8 GB',
              graphics: 'NVIDIA GeForce GTX 960'
            },
            recommended: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i7-4770',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1070'
            }
          }
        },
        {
          id: 'game-5',
          title: '霍格沃茨之遗',
          description: '体验1800年代的霍格沃茨。你的角色是一名掌握着古老秘密之钥的学生，而这个秘密可能会威胁到整个魔法世界。',
          image: convertToLocalImage('https://picsum.photos/seed/hogwarts/400/500.jpg'),
          category: 'RPG',
          tags: ['魔法', '开放世界', '哈利波特'],
          rating: 4.3,
          releaseDate: '2023-02-10',
          developer: 'Avalanche Software',
          platforms: ['PC', 'PlayStation', 'Xbox'],
          price: 298,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://picsum.photos/seed/hogwarts1/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/hogwarts2/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/hogwarts3/800/450.jpg')
          ],
          trailer: 'https://example.com/trailer.mp4',
          features: ['魔法系统', '开放世界', '角色定制'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i5-6600',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 960'
            },
            recommended: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i7-8700',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1080'
            }
          }
        },
        {
          id: 'game-6',
          title: '星空',
          description: '在这款由贝塞斯达游戏工作室开发的全新科幻RPG中，踏上史诗般的旅程，探索浩瀚的宇宙。',
          image: convertToLocalImage('https://picsum.photos/seed/starfield/400/500.jpg'),
          category: 'RPG',
          tags: ['科幻', '太空', '开放世界'],
          rating: 4.0,
          releaseDate: '2023-09-06',
          developer: 'Bethesda Game Studios',
          platforms: ['PC', 'Xbox'],
          price: 298,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://picsum.photos/seed/starfield1/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/starfield2/800/450.jpg'),
            convertToLocalImage('https://picsum.photos/seed/starfield3/800/450.jpg')
          ],
          trailer: 'https://example.com/trailer.mp4',
          features: ['太空探索', '角色定制', '基地建设'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10',
              processor: 'AMD Ryzen 5 2600X',
              memory: '16 GB',
              graphics: 'AMD Radeon RX 5700'
            },
            recommended: {
              os: 'Windows 10',
              processor: 'AMD Ryzen 5 3600X',
              memory: '16 GB',
              graphics: 'AMD Radeon RX 6800 XT'
            }
          }
        }
      ]
      
      games.value = mockGames
      
      // 设置精选游戏
      featuredGames.value = games.value.filter(game => game.rating >= 4.5).slice(0, 3)
      
      // 设置推荐游戏
      recommendedGames.value = games.value.filter(game => game.rating >= 4.0).slice(0, 6)
      
      // 设置新游戏
      newGames.value = [...games.value].sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate)).slice(0, 6)
      
      return { success: true }
    } catch (err) {
      error.value = err.message || '获取游戏数据失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 获取单个游戏详情
  const fetchGameById = async (gameId) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果已经加载了游戏数据，直接返回
      if (games.value.length > 0) {
        const game = gameById.value(gameId)
        if (game) {
          return { success: true, data: game }
        }
      }
      
      // 否则获取所有游戏数据
      await fetchGames()
      const game = gameById.value(gameId)
      
      if (game) {
        return { success: true, data: game }
      } else {
        error.value = '游戏不存在'
        return { success: false, error: error.value }
      }
    } catch (err) {
      error.value = err.message || '获取游戏详情失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 获取分类游戏
  const fetchGamesByCategory = async (category) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果已经加载了游戏数据，直接返回
      if (games.value.length > 0) {
        const categoryGames = gamesByCategory.value(category)
        return { success: true, data: categoryGames }
      }
      
      // 否则获取所有游戏数据
      await fetchGames()
      const categoryGames = gamesByCategory.value(category)
      
      return { success: true, data: categoryGames }
    } catch (err) {
      error.value = err.message || '获取分类游戏失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 搜索游戏
  const searchForGames = async (query) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果已经加载了游戏数据，直接返回
      if (games.value.length > 0) {
        const searchResults = searchGames.value(query)
        return { success: true, data: searchResults }
      }
      
      // 否则获取所有游戏数据
      await fetchGames()
      const searchResults = searchGames.value(query)
      
      return { success: true, data: searchResults }
    } catch (err) {
      error.value = err.message || '搜索游戏失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 更新游戏评分
  const updateGameRating = async (gameId, newRating) => {
    try {
      const game = gameById.value(gameId)
      if (game) {
        // 这里应该是实际的API调用
        // await apiService.updateGameRating(gameId, newRating)
        
        // 模拟更新评分
        game.rating = ((game.rating * (game.reviewCount || 10)) + newRating) / ((game.reviewCount || 10) + 1)
        game.reviewCount = (game.reviewCount || 10) + 1
        
        return { success: true }
      } else {
        return { success: false, error: '游戏不存在' }
      }
    } catch (err) {
      error.value = err.message || '更新游戏评分失败'
      return { success: false, error: error.value }
    }
  }
  
  return {
    // 状态
    games,
    featuredGames,
    recommendedGames,
    newGames,
    loading,
    error,
    
    // 计算属性
    gameById,
    gamesByCategory,
    searchGames,
    
    // 方法
    fetchGames,
    fetchGameById,
    fetchGamesByCategory,
    searchForGames,
    updateGameRating
  }
})