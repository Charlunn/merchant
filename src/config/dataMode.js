// 排错期间临时强制：如果 .env.development 不生效，启用此开关强制 DEV 走 api
const FORCE_DEV_API = true

export function getDataMode() {
  const explicitMode = import.meta.env.VITE_DATA_MODE
  let mode

  if (explicitMode === 'mock' || explicitMode === 'api') {
    mode = explicitMode
  } else {
    // 原逻辑：mode = import.meta.env.DEV ? 'mock' : 'api'
    // 排错期间临时强制：DEV 环境强制走 api
    if (FORCE_DEV_API && import.meta.env.DEV) {
      mode = 'api'
    } else {
      mode = import.meta.env.DEV ? 'mock' : 'api'
    }
  }

  if (import.meta.env.PROD && mode === 'mock') {
    console.warn(
      '%c⚠️ 生产环境使用 MOCK 模式！',
      'color: red; font-size: 16px; font-weight: bold; background: yellow; padding: 4px;'
    )
    console.warn('当前为生产环境，但 VITE_DATA_MODE=mock，存在风险！')
  }

  if (import.meta.env.DEV) {
    console.log(`[dataMode] 最终模式: ${mode} (环境: DEV, 显式配置: ${explicitMode || '无'})`)
  }

  return mode
}

export const DATA_MODE = getDataMode()
