# 游戏数据收集Prompt

## 任务描述
请帮我收集以下游戏的详细数据，用于填充游戏商店网站的游戏详情页面。需要收集的数据包括基本信息、媒体资源、系统要求等完整信息。

## 需要收集数据的游戏列表
1. 怪物猎人：荒野
2. 上古卷轴5：天际
3. 天国：拯救2
4. 光与影：33号远征队
5. 刺客信条：影
6. 巫师3：狂猎
7. 逃离塔科夫
8. 使命召唤：黑色行动7
9. 欧洲风云5
10. 超级巴基球
11. 破坏创造王
12. 密室逃脱模拟器2

## 需要收集的数据字段

### 基本信息
- 游戏ID（格式：game-数字，从6开始递增）
- 游戏标题（中文名）
- 游戏描述（详细介绍，100-200字）
- 游戏类别（如：RPG、动作、射击、策略等）
- 游戏标签（3-5个，如：开放世界、多人、单机等）
- 评分（0-5分，保留一位小数）
- 发行日期（YYYY-MM-DD格式）
- 开发商
- 发行商
- 支持平台（PC、PlayStation、Xbox、Nintendo Switch等）

### 价格信息
- 原价（人民币，整数）
- 折扣价（如无折扣则为null）
- 是否折扣中（布尔值）

### 媒体资源
- 游戏封面图片（高质量图片URL）
- 游戏截图（3-5张，高质量图片URL）
- 预告片视频URL（如有）

### 游戏特色
- 特色功能列表（3-5个要点）

### 系统要求
#### 最低配置
- 操作系统
- 处理器
- 内存
- 显卡
- 存储空间

#### 推荐配置
- 操作系统
- 处理器
- 内存
- 显卡
- 存储空间

## 数据格式要求
请为每个游戏提供JSON格式的数据，确保所有字段都填写完整。对于不确定的信息，请提供最接近的估计值或合理的推测。

## 示例格式
```json
{
  "id": "game-6",
  "title": "怪物猎人：荒野",
  "description": "在广袤的荒野中追踪巨型怪物，与队友合作狩猎，打造最强装备。这款最新的怪物猎人作品带来了前所未有的开放世界体验和生态系统。",
  "image": "https://example.com/image.jpg",
  "category": "动作",
  "tags": ["狩猎", "多人合作", "开放世界", "动作冒险"],
  "rating": 4.5,
  "releaseDate": "2024-01-17",
  "developer": "Capcom",
  "publisher": "Capcom",
  "platforms": ["PC", "PlayStation 5", "Xbox Series X/S"],
  "price": 398,
  "discountPrice": 318,
  "isDiscounted": true,
  "screenshots": [
    "https://example.com/screenshot1.jpg",
    "https://example.com/screenshot2.jpg",
    "https://example.com/screenshot3.jpg"
  ],
  "trailer": "https://example.com/trailer.mp4",
  "features": ["大型开放世界", "动态生态系统", "多人合作狩猎", "丰富武器系统"],
  "systemRequirements": {
    "minimum": {
      "os": "Windows 10 64-bit",
      "processor": "Intel Core i5-4460",
      "memory": "8 GB",
      "graphics": "NVIDIA GeForce GTX 1060",
      "storage": "60 GB"
    },
    "recommended": {
      "os": "Windows 10 64-bit",
      "processor": "Intel Core i7-8700K",
      "memory": "16 GB",
      "graphics": "NVIDIA GeForce RTX 2070",
      "storage": "80 GB"
    }
  }
}
```

## 注意事项
1. 请确保所有游戏数据准确可靠，优先使用官方信息
2. 对于尚未发布的游戏，请使用最新的预告信息和系统要求推测
3. 图片URL请使用高分辨率、官方授权的图片
4. 价格信息请参考Steam、PlayStation Store等官方平台
5. 请为每个游戏提供完整、一致的数据格式