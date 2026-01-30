/**
 * 地图服务配置
 * 职责：统一管理地图 API Key 和相关配置
 * 使用者：geocoding service、region service
 */

// 腾讯位置服务 API Key
// 注意：实际使用时需要替换为真实 Key，建议通过环境变量或后端配置获取
export const TENCENT_MAP_KEY = 'YOUR_TENCENT_MAP_KEY'

// 高德地图 API Key
// 注意：实际使用时需要替换为真实 Key，建议通过环境变量或后端配置获取
export const AMAP_KEY = 'YOUR_AMAP_KEY'

// 地图服务提供商选择：'tencent' | 'amap'
export const MAP_PROVIDER = 'tencent'

// 腾讯位置服务 API 基础 URL
export const TENCENT_MAP_BASE_URL = 'https://apis.map.qq.com'

// 高德地图 API 基础 URL
export const AMAP_BASE_URL = 'https://restapi.amap.com'
