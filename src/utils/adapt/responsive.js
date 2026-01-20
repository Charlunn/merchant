/**
 * 响应式断点计算工具
 * 职责：根据屏幕宽度计算响应式断点和网格列数
 * 使用者：adapt/index.js
 */

// 断点定义（单位：px）
const BREAKPOINTS = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992
}

/**
 * 计算响应式 CSS 变量
 * @param {Object} deviceInfo 设备信息
 * @returns {Object} { vars, breakpoint, gridCols }
 */
export function computeResponsiveVars(deviceInfo) {
  const width = deviceInfo.windowWidth || 375
  
  let breakpoint = 'md'
  if (width < BREAKPOINTS.sm) {
    breakpoint = 'xs'
  } else if (width < BREAKPOINTS.md) {
    breakpoint = 'sm'
  } else if (width < BREAKPOINTS.lg) {
    breakpoint = 'md'
  } else {
    breakpoint = 'lg'
  }
  
  // 根据断点计算网格列数
  let gridCols = 12
  if (breakpoint === 'xs') {
    gridCols = 4
  } else if (breakpoint === 'sm') {
    gridCols = 8
  } else {
    gridCols = 12
  }
  
  const vars = {
    '--bp-xs': `${BREAKPOINTS.xs}px`,
    '--bp-sm': `${BREAKPOINTS.sm}px`,
    '--bp-md': `${BREAKPOINTS.md}px`,
    '--bp-lg': `${BREAKPOINTS.lg}px`,
    '--grid-cols': gridCols.toString(),
    '--screen-width': `${width}px`
  }
  
  return { vars, breakpoint, gridCols }
}
