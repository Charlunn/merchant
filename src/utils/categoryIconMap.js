/**
 * 分类图标和品牌Logo本地映射表
 * 职责：将后端返回的文件名映射到本地静态资源路径
 * 使用者：assetUrl.js 解析函数
 */

/**
 * 分类图标本地映射表
 * key: 分类名称（name字段）
 * value: 本地静态资源路径
 * 
 * 注意：当前使用 /static/home/ 目录下已有的图标文件
 * 未来如需独立管理，可将图标迁移到 /static/category/icons/ 目录
 */
export const CATEGORY_ICON_LOCAL_MAP = {
  // 电子产品相关（使用现有 /static/home/ 目录下的图标）
  '电子产品': '/static/home/phone.png',
  '手机': '/static/home/phone.png',
  '手机数码': '/static/home/phone.png',
  '电脑': '/static/home/pc.png',
  '电脑外设': '/static/home/pc.png',
  '平板': '/static/home/tabletMovies.png',
  '平板影视': '/static/home/tabletMovies.png',
  '智能穿戴': '/static/home/watch.png',
  '摄影航拍': '/static/home/camera.png',
  '游戏电竞': '/static/home/game.png',
  '办公用品': '/static/home/office.png',
  '家具家电': '/static/home/machine.png',
  
  // 默认值（找不到映射时使用）
  // 注意：使用现有图标作为兜底
  'default': '/static/home/phone.png',
};

/**
 * 品牌Logo本地映射表
 * key: 品牌名称（name字段）
 * value: 本地静态资源路径
 * 
 * 注意：当前使用 /static/brands/phone/ 目录下已有的品牌Logo文件
 */
export const BRAND_LOGO_LOCAL_MAP = {
  // 手机品牌（使用现有 /static/brands/phone/ 目录下的Logo）
  '苹果': '/static/brands/phone/apple.png',
  'Apple': '/static/brands/phone/apple.png',
  '华为': '/static/brands/phone/huawei.png',
  'Huawei': '/static/brands/phone/huawei.png',
  '小米': '/static/brands/phone/xiaomi.png',
  'Xiaomi': '/static/brands/phone/xiaomi.png',
  '三星': '/static/brands/phone/samsung.png',
  'Samsung': '/static/brands/phone/samsung.png',
  'vivo': '/static/brands/phone/vivo.png',
  'Vivo': '/static/brands/phone/vivo.png',
  'OPPO': '/static/brands/phone/oppo.png',
  'Oppo': '/static/brands/phone/oppo.png',
  '荣耀': '/static/brands/phone/honor.png',
  'Honor': '/static/brands/phone/honor.png',
  'Redmi': '/static/brands/phone/redmi.png',
  '红米': '/static/brands/phone/redmi.png',
  'iQOO': '/static/brands/phone/iqoo.png',
  '魅族': '/static/brands/phone/meizu.png',
  'Meizu': '/static/brands/phone/meizu.png',
  
  // 默认值（找不到映射时使用）
  'default': '/static/brands/phone/apple.png',
};
