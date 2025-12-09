// 图片资源管理工具
// 用于统一管理应用中的图片资源，避免外部依赖

// 游戏封面图片映射
const gameCoverImages = {
  'cyberpunk2077': '/src/assets/static_assets/cyberpunk2077.jpg',
  'eldenring': '/src/assets/static_assets/eldenring.jpg',
  'genshin': '/src/assets/static_assets/genshin.jpg',
  'godofwar': '/src/assets/static_assets/godofwar.jpg',
  'hogwarts': '/src/assets/static_assets/hogwarts.jpg',
  'starfield': '/src/assets/static_assets/starfield.jpg',
  'civilization': '/src/assets/static_assets/civilization.jpg',
  'hades': '/src/assets/static_assets/hades.jpg',
  'forza': '/src/assets/static_assets/forza.jpg',
  'baldursgate': '/src/assets/static_assets/baldursgate.jpg',
  'zelda': '/src/assets/static_assets/zelda.jpg',
  'diablo4': '/src/assets/static_assets/diablo4.jpg',
  // 新添加的游戏封面
  '光与影：33号远征队': '/src/assets/static_assets/光与影：33号远征队.jpg',
  '上古卷轴5：天际': '/src/assets/static_assets/上古卷轴5：天际.jpg',
  '刺客信条：影': '/src/assets/static_assets/刺客信条：影.jpg',
  '巫师3：狂猎': '/src/assets/static_assets/巫师3：狂猎.jpg',
  '逃离塔科夫': '/src/assets/static_assets/逃离塔科夫.jpg',
  '使命召唤：黑色行动7': '/src/assets/static_assets/使命召唤：黑色行动7.jpg',
  '欧洲风云5': '/src/assets/static_assets/欧洲风云5.jpeg',
  '超级巴基球': '/src/assets/static_assets/超级巴基球.jpg'
}

// 游戏截图映射
const gameScreenshotImages = {
  'cyberpunk1': '/src/assets/static_assets/cyberpunk1.jpg',
  'cyberpunk2': '/src/assets/static_assets/cyberpunk2.jpg',
  'cyberpunk3': '/src/assets/static_assets/cyberpunk3.jpg',
  'elden1': '/src/assets/static_assets/elden1.jpg',
  'elden2': '/src/assets/static_assets/elden2.jpg',
  'elden3': '/src/assets/static_assets/elden3.jpg',
  'genshin1': '/src/assets/static_assets/genshin1.jpg',
  'genshin2': '/src/assets/static_assets/genshin2.jpg',
  'genshin3': '/src/assets/static_assets/genshin3.jpg',
  'gow1': '/src/assets/static_assets/gow1.jpg',
  'gow2': '/src/assets/static_assets/gow2.jpg',
  'gow3': '/src/assets/static_assets/gow3.jpg',
  'hogwarts1': '/src/assets/static_assets/hogwarts1.jpg',
  'hogwarts2': '/src/assets/static_assets/hogwarts2.jpg',
  'hogwarts3': '/src/assets/static_assets/hogwarts3.jpg',
  'starfield1': '/src/assets/static_assets/starfield1.jpg',
  'starfield2': '/src/assets/static_assets/starfield2.jpg',
  'starfield3': '/src/assets/static_assets/starfield3.jpg'
}

// 用户头像映射
const userAvatarImages = {
  'user1': '/src/assets/static_assets/user1.jpg',
  'user2': '/src/assets/static_assets/user2.jpg',
  'user3': '/src/assets/static_assets/user3.jpg',
  'user4': '/src/assets/static_assets/user4.jpg',
  'user5': '/src/assets/static_assets/user5.jpg',
  'user6': '/src/assets/static_assets/user6.jpg',
  'admin': '/src/assets/static_assets/admin.jpg'
}

// 背景图片映射
const backgroundImages = {
  'gaming-auth': '/src/assets/static_assets/gaming-auth.jpg',
  'default-game': '/src/assets/static_assets/default-game.jpg'
}

// 获取游戏封面图片
export function getGameCoverImage(gameKey) {
  return gameCoverImages[gameKey] || backgroundImages['default-game']
}

// 获取游戏截图
export function getGameScreenshotImage(screenshotKey) {
  return gameScreenshotImages[screenshotKey] || backgroundImages['default-game']
}

// 获取用户头像
export function getUserAvatarImage(userKey) {
  return userAvatarImages[userKey] || backgroundImages['default-game']
}

// 获取背景图片
export function getBackgroundImage(bgKey) {
  return backgroundImages[bgKey] || backgroundImages['default-game']
}

// 获取默认游戏图片
export function getDefaultGameImage() {
  return backgroundImages['default-game']
}

// 转换外部图片URL为本地资源
export function convertToLocalImage(externalUrl) {
  // 如果已经是本地路径，直接返回
  if (externalUrl.startsWith('/src/assets/static_assets/')) {
    return externalUrl
  }
  
  // 提取picsum.photos中的seed参数
  const picsumMatch = externalUrl.match(/picsum\.photos\/seed\/([^\/]+)/)
  if (picsumMatch) {
    const seed = picsumMatch[1]
    
    // 检查是否是游戏封面
    if (gameCoverImages[seed]) {
      return gameCoverImages[seed]
    }
    
    // 检查是否是游戏截图
    if (gameScreenshotImages[seed]) {
      return gameScreenshotImages[seed]
    }
    
    // 检查是否是用户头像
    if (userAvatarImages[seed]) {
      return userAvatarImages[seed]
    }
    
    // 检查是否是背景图片
    if (backgroundImages[seed]) {
      return backgroundImages[seed]
    }
  }
  
  // 处理新添加游戏的图片URL
  // 匹配store.steampowered.com的图片URL
  const steamMatch = externalUrl.match(/store\.steampowered\.com\/appfeeds\/\d+\/(header|screenshot\d+)\.jpg/)
  if (steamMatch) {
    // 根据游戏ID返回对应的本地图片
    if (externalUrl.includes('292030')) return gameCoverImages['巫师3：狂猎'] // 巫师3：狂猎
    if (externalUrl.includes('787858')) return gameCoverImages['逃离塔科夫'] // 逃离塔科夫
    if (externalUrl.includes('784171')) return gameCoverImages['超级巴基球'] // 超级巴基球
  }
  
  // 匹配store.ubisoft.com的图片URL
  const ubisoftMatch = externalUrl.match(/store\.ubisoft\.com\/images\/ac-shadows\/(cover_standard|screen\d+)\.jpg/)
  if (ubisoftMatch) {
    return gameCoverImages['刺客信条：影'] // 刺客信条：影
  }
  
  // 匹配store.activision.com的图片URL
  const activisionMatch = externalUrl.match(/store\.activision\.com\/images\/cod-bo7\/(cover_standard|screen\d+)\.jpg/)
  if (activisionMatch) {
    return gameCoverImages['使命召唤：黑色行动7'] // 使命召唤：黑色行动7
  }
  
  // 匹配store.paradoxplaza.com的图片URL
  const paradoxMatch = externalUrl.match(/store\.paradoxplaza\.com\/images\/europa-universalis-v\/(cover|screen\d+)\.jpg/)
  if (paradoxMatch) {
    return gameCoverImages['欧洲风云5'] // 欧洲风云5
  }
  
  // 如果没有匹配的本地资源，返回默认图片
  return backgroundImages['default-game']
}

// 导出所有映射，便于直接使用
export {
  gameCoverImages,
  gameScreenshotImages,
  userAvatarImages,
  backgroundImages
}