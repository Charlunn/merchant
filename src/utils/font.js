/**
 * 字体应用工具
 * 职责：应用字体缩放比例，设置对应的 CSS 变量
 * 使用者：设置页面、App.vue
 */

/**
 * 应用字体缩放
 * @param {number} scale 缩放比例（如 1.0, 1.2, 1.5）
 * @param {Function} setCssVars 设置 CSS 变量的函数
 */
export function applyFont(scale, setCssVars) {
  if (!setCssVars) {
    return
  }
  
  setCssVars({
    '--font-scale': scale.toString()
  })
}
