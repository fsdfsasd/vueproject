import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useForumStore = defineStore('forum', () => {
  // 状态
  const posts = ref([])
  const categories = ref([])
  const loading = ref(false)
  const error = ref(null)
  
  // 计算属性
  const postById = computed(() => {
    return (postId) => posts.value.find(post => post.id === postId)
  })
  
  const postsByCategory = computed(() => {
    return (category) => posts.value.filter(post => post.category === category)
  })
  
  const featuredPosts = computed(() => {
    return posts.value.filter(post => post.isFeatured).slice(0, 5)
  })
  
  const recentPosts = computed(() => {
    return [...posts.value].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10)
  })
  
  const popularPosts = computed(() => {
    return [...posts.value].sort((a, b) => (b.likes + b.comments.length) - (a.likes + a.comments.length)).slice(0, 10)
  })
  
  const searchPosts = computed(() => {
    return (query) => {
      if (!query.trim()) return posts.value
      
      const searchTerm = query.toLowerCase()
      return posts.value.filter(post => 
        post.title.toLowerCase().includes(searchTerm) ||
        post.content.toLowerCase().includes(searchTerm) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      )
    }
  })
  
  // 获取所有帖子
  const fetchPosts = async () => {
    loading.value = true
    error.value = null
    
    try {
      // 这里应该是实际的API调用
      // const response = await apiService.getPosts()
      
      // 模拟API响应
      const mockPosts = [
        {
          id: 'post-1',
          title: '《艾尔登法环》新手入门攻略',
          content: '作为一名魂系列老玩家，我想分享一些《艾尔登法环》的新手入门技巧，希望能帮助大家更好地体验这款游戏。\n\n1. 首先要理解的是，《艾尔登法环》虽然难度高，但相比前作更加友好。开放世界的设计让你可以自由探索，如果遇到打不过的Boss，可以先去其他区域升级或寻找更好的装备。\n\n2. 关于职业选择，推荐新手选择"武士"或"骑士"。武士有不错的初始装备和属性分配，而骑士则有更高的血量和防御。\n\n3. 探索是非常重要的。交界地充满了隐藏的道路和宝箱，多花时间探索往往能获得意想不到的收获。\n\n4. 不要害怕使用骨灰。召唤骨灰可以大大降低游戏难度，特别是在Boss战中。\n\n5. 学识卢恩的分配也很重要。前期优先提升血量和精力，中后期再根据你喜欢的武器类型提升相应的属性。\n\n希望这些技巧对大家有帮助！祝大家游戏愉快！',
          author: {
            id: 'user-1',
            username: '魂系老玩家',
            avatar: '🦴',
            level: 15,
            badges: ['资深玩家', '攻略达人']
          },
          category: '攻略',
          tags: ['艾尔登法环', '新手攻略', '魂系列'],
          likes: 128,
          views: 3420,
          comments: [
            {
              id: 'comment-1',
              author: {
                id: 'user-2',
                username: '游戏小白',
                avatar: '🐰'
              },
              content: '太有用了！我刚开始玩，一直卡在第一个Boss，现在知道该去哪里升级了。',
              createdAt: new Date('2024-01-20T10:30:00'),
              likes: 12
            },
            {
              id: 'comment-2',
              author: {
                id: 'user-3',
                username: '硬核玩家',
                avatar: '⚔️'
              },
              content: '补充一点，游戏中有很多隐藏的骨灰，记得多找找，有些骨灰非常强力。',
              createdAt: new Date('2024-01-20T14:15:00'),
              likes: 8
            }
          ],
          createdAt: new Date('2024-01-19T18:30:00'),
          updatedAt: new Date('2024-01-19T18:30:00'),
          isFeatured: true,
          isPinned: false
        },
        {
          id: 'post-2',
          title: '《赛博朋克2077》2.0更新评测',
          content: 'CDPR终于推出了《赛博朋克2077》的2.0版本更新，这次更新可以说是彻底改变了游戏体验。作为一名从发售第一天就入坑的老玩家，我想分享一下我的感受。\n\n首先是战斗系统的全面改革。新的技能树系统让角色定制更加灵活，各种义体改造也更加有趣。特别是新的警察系统，让夜之城的感觉更加真实。\n\n其次是车辆系统的改进。现在车辆可以自定义改装，驾驶体验也大大提升。新增的车辆战斗让游戏更加刺激。\n\n剧情方面，新增的支线任务质量很高，进一步丰富了夜之城的故事。\n\n总的来说，2.0版本的《赛博朋克2077》已经完全摆脱了发售时的种种问题，成为了一款真正优秀的开放世界RPG。如果你之前因为各种问题没有尝试这款游戏，现在绝对是入坑的好时机！',
          author: {
            id: 'user-4',
            username: '夜之城居民',
            avatar: '🌃',
            level: 12,
            badges: ['资深玩家', '评测达人']
          },
          category: '评测',
          tags: ['赛博朋克2077', '游戏评测', '2.0更新'],
          likes: 95,
          views: 2150,
          comments: [
            {
              id: 'comment-3',
              author: {
                id: 'user-5',
                username: '科技迷',
                avatar: '🤖'
              },
              content: '我也更新了，确实变化很大，现在玩起来舒服多了。',
              createdAt: new Date('2024-01-18T09:20:00'),
              likes: 6
            }
          ],
          createdAt: new Date('2024-01-17T16:45:00'),
          updatedAt: new Date('2024-01-17T16:45:00'),
          isFeatured: true,
          isPinned: false
        },
        {
          id: 'post-3',
          title: '推荐几款适合休闲玩家的游戏',
          content: '不是所有人都喜欢高难度的游戏，今天我想推荐几款适合休闲玩家的游戏，让大家在忙碌的生活中也能享受游戏的乐趣。\n\n1. 《星露谷物语》- 一款非常放松的农场模拟游戏，没有战斗压力，可以按照自己的节奏经营农场、与村民互动。\n\n2. 《动物森友会》- 任天堂的经典之作，在无人岛上建设自己的家园，与可爱的动物邻居一起生活。\n\n3. 《Unpacking》- 一款独特的益智游戏，通过 unpacking 的方式了解一个人的生活故事，非常治愈。\n\n4. 《Stardew Valley》- 和星露谷物语类似，但更加注重农场经营和社区互动。\n\n5. 《Journey》- 一款艺术性极强的游戏，没有复杂的操作，只有美丽的风景和动人的音乐。\n\n这些游戏都不需要太多的游戏技巧，却能带来很好的游戏体验。希望大家喜欢！',
          author: {
            id: 'user-6',
            username: '休闲玩家',
            avatar: '🌻',
            level: 8,
            badges: ['休闲达人']
          },
          category: '推荐',
          tags: ['休闲游戏', '游戏推荐', '轻松游戏'],
          likes: 67,
          views: 1820,
          comments: [
            {
              id: 'comment-4',
              author: {
                id: 'user-7',
                username: '农场主',
                avatar: '🚜'
              },
              content: '《星露谷物语》真的太棒了，我已经玩了200多个小时！',
              createdAt: new Date('2024-01-16T12:10:00'),
              likes: 10
            }
          ],
          createdAt: new Date('2024-01-15T14:20:00'),
          updatedAt: new Date('2024-01-15T14:20:00'),
          isFeatured: false,
          isPinned: false
        },
        {
          id: 'post-4',
          title: '《原神》4.0版本枫丹地区探索心得',
          content: '《原神》4.0版本终于开放了枫丹地区，作为一个从开服就玩的玩家，我想分享一下我的探索心得。\n\n枫丹地区的美术风格真的太惊艳了，水下世界的探索体验是前所未有的。新角色芙宁娜和那维莱特都非常强力，特别是芙宁娜的技能机制很有趣。\n\n关于探索建议：\n1. 优先完成主线任务，解锁水下探索能力\n2. 多注意水下区域，有很多隐藏的宝箱和任务\n3. 枫丹的解谜机制比较复杂，耐心思考\n4. 新的敌人机制需要适应，建议先了解特性\n\n总的来说，4.0版本是《原神》至今最大的更新，内容量非常丰富，值得大家花时间探索。',
          author: {
            id: 'user-8',
            username: '旅行者',
            avatar: '🌟',
            level: 20,
            badges: ['资深玩家', '探索达人', '提瓦特专家']
          },
          category: '攻略',
          tags: ['原神', '4.0版本', '枫丹'],
          likes: 156,
          views: 4320,
          comments: [
            {
              id: 'comment-5',
              author: {
                id: 'user-9',
                username: '新手提瓦特人',
                avatar: '🌱'
              },
              content: '刚到枫丹，水下世界真的太美了！感谢分享的攻略。',
              createdAt: new Date('2024-01-14T11:30:00'),
              likes: 7
            }
          ],
          createdAt: new Date('2024-01-13T17:25:00'),
          updatedAt: new Date('2024-01-13T17:25:00'),
          isFeatured: true,
          isPinned: true
        },
        {
          id: 'post-5',
          title: '讨论：游戏难度设置应该如何平衡？',
          content: '最近玩了几款新游戏，感觉游戏难度的设置一直是个很有争议的话题。有些玩家喜欢高难度挑战，有些玩家则希望轻松体验游戏。\n\n我觉得一个好的游戏难度设置应该满足以下几点：\n\n1. 提供多种难度选择，让不同水平的玩家都能找到适合自己的挑战\n2. 难度调整不应该只是简单地改变敌人的血量和伤害，而应该影响游戏机制\n3. 难度选择应该可以在游戏过程中调整，而不是一开始就固定\n4. 高难度应该有相应的奖励，但不要让低难度玩家错过重要内容\n\n大家觉得游戏难度应该如何设置？你更喜欢高难度还是低难度？',
          author: {
            id: 'user-10',
            username: '游戏思考者',
            avatar: '🤔',
            level: 10,
            badges: ['深度思考者']
          },
          category: '讨论',
          tags: ['游戏设计', '难度设置', '游戏平衡'],
          likes: 45,
          views: 1280,
          comments: [
            {
              id: 'comment-6',
              author: {
                id: 'user-11',
                username: '硬核玩家',
                avatar: '💪'
              },
              content: '我更喜欢高难度，挑战成功后的成就感是低难度无法比拟的。',
              createdAt: new Date('2024-01-12T15:45:00'),
              likes: 5
            },
            {
              id: 'comment-7',
              author: {
                id: 'user-12',
                username: '休闲玩家',
                avatar: '😌'
              },
              content: '我玩游戏是为了放松，太高的难度会让我感到压力。',
              createdAt: new Date('2024-01-12T18:20:00'),
              likes: 8
            }
          ],
          createdAt: new Date('2024-01-11T09:30:00'),
          updatedAt: new Date('2024-01-11T09:30:00'),
          isFeatured: false,
          isPinned: false
        }
      ]
      
      posts.value = mockPosts
      
      // 设置分类
      categories.value = [
        { id: 'all', name: '全部', icon: '📋' },
        { id: 'discussion', name: '讨论', icon: '💬' },
        { id: 'review', name: '评测', icon: '⭐' },
        { id: 'guide', name: '攻略', icon: '📖' },
        { id: 'recommend', name: '推荐', icon: '👍' },
        { id: 'news', name: '资讯', icon: '📰' }
      ]
      
      return { success: true }
    } catch (err) {
      error.value = err.message || '获取帖子数据失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 获取单个帖子详情
  const fetchPostById = async (postId) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果已经加载了帖子数据，直接返回
      if (posts.value.length > 0) {
        const post = postById.value(postId)
        if (post) {
          // 增加浏览量
          post.views += 1
          return { success: true, data: post }
        }
      }
      
      // 否则获取所有帖子数据
      await fetchPosts()
      const post = postById.value(postId)
      
      if (post) {
        // 增加浏览量
        post.views += 1
        return { success: true, data: post }
      } else {
        error.value = '帖子不存在'
        return { success: false, error: error.value }
      }
    } catch (err) {
      error.value = err.message || '获取帖子详情失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 获取分类帖子
  const fetchPostsByCategory = async (category) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果已经加载了帖子数据，直接返回
      if (posts.value.length > 0) {
        const categoryPosts = postsByCategory.value(category)
        return { success: true, data: categoryPosts }
      }
      
      // 否则获取所有帖子数据
      await fetchPosts()
      const categoryPosts = postsByCategory.value(category)
      
      return { success: true, data: categoryPosts }
    } catch (err) {
      error.value = err.message || '获取分类帖子失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 搜索帖子
  const searchForPosts = async (query) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果已经加载了帖子数据，直接返回
      if (posts.value.length > 0) {
        const searchResults = searchPosts.value(query)
        return { success: true, data: searchResults }
      }
      
      // 否则获取所有帖子数据
      await fetchPosts()
      const searchResults = searchPosts.value(query)
      
      return { success: true, data: searchResults }
    } catch (err) {
      error.value = err.message || '搜索帖子失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }
  
  // 创建新帖子
  const createPost = async (postData) => {
    try {
      // 这里应该是实际的API调用
      // const response = await apiService.createPost(postData)
      
      // 模拟API响应
      const newPost = {
        id: 'post-' + Date.now(),
        title: postData.title,
        content: postData.content,
        author: {
          id: postData.authorId,
          username: postData.authorName,
          avatar: postData.authorAvatar || '👤',
          level: postData.authorLevel || 1,
          badges: postData.authorBadges || []
        },
        category: postData.category,
        tags: postData.tags || [],
        likes: 0,
        views: 0,
        comments: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isFeatured: false,
        isPinned: false
      }
      
      posts.value.unshift(newPost)
      
      return { success: true, data: newPost }
    } catch (err) {
      error.value = err.message || '创建帖子失败'
      return { success: false, error: error.value }
    }
  }
  
  // 点赞/取消点赞帖子
  const togglePostLike = async (postId, userId) => {
    try {
      const post = postById.value(postId)
      if (post) {
        // 这里应该是实际的API调用
        // await apiService.togglePostLike(postId, userId)
        
        // 模拟API响应
        const userLikedIndex = post.likedBy?.indexOf(userId)
        
        if (userLikedIndex !== undefined && userLikedIndex > -1) {
          // 用户已经点赞，取消点赞
          post.likedBy.splice(userLikedIndex, 1)
          post.likes -= 1
          return { success: true, liked: false }
        } else {
          // 用户未点赞，添加点赞
          if (!post.likedBy) post.likedBy = []
          post.likedBy.push(userId)
          post.likes += 1
          return { success: true, liked: true }
        }
      } else {
        return { success: false, error: '帖子不存在' }
      }
    } catch (err) {
      error.value = err.message || '点赞操作失败'
      return { success: false, error: error.value }
    }
  }
  
  // 添加评论
  const addComment = async (postId, commentData) => {
    try {
      const post = postById.value(postId)
      if (post) {
        // 这里应该是实际的API调用
        // const response = await apiService.addComment(postId, commentData)
        
        // 模拟API响应
        const newComment = {
          id: 'comment-' + Date.now(),
          author: {
            id: commentData.authorId,
            username: commentData.authorName,
            avatar: commentData.authorAvatar || '👤'
          },
          content: commentData.content,
          createdAt: new Date(),
          likes: 0,
          likedBy: []
        }
        
        post.comments.push(newComment)
        post.updatedAt = new Date()
        
        return { success: true, data: newComment }
      } else {
        return { success: false, error: '帖子不存在' }
      }
    } catch (err) {
      error.value = err.message || '添加评论失败'
      return { success: false, error: error.value }
    }
  }
  
  // 点赞/取消点赞评论
  const toggleCommentLike = async (postId, commentId, userId) => {
    try {
      const post = postById.value(postId)
      if (post) {
        const comment = post.comments.find(c => c.id === commentId)
        if (comment) {
          // 这里应该是实际的API调用
          // await apiService.toggleCommentLike(postId, commentId, userId)
          
          // 模拟API响应
          const userLikedIndex = comment.likedBy?.indexOf(userId)
          
          if (userLikedIndex !== undefined && userLikedIndex > -1) {
            // 用户已经点赞，取消点赞
            comment.likedBy.splice(userLikedIndex, 1)
            comment.likes -= 1
            return { success: true, liked: false }
          } else {
            // 用户未点赞，添加点赞
            if (!comment.likedBy) comment.likedBy = []
            comment.likedBy.push(userId)
            comment.likes += 1
            return { success: true, liked: true }
          }
        } else {
          return { success: false, error: '评论不存在' }
        }
      } else {
        return { success: false, error: '帖子不存在' }
      }
    } catch (err) {
      error.value = err.message || '点赞评论失败'
      return { success: false, error: error.value }
    }
  }
  
  return {
    // 状态
    posts,
    categories,
    loading,
    error,
    
    // 计算属性
    postById,
    postsByCategory,
    featuredPosts,
    recentPosts,
    popularPosts,
    searchPosts,
    
    // 方法
    fetchPosts,
    fetchPostById,
    fetchPostsByCategory,
    searchForPosts,
    createPost,
    togglePostLike,
    addComment,
    toggleCommentLike
  }
})