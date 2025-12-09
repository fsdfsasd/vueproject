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
        },
        {
          id: 'game-7',
          title: '怪物猎人：荒野',
          description: 'Capcom打造的开放世界狩猎大作，玩家将踏入广袤无垠的荒野，追踪巨型怪物踪迹，与队友协作完成高难度狩猎任务。游戏搭载动态生态系统，怪物行为受环境影响，丰富的武器装备系统的让玩家可打造专属狩猎风格，带来前所未有的沉浸式狩猎体验。',
          image: convertToLocalImage('https://image.capcom.com/mh/wilds/official/cover_high.jpg'),
          category: '动作',
          tags: ['狩猎', '多人合作', '开放世界', '动作冒险', '生态模拟'],
          rating: 4.6,
          releaseDate: '2025-02-28',
          developer: 'Capcom',
          publisher: 'Capcom',
          platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S'],
          price: 368,
          discountPrice: 258,
          isDiscounted: true,
          screenshots: [
            convertToLocalImage('https://image.capcom.com/mh/wilds/official/screenshot1.jpg'),
            convertToLocalImage('https://image.capcom.com/mh/wilds/official/screenshot2.jpg'),
            convertToLocalImage('https://image.capcom.com/mh/wilds/official/screenshot3.jpg'),
            convertToLocalImage('https://image.capcom.com/mh/wilds/official/screenshot4.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=mhwilds_official_trailer',
          features: ['超大开放世界地图', '动态生态互动系统', '4人联机合作狩猎', '14种武器独特玩法', '装备自定义打造'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i5-9600K / AMD Ryzen 5 3600',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1660 Super / AMD Radeon RX 5600 XT',
              storage: '80 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit / Windows 11 64-bit',
              processor: 'Intel Core i7-12700K / AMD Ryzen 7 5800X3D',
              memory: '32 GB',
              graphics: 'NVIDIA GeForce RTX 3070 / AMD Radeon RX 6800 XT',
              storage: '100 GB'
            }
          }
        },
        {
          id: 'game-8',
          title: '上古卷轴5：天际',
          description: 'Bethesda经典开放世界RPG杰作，玩家将在天际省展开史诗冒险，可选成为龙裔对抗世界吞噬者奥杜因，或加入各类派系完成独特任务。游戏拥有庞大的世界观和自由度极高的探索体系，丰富的技能树、装备锻造与魔法系统，搭配海量支线剧情，成就不朽的奇幻传奇。',
          image: convertToLocalImage('https://bethesda.net/image-library/screenshots/skyrim/cover_ultimate.jpg'),
          category: '角色扮演（RPG）',
          tags: ['开放世界', '剧情驱动', '奇幻', '自由度高', 'mod支持'],
          rating: 4.8,
          releaseDate: '2011-11-11',
          developer: 'Bethesda Game Studios',
          publisher: 'Bethesda Softworks',
          platforms: ['PC', 'PlayStation 3', 'Xbox 360', 'Nintendo Switch', 'PlayStation 5', 'Xbox Series X/S'],
          price: 206,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://bethesda.net/image-library/screenshots/skyrim/screen1.jpg'),
            convertToLocalImage('https://bethesda.net/image-library/screenshots/skyrim/screen2.jpg'),
            convertToLocalImage('https://bethesda.net/image-library/screenshots/skyrim/screen3.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=njX2bu-_Zkw',
          features: ['无缝开放世界探索', '多结局剧情分支', '自由职业发展体系', '丰富的锻造与附魔系统', '支持海量玩家mod'],
          systemRequirements: {
            minimum: {
              os: 'Windows 7 64-bit / Windows 8 64-bit',
              processor: 'Intel Core i5-2500K / AMD Phenom II X4 940',
              memory: '6 GB',
              graphics: 'NVIDIA GeForce GTX 660 / AMD Radeon HD 7870',
              storage: '40 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i7-3770 / AMD FX-8350',
              memory: '8 GB',
              graphics: 'NVIDIA GeForce GTX 770 / AMD Radeon R9 290',
              storage: '40 GB'
            }
          }
        },
        {
          id: 'game-9',
          title: '天国：拯救2',
          description: 'Warhorse Studios打造的中世纪写实RPG续作，背景设定在15世纪波西米亚内战时期。玩家继续扮演铁匠学徒亨利，在复仇之路上卷入政治纷争，体验真实的中世纪生活与战斗。游戏以极致的历史还原度、第一人称写实战斗和庞大的开放世界，带来沉浸式中世纪冒险。',
          image: convertToLocalImage('https://www.deepsilver.com/image-library/kingdomcome2/cover_standard.jpg'),
          category: '角色扮演（RPG）',
          tags: ['中世纪', '开放世界', '写实', '第一人称', '剧情驱动'],
          rating: 4.7,
          releaseDate: '2025-02-05',
          developer: 'Warhorse Studios',
          publisher: 'Deep Silver',
          platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S'],
          price: 228,
          discountPrice: 137,
          isDiscounted: true,
          screenshots: [
            convertToLocalImage('https://www.deepsilver.com/image-library/kingdomcome2/screen1.jpg'),
            convertToLocalImage('https://www.deepsilver.com/image-library/kingdomcome2/screen2.jpg'),
            convertToLocalImage('https://www.deepsilver.com/image-library/kingdomcome2/screen3.jpg'),
            convertToLocalImage('https://www.deepsilver.com/image-library/kingdomcome2/screen4.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=kcGkG9Z2Avs',
          features: ['高度还原中世纪场景', '写实第一人称战斗系统', '超55小时主线剧情', '无D加密支持', '支持简体中文'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit (or newer)',
              processor: 'Intel Core i5-8400 / AMD Ryzen 5 2600',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1060 (6GB) / AMD Radeon RX 580',
              storage: '100 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit (or newer)',
              processor: 'Intel Core i7-13700K / AMD Ryzen 7 7800X3D',
              memory: '32 GB',
              graphics: 'NVIDIA GeForce RTX 4070 / AMD Radeon RX 7800 XT',
              storage: '100 GB'
            }
          }
        },
        {
          id: 'game-10',
          title: '光与影：33号远征队',
          description: 'Sandfall Interactive开发的奇幻回合制RPG，以19世纪末法兰西"美好时代"为基调构建虚构世界。玩家将带领第33号远征队，踏上消灭神秘"绘母"的征途，通过策略性回合制战斗、角色养成与剧情抉择，揭开世界背后的秘密。游戏上线首周即登顶Steam热销榜，口碑爆棚。',
          image: convertToLocalImage('https://store.steampowered.com/appfeeds/745572/header.jpg'),
          category: '角色扮演（RPG）',
          tags: ['回合制', '奇幻', '冒险', '剧情驱动', '策略'],
          rating: 4.8,
          releaseDate: '2025-04-24',
          developer: 'Sandfall Interactive',
          publisher: 'Kepler Interactive Limited',
          platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S'],
          price: 374,
          discountPrice: 350,
          isDiscounted: true,
          screenshots: [
            convertToLocalImage('https://store.steampowered.com/appfeeds/745572/screenshot1.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/745572/screenshot2.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/745572/screenshot3.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=clairobscur_exp33',
          features: ['策略性回合制战斗', '沉浸式奇幻世界观', '多角色养成系统', '剧情分支抉择', '支持多语言'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i5-10400 / AMD Ryzen 5 3600',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1660 / AMD Radeon RX 5600 XT',
              storage: '80 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit / Windows 11 64-bit',
              processor: 'Intel Core i7-12700K / AMD Ryzen 7 5800X',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce RTX 3060 Ti / AMD Radeon RX 6800 XT',
              storage: '80 GB'
            }
          }
        },
        {
          id: 'game-11',
          title: '刺客信条：影',
          description: '育碧旗下刺客信条系列新作，背景设定于日本战国时代。玩家将化身忍者刺客奈绪江与传奇武士弥助，体验二人互补的战斗风格，在壮观的城池、繁华的港口与战火肆虐的荒野中展开冒险。游戏融合潜行暗杀、开放世界探索与密探网络构建，打造独特的日本战国刺客体验。',
          image: convertToLocalImage('https://store.ubisoft.com/images/ac-shadows/cover_standard.jpg'),
          category: '动作冒险',
          tags: ['开放世界', '潜行', '历史题材', '刺客信条', '双人视角'],
          rating: 4.5,
          releaseDate: '2025-03-20',
          developer: 'Ubisoft',
          publisher: 'Ubisoft',
          platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S', 'Mac'],
          price: 348,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://store.ubisoft.com/images/ac-shadows/screen1.jpg'),
            convertToLocalImage('https://store.ubisoft.com/images/ac-shadows/screen2.jpg'),
            convertToLocalImage('https://store.ubisoft.com/images/ac-shadows/screen3.jpg'),
            convertToLocalImage('https://store.ubisoft.com/images/ac-shadows/screen4.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=ubisoft_ac_shadows_trailer',
          features: ['日本战国开放世界', '双主角切换玩法', '潜行与正面战斗结合', '密探网络系统', '自定义忍者藏身处'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i7-8700K / AMD Ryzen 5 3600',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1070 / AMD Radeon RX 5700',
              storage: '80 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit / Windows 11 64-bit',
              processor: 'Intel Core i5-11600K / AMD Ryzen 5 5600X',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce RTX 3060 Ti / AMD Radeon RX 6700 XT',
              storage: '80 GB'
            }
          }
        },
        {
          id: 'game-12',
          title: '巫师3：狂猎',
          description: 'CD Projekt Red打造的史诗级开放世界RPG，讲述猎魔人杰洛特寻找养女希里的旅程。游戏拥有庞大的奇幻世界、深刻的剧情故事与丰富的支线任务，玩家的每一个选择都将影响剧情走向。次世代版本支持DLSS 3与中文配音，带来画质与体验的全面提升，销量已突破6000万份。',
          image: convertToLocalImage('https://store.steampowered.com/appfeeds/292030/header.jpg'),
          category: '角色扮演（RPG）',
          tags: ['开放世界', '剧情驱动', '奇幻', '猎魔人', '多结局'],
          rating: 4.9,
          releaseDate: '2015-05-19',
          developer: 'CD Projekt Red',
          publisher: 'WB Games (北美) / Spike Chunsoft (日本)',
          platforms: ['PC', 'PlayStation 4', 'Xbox One', 'Nintendo Switch', 'PlayStation 5', 'Xbox Series X/S'],
          price: 129,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://store.steampowered.com/appfeeds/292030/screenshot1.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/292030/screenshot2.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/292030/screenshot3.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=c0i88t0Kacs',
          features: ['获奖无数的剧情', '无缝开放世界', '策略性战斗系统', '内置昆特牌小游戏', '次世代画质升级'],
          systemRequirements: {
            minimum: {
              os: 'Windows 7 64-bit / Windows 8 64-bit',
              processor: 'Intel Core i5-2500K / AMD Phenom II X4 940',
              memory: '6 GB',
              graphics: 'NVIDIA GeForce GTX 660 / AMD Radeon HD 7870',
              storage: '40 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i7-3770 / AMD FX-8350',
              memory: '8 GB',
              graphics: 'NVIDIA GeForce GTX 770 / AMD Radeon R9 290',
              storage: '40 GB'
            }
          }
        },
        {
          id: 'game-13',
          title: '逃离塔科夫',
          description: 'Battlestate Games开发的硬核军事题材撤离射击游戏，历经八年测试后推出正式版。玩家将在充满危险的塔科夫城展开生存竞技，通过搜集物资、完成任务、击败敌人实现成功撤离。游戏融合FPS与RPG元素，拥有深度的装备系统、动态天气机制和全新地图"灯塔区"，带来极致的硬核射击体验。',
          image: convertToLocalImage('https://store.steampowered.com/appfeeds/787858/header.jpg'),
          category: '射击（FPS）',
          tags: ['硬核', '军事题材', '生存', '多人联机', '撤离射击'],
          rating: 4.0,
          releaseDate: '2025-11-15',
          developer: 'Battlestate Games',
          publisher: 'Battlestate Games',
          platforms: ['PC'],
          price: 285,
          discountPrice: 204,
          isDiscounted: true,
          screenshots: [
            convertToLocalImage('https://store.steampowered.com/appfeeds/787858/screenshot1.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/787858/screenshot2.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/787858/screenshot3.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=escape_from_tarkov_1.0_trailer',
          features: ['硬核射击机制', '深度装备系统', '动态天气变化', '全新灯塔区地图', '跨服联机游玩'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i5-7600K / AMD Ryzen 5 1600',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1060 / AMD Radeon RX 580',
              storage: '80 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit / Windows 11 64-bit',
              processor: 'Intel Core i7-9700K / AMD Ryzen 7 3700X',
              memory: '32 GB',
              graphics: 'NVIDIA GeForce RTX 3070 / AMD Radeon RX 6800',
              storage: '100 GB'
            }
          }
        },
        {
          id: 'game-14',
          title: '使命召唤：黑色行动7',
          description: 'Treyarch开发的《使命召唤》系列新作，延续黑色行动系列的硬核军事风格。游戏包含史诗级战役模式、快节奏多人对战与经典僵尸模式三大核心玩法，支持高帧率运行与丰富的自定义选项。玩家将体验横跨全球的军事行动，使用现代化武器装备与战术技能，展开激烈的对战体验。',
          image: convertToLocalImage('https://store.activision.com/images/cod-bo7/cover_standard.jpg'),
          category: '射击（FPS）',
          tags: ['多人对战', '僵尸模式', '剧情战役', '军事题材', '高帧率'],
          rating: 4.6,
          releaseDate: '2025-11-14',
          developer: 'Treyarch',
          publisher: 'Activision',
          platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S'],
          price: 419,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://store.activision.com/images/cod-bo7/screen1.jpg'),
            convertToLocalImage('https://store.activision.com/images/cod-bo7/screen2.jpg'),
            convertToLocalImage('https://store.activision.com/images/cod-bo7/screen3.jpg'),
            convertToLocalImage('https://store.activision.com/images/cod-bo7/screen4.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=cod_blackops7_trailer',
          features: ['三大核心游戏模式', '快节奏多人对战', '经典僵尸模式回归', '现代化武器装备', '高帧率优化支持'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit (最新更新)',
              processor: 'Intel Core i5-9600K / AMD Ryzen 5 3600',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1660 Super / AMD Radeon RX 5600 XT',
              storage: '120 GB'
            },
            recommended: {
              os: 'Windows 11 64-bit (最新更新)',
              processor: 'Intel Core i7-11700K / AMD Ryzen 7 5800X',
              memory: '32 GB',
              graphics: 'NVIDIA GeForce RTX 3080 / AMD Radeon RX 6900 XT',
              storage: '120 GB'
            }
          }
        },
        {
          id: 'game-15',
          title: '欧洲风云5',
          description: 'Paradox Tinto开发的历史策略游戏大作，延续系列深度策略玩法。玩家将掌控历史上的国家，在1444年至1821年的时空背景下，通过外交、战争、经济发展与科技研究，实现国家的崛起与扩张。游戏在机制上实现重大突破，带来更丰富的国家管理选项与动态历史事件，是历史策略爱好者的必玩之作。',
          image: convertToLocalImage('https://store.paradoxplaza.com/images/europa-universalis-v/cover.jpg'),
          category: '策略',
          tags: ['历史模拟', '大战略', '单机', '国家管理', '深度策略'],
          rating: 4.5,
          releaseDate: '2025-11-04',
          developer: 'Paradox Tinto',
          publisher: 'Paradox Interactive',
          platforms: ['PC'],
          price: 399,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://store.paradoxplaza.com/images/europa-universalis-v/screen1.jpg'),
            convertToLocalImage('https://store.paradoxplaza.com/images/europa-universalis-v/screen2.jpg'),
            convertToLocalImage('https://store.paradoxplaza.com/images/europa-universalis-v/screen3.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=europa_universalis_v_trailer',
          features: ['深度历史策略机制', '丰富的国家管理选项', '动态历史事件系统', '外交与战争双重玩法', '自定义国家发展路径'],
          systemRequirements: {
            minimum: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i5-8400 / AMD Ryzen 5 2600',
              memory: '8 GB',
              graphics: 'NVIDIA GeForce GTX 1050 / AMD Radeon RX 560',
              storage: '60 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit / Windows 11 64-bit',
              processor: 'Intel Core i7-10700K / AMD Ryzen 7 3700X',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1660 Ti / AMD Radeon RX 5600 XT',
              storage: '60 GB'
            }
          }
        },
        {
          id: 'game-16',
          title: '超级巴基球',
          description: '帕斯亚科技开发的赛博朋克风格多人体育竞技游戏，融合物理碰撞与超能力元素。玩家将选择拥有独特技能的英雄，在未来感十足的赛场中展开激烈的巴基球对战，通过灵活运用超能力、团队配合与战术布局，攻破对手球门赢得胜利。游戏支持跨平台联机，是好友聚会休闲的绝佳选择。',
          image: convertToLocalImage('https://store.steampowered.com/appfeeds/784171/header.jpg'),
          category: '体育竞技',
          tags: ['多人联机', '球类竞技', '赛博朋克', '休闲', '超能力'],
          rating: 4.2,
          releaseDate: '2025-10-29',
          developer: '帕斯亚科技（Pathea Games）',
          publisher: '帕斯亚科技（Pathea Games）',
          platforms: ['PC', 'PlayStation 4', 'Xbox One', 'Nintendo Switch'],
          price: 98,
          discountPrice: null,
          isDiscounted: false,
          screenshots: [
            convertToLocalImage('https://store.steampowered.com/appfeeds/784171/screenshot1.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/784171/screenshot2.jpg'),
            convertToLocalImage('https://store.steampowered.com/appfeeds/784171/screenshot3.jpg')
          ],
          trailer: 'https://www.youtube.com/watch?v=super_buckyball_trailer',
          features: ['赛博朋克风格赛场', '英雄独特超能力系统', '物理碰撞竞技玩法', '跨平台联机对战', '支持自定义规则'],
          systemRequirements: {
            minimum: {
              os: 'Windows 7 64-bit',
              processor: 'Intel Core i3-4170',
              memory: '8 GB',
              graphics: 'NVIDIA GeForce GTX 750 Ti',
              storage: '15 GB'
            },
            recommended: {
              os: 'Windows 10 64-bit',
              processor: 'Intel Core i7',
              memory: '16 GB',
              graphics: 'NVIDIA GeForce GTX 1060',
              storage: '15 GB'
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