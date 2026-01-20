import { get } from '../request'

export async function getHomeBlocksApi() {
  try {
    const data = await get('/api/home/blocks')
    return data || []
  } catch (error) {
    console.warn('获取首页区块配置失败', error)
    return []
  }
}
