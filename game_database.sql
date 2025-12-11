-- 游戏数据库初始化脚本
-- 基于若依框架扩展游戏相关功能

-- 1. 游戏分类表
DROP TABLE IF EXISTS game_category;
CREATE TABLE game_category (
  category_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  category_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  description VARCHAR(200) COMMENT '分类描述',
  sort_order INT DEFAULT 0 COMMENT '排序',
  status CHAR(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  create_by VARCHAR(64) DEFAULT '' COMMENT '创建者',
  create_time DATETIME COMMENT '创建时间',
  update_by VARCHAR(64) DEFAULT '' COMMENT '更新者',
  update_time DATETIME COMMENT '更新时间',
  remark VARCHAR(500) DEFAULT NULL COMMENT '备注'
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏分类表';

-- 2. 游戏平台表
DROP TABLE IF EXISTS game_platform;
CREATE TABLE game_platform (
  platform_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '平台ID',
  platform_name VARCHAR(50) NOT NULL COMMENT '平台名称',
  platform_code VARCHAR(20) NOT NULL COMMENT '平台编码',
  description VARCHAR(200) COMMENT '平台描述',
  status CHAR(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  create_by VARCHAR(64) DEFAULT '' COMMENT '创建者',
  create_time DATETIME COMMENT '创建时间',
  update_by VARCHAR(64) DEFAULT '' COMMENT '更新者',
  update_time DATETIME COMMENT '更新时间',
  remark VARCHAR(500) DEFAULT NULL COMMENT '备注'
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏平台表';

-- 3. 游戏信息表
DROP TABLE IF EXISTS game_info;
CREATE TABLE game_info (
  game_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '游戏ID',
  game_name VARCHAR(100) NOT NULL COMMENT '游戏名称',
  game_code VARCHAR(50) COMMENT '游戏编码',
  developer VARCHAR(100) COMMENT '开发商',
  publisher VARCHAR(100) COMMENT '发行商',
  release_date DATE COMMENT '发布日期',
  category_id INT COMMENT '分类ID',
  description TEXT COMMENT '游戏描述',
  cover_image VARCHAR(255) COMMENT '封面图片URL',
  rating DECIMAL(3,2) DEFAULT 0.00 COMMENT '评分（0-5）',
  rating_count INT DEFAULT 0 COMMENT '评分人数',
  download_count INT DEFAULT 0 COMMENT '下载次数',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  is_featured CHAR(1) DEFAULT '0' COMMENT '是否推荐（0否 1是）',
  status CHAR(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  create_by VARCHAR(64) DEFAULT '' COMMENT '创建者',
  create_time DATETIME COMMENT '创建时间',
  update_by VARCHAR(64) DEFAULT '' COMMENT '更新者',
  update_time DATETIME COMMENT '更新时间',
  remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
  INDEX idx_category_id (category_id),
  INDEX idx_game_name (game_name),
  INDEX idx_status (status)
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏信息表';

-- 4. 游戏平台关联表
DROP TABLE IF EXISTS game_platform_relation;
CREATE TABLE game_platform_relation (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
  game_id INT NOT NULL COMMENT '游戏ID',
  platform_id INT NOT NULL COMMENT '平台ID',
  create_time DATETIME COMMENT '创建时间',
  UNIQUE KEY uk_game_platform (game_id, platform_id)
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏平台关联表';

-- 5. 游戏标签表
DROP TABLE IF EXISTS game_tag;
CREATE TABLE game_tag (
  tag_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '标签ID',
  tag_name VARCHAR(50) NOT NULL COMMENT '标签名称',
  tag_code VARCHAR(20) COMMENT '标签编码',
  color VARCHAR(7) DEFAULT '#1890ff' COMMENT '标签颜色',
  sort_order INT DEFAULT 0 COMMENT '排序',
  status CHAR(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  create_by VARCHAR(64) DEFAULT '' COMMENT '创建者',
  create_time DATETIME COMMENT '创建时间',
  update_by VARCHAR(64) DEFAULT '' COMMENT '更新者',
  update_time DATETIME COMMENT '更新时间',
  remark VARCHAR(500) DEFAULT NULL COMMENT '备注'
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏标签表';

-- 6. 游戏标签关联表
DROP TABLE IF EXISTS game_tag_relation;
CREATE TABLE game_tag_relation (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
  game_id INT NOT NULL COMMENT '游戏ID',
  tag_id INT NOT NULL COMMENT '标签ID',
  create_time DATETIME COMMENT '创建时间',
  UNIQUE KEY uk_game_tag (game_id, tag_id)
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏标签关联表';

-- 7. 游戏截图表
DROP TABLE IF EXISTS game_screenshot;
CREATE TABLE game_screenshot (
  screenshot_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '截图ID',
  game_id INT NOT NULL COMMENT '游戏ID',
  image_url VARCHAR(255) NOT NULL COMMENT '图片URL',
  title VARCHAR(100) COMMENT '图片标题',
  description VARCHAR(255) COMMENT '图片描述',
  sort_order INT DEFAULT 0 COMMENT '排序',
  status CHAR(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  create_by VARCHAR(64) DEFAULT '' COMMENT '创建者',
  create_time DATETIME COMMENT '创建时间',
  update_by VARCHAR(64) DEFAULT '' COMMENT '更新者',
  update_time DATETIME COMMENT '更新时间',
  remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
  INDEX idx_game_id (game_id)
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏截图表';

-- 8. 游戏评论表
DROP TABLE IF EXISTS game_comment;
CREATE TABLE game_comment (
  comment_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '评论ID',
  game_id INT NOT NULL COMMENT '游戏ID',
  user_id BIGINT NOT NULL COMMENT '用户ID',
  parent_id INT DEFAULT 0 COMMENT '父评论ID',
  content TEXT NOT NULL COMMENT '评论内容',
  rating DECIMAL(3,2) DEFAULT 0.00 COMMENT '评分（0-5）',
  like_count INT DEFAULT 0 COMMENT '点赞数',
  status CHAR(1) DEFAULT '0' COMMENT '状态（0正常 1停用）',
  create_by VARCHAR(64) DEFAULT '' COMMENT '创建者',
  create_time DATETIME COMMENT '创建时间',
  update_by VARCHAR(64) DEFAULT '' COMMENT '更新者',
  update_time DATETIME COMMENT '更新时间',
  remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
  INDEX idx_game_id (game_id),
  INDEX idx_user_id (user_id),
  INDEX idx_parent_id (parent_id)
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '游戏评论表';

-- 9. 用户游戏收藏表
DROP TABLE IF EXISTS user_game_favorite;
CREATE TABLE user_game_favorite (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
  user_id BIGINT NOT NULL COMMENT '用户ID',
  game_id INT NOT NULL COMMENT '游戏ID',
  create_time DATETIME COMMENT '创建时间',
  UNIQUE KEY uk_user_game (user_id, game_id)
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '用户游戏收藏表';

-- 10. 用户游戏评分表
DROP TABLE IF EXISTS user_game_rating;
CREATE TABLE user_game_rating (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
  user_id BIGINT NOT NULL COMMENT '用户ID',
  game_id INT NOT NULL COMMENT '游戏ID',
  rating DECIMAL(3,2) NOT NULL COMMENT '评分（0-5）',
  create_time DATETIME COMMENT '创建时间',
  update_time DATETIME COMMENT '更新时间',
  UNIQUE KEY uk_user_game (user_id, game_id)
) ENGINE=INNODB AUTO_INCREMENT=1 COMMENT = '用户游戏评分表';

-- 初始化数据

-- 游戏分类初始数据
INSERT INTO game_category (category_name, description, sort_order, status, create_by, create_time) VALUES
('动作角色扮演', '以角色扮演和动作为主的游戏类型', 1, '0', 'admin', NOW()),
('策略游戏', '需要思考和策略规划的游戏类型', 2, '0', 'admin', NOW()),
('模拟经营', '模拟经营和管理类游戏', 3, '0', 'admin', NOW()),
('冒险游戏', '以探索和解谜为主的游戏类型', 4, '0', 'admin', NOW()),
('休闲益智', '轻松休闲的益智类游戏', 5, '0', 'admin', NOW());

-- 游戏平台初始数据
INSERT INTO game_platform (platform_name, platform_code, description, status, create_by, create_time) VALUES
('PC', 'PC', '个人电脑平台', '0', 'admin', NOW()),
('PlayStation 5', 'PS5', '索尼PlayStation 5平台', '0', 'admin', NOW()),
('PlayStation 4', 'PS4', '索尼PlayStation 4平台', '0', 'admin', NOW()),
('Xbox Series X/S', 'XBOX', '微软Xbox Series X/S平台', '0', 'admin', NOW()),
('Nintendo Switch', 'NS', '任天堂Switch平台', '0', 'admin', NOW()),
('iOS', 'IOS', '苹果iOS移动平台', '0', 'admin', NOW()),
('Android', 'ANDROID', '安卓移动平台', '0', 'admin', NOW());

-- 游戏标签初始数据
INSERT INTO game_tag (tag_name, tag_code, color, sort_order, status, create_by, create_time) VALUES
('魂系列', 'SOULS', '#f50', 1, '0', 'admin', NOW()),
('开放世界', 'OPEN_WORLD', '#2db7f5', 2, '0', 'admin', NOW()),
('高难度', 'HARD', '#f50', 3, '0', 'admin', NOW()),
('单机游戏', 'SINGLE_PLAYER', '#87d068', 4, '0', 'admin', NOW()),
('多人游戏', 'MULTI_PLAYER', '#108ee9', 5, '0', 'admin', NOW()),
('免费游戏', 'FREE', '#87d068', 6, '0', 'admin', NOW()),
('独立游戏', 'INDIE', '#722ed1', 7, '0', 'admin', NOW());

-- 示例游戏数据
INSERT INTO game_info (game_name, game_code, developer, publisher, release_date, category_id, description, cover_image, rating, rating_count, is_featured, status, create_by, create_time) VALUES
('艾尔登法环', 'ELDEN_RING', 'FromSoftware', 'Bandai Namco Entertainment', '2022-02-25', 1, '《艾尔登法环》是由FromSoftware开发、宫崎英高监督的一款动作角色扮演游戏。游戏设定在广阔的开放世界"交界地"中，玩家将扮演"褪色者"，探索充满危险与奇迹的世界。', 'https://picsum.photos/seed/elden-ring/600/400.jpg', 4.8, 1250, '1', '0', 'admin', NOW()),
('赛博朋克2077', 'CYBERPUNK_2077', 'CD Projekt Red', 'CD Projekt Red', '2020-12-10', 1, '《赛博朋克2077》是一款开放世界动作冒险RPG，故事发生在夜之城，一个痴迷于权力、魅力和身体改造的大都会。你扮演V，一个雇佣兵亡命之徒。', 'https://picsum.photos/seed/cyberpunk-2077/600/400.jpg', 4.2, 2100, '1', '0', 'admin', NOW()),
('原神', 'GENSHIN_IMPACT', 'miHoYo', 'miHoYo', '2020-09-28', 1, '《原神》是一款开放世界冒险游戏。在七种元素交汇的幻想世界「提瓦特」，每个人都可以成为神。你从世界之外漂流而来，降临大地。', 'https://picsum.photos/seed/genshin-impact/600/400.jpg', 4.5, 3200, '1', '0', 'admin', NOW()),
('星露谷物语', 'STARDEW_VALLEY', 'ConcernedApe', 'ConcernedApe', '2016-02-26', 3, '你继承了爷爷在星露谷留下的一座老旧农场。带着爷爷留下的旧工具和几枚硬币，你开始了新生活。你能适应这里的小镇生活吗？', 'https://picsum.photos/seed/stardew-valley/600/400.jpg', 4.7, 1800, '0', '0', 'admin', NOW()),
('只狼：影逝二度', 'SEKIRO', 'FromSoftware', 'Activision', '2019-03-22', 1, '在《只狼：影逝二度》中，你是"独臂之狼"，一个名誉不再、伤痕累累的武士。从死亡的边缘拯救你的主人，并向复仇的日本武士发起挑战。', 'https://picsum.photos/seed/sekiro/600/400.jpg', 4.6, 980, '0', '0', 'admin', NOW());

-- 游戏平台关联数据
INSERT INTO game_platform_relation (game_id, platform_id, create_time) VALUES
(1, 1, NOW()), (1, 2, NOW()), (1, 3, NOW()), (1, 4, NOW()), -- 艾尔登法环
(2, 1, NOW()), (2, 2, NOW()), (2, 3, NOW()), (2, 4, NOW()), -- 赛博朋克2077
(3, 1, NOW()), (3, 2, NOW()), (3, 3, NOW()), (3, 5, NOW()), (3, 6, NOW()), (3, 7, NOW()), -- 原神
(4, 1, NOW()), (4, 2, NOW()), (4, 3, NOW()), (4, 4, NOW()), (4, 5, NOW()), (4, 6, NOW()), (4, 7, NOW()), -- 星露谷物语
(5, 1, NOW()), (5, 2, NOW()), (5, 3, NOW()), (5, 4, NOW()); -- 只狼

-- 游戏标签关联数据
INSERT INTO game_tag_relation (game_id, tag_id, create_time) VALUES
(1, 1, NOW()), (1, 2, NOW()), (1, 3, NOW()), (1, 4, NOW()), -- 艾尔登法环
(2, 2, NOW()), (2, 4, NOW()), -- 赛博朋克2077
(3, 2, NOW()), (3, 4, NOW()), (3, 5, NOW()), (3, 6, NOW()), -- 原神
(4, 4, NOW()), (4, 7, NOW()), -- 星露谷物语
(5, 1, NOW()), (5, 3, NOW()), (5, 4, NOW()); -- 只狼

-- 游戏截图数据
INSERT INTO game_screenshot (game_id, image_url, title, sort_order, status, create_by, create_time) VALUES
(1, 'https://picsum.photos/seed/elden-ring-1/1920/1080.jpg', '交界地风光', 1, '0', 'admin', NOW()),
(1, 'https://picsum.photos/seed/elden-ring-2/1920/1080.jpg', '战斗场景', 2, '0', 'admin', NOW()),
(1, 'https://picsum.photos/seed/elden-ring-3/1920/1080.jpg', 'Boss战', 3, '0', 'admin', NOW()),
(2, 'https://picsum.photos/seed/cyberpunk-2077-1/1920/1080.jpg', '夜之城夜景', 1, '0', 'admin', NOW()),
(2, 'https://picsum.photos/seed/cyberpunk-2077-2/1920/1080.jpg', '角色自定义', 2, '0', 'admin', NOW()),
(2, 'https://picsum.photos/seed/cyberpunk-2077-3/1920/1080.jpg', '驾驶场景', 3, '0', 'admin', NOW());