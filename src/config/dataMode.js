// 开发环境强制走 API，避免误用 mock 破坏联调
const FORCE_DEV_API = true

export function getDataMode() {
  const explicitMode = import.meta.env.VITE_DATA_MODE
  let mode

  // 最高优先级：DEV 强制 API（即使 .env 配了 mock 也覆盖）
  if (FORCE_DEV_API && import.meta.env.DEV) {
    if (explicitMode === 'mock') {
      console.warn('[dataMode] DEV 下检测到 VITE_DATA_MODE=mock，已强制覆盖为 api')
    }
    mode = 'api'
  } else if (explicitMode === 'mock' || explicitMode === 'api') {
    mode = explicitMode
  } else {
    mode = import.meta.env.DEV ? 'mock' : 'api'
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
