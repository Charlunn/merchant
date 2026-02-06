/**
 * 资源URL解析工具
 * 职责：解析分类图标和品牌Logo的本地路径
 * 使用者：CategoryNavBlock 等组件
 */

import { CATEGORY_ICON_LOCAL_MAP, BRAND_LOGO_LOCAL_MAP } from './categoryIconMap';

/**
 * 远程资源开关（预留）
 * 当前阶段：false（强制使用本地）
 * 未来：当后端能返回可访问的 http(s) URL 时，改为 true，优先使用远程，本地兜底
 */
const ENABLE_REMOTE_ASSET = false;

/**
 * 解析分类图标路径（当前阶段：强制本地）
 * @param {Object} category - 分类对象
 * @param {string} category.name - 分类名称
 * @param {string} category.icon - 分类图标文件名（后端返回，当前不可用）
 * @returns {string} 本地静态资源路径
 */
export function resolveCategoryIconLocal(category) {
  if (!category || !category.name) {
    return CATEGORY_ICON_LOCAL_MAP['default'] || '/static/home/phone.png';
  }

  // 当前阶段：只返回本地路径，不做远程判断
  const localPath = CATEGORY_ICON_LOCAL_MAP[category.name] || CATEGORY_ICON_LOCAL_MAP['default'] || '/static/home/phone.png';
  return localPath;

  // 未来逻辑（当 ENABLE_REMOTE_ASSET = true 时启用）：
  // if (ENABLE_REMOTE_ASSET && category.icon) {
  //   // 判断是否为完整的 http(s) URL
  //   if (category.icon.startsWith('http://') || category.icon.startsWith('https://')) {
  //     return category.icon; // 优先使用远程URL
  //   }
  // }
  // // 否则使用本地映射
  // const localPath = CATEGORY_ICON_LOCAL_MAP[category.name] || CATEGORY_ICON_LOCAL_MAP['default'];
  // return localPath;
}

/**
 * 解析品牌Logo路径（当前阶段：强制本地）
 * @param {Object} brand - 品牌对象
 * @param {string} brand.name - 品牌名称
 * @param {string} brand.logo - 品牌Logo文件名（后端返回，当前不可用）
 * @returns {string} 本地静态资源路径
 */
export function resolveBrandLogoLocal(brand) {
  if (!brand || !brand.name) {
    return BRAND_LOGO_LOCAL_MAP['default'] || '/static/brands/phone/apple.png';
  }

  // 当前阶段：只返回本地路径，不做远程判断
  const localPath = BRAND_LOGO_LOCAL_MAP[brand.name] || BRAND_LOGO_LOCAL_MAP['default'] || '/static/brands/phone/apple.png';
  return localPath;

  // 未来逻辑（当 ENABLE_REMOTE_ASSET = true 时启用）：
  // if (ENABLE_REMOTE_ASSET && brand.logo) {
  //   // 判断是否为完整的 http(s) URL
  //   if (brand.logo.startsWith('http://') || brand.logo.startsWith('https://')) {
  //     return brand.logo; // 优先使用远程URL
  //   }
  // }
  // // 否则使用本地映射
  // const localPath = BRAND_LOGO_LOCAL_MAP[brand.name] || BRAND_LOGO_LOCAL_MAP['default'];
  // return localPath;
}
