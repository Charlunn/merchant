/**
 * 安全区域计算工具
 * 职责：计算安全区域边距，生成对应的 CSS 变量
 * 使用者：adapt/index.js
 */
/**
 * 计算安全区域 CSS 变量
 * @param {Object} deviceInfo 设备信息
 * @returns {Object} CSS 变量对象
 */
export function computeSafeAreaVars(deviceInfo) {
  const { safeArea, statusBarHeight = 0, windowHeight, screenHeight } = deviceInfo
  
  let top = statusBarHeight
  let bottom = 0
  let left = 0
  let right = 0
  
  if (safeArea) {
    top = safeArea.top || statusBarHeight
    bottom = (screenHeight || windowHeight) - (safeArea.bottom || windowHeight)
    left = safeArea.left || 0
    const screenWidth = deviceInfo.screenWidth || deviceInfo.windowWidth || 375
    right = (safeArea.width ? (screenWidth - safeArea.left - safeArea.width) : 0) || 0
  } else {
    // 没有 safeArea 信息时，底部使用固定值（iPhone X 系列约为 34px）
    // #ifdef APP-PLUS
    bottom = 34 // 默认底部安全区域
    // #endif
  }
  
  return {
    '--safe-top': `${top}px`,
    '--safe-right': `${right}px`,
    '--safe-bottom': `${bottom}px`,
    '--safe-left': `${left}px`
  }
}
