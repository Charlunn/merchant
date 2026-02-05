import { get } from '../request'

export async function getHomeBlocksApi() {
  try {
    const data = await get('/api/home/blocks')
    // 确保返回的是数组格式
    if (Array.isArray(data)) {
      return data
    }
    // 如果返回的是对象，尝试提取 blocks 字段
    if (data && typeof data === 'object' && Array.isArray(data.blocks)) {
      return data.blocks
    }
    // 如果返回的是对象，尝试提取 data 字段
    if (data && typeof data === 'object' && Array.isArray(data.data)) {
      return data.data
    }
    // 其他情况返回空数组
    console.warn('[getHomeBlocksApi] 返回数据格式不正确，期望数组', data)
    return []
  } catch (error) {
    console.warn('[getHomeBlocksApi] 获取首页区块配置失败', error)
    return []
  }
}
