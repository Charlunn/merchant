/**
 * 主题应用工具
 * 职责：应用主题模式（亮色/暗色），设置对应的 CSS 变量和根元素 class
 * 使用者：设置页面、App.vue
 */

/**
 * 应用主题
 * @param {string} mode 主题模式 'light' | 'dark'
 * @param {Function} setCssVars 设置 CSS 变量的函数
 * @param {Function} setRootClass 设置根元素 class 的函数
 */
export function applyTheme(mode, setCssVars, setRootClass) {
  // 设置根元素 class
  if (setRootClass) {
    // 这里需要合并现有的 class，不能覆盖平台标记
    // 实际实现时可以从 store 获取现有 class 并合并
    setRootClass(`theme-${mode}`)
  }
  
  // 设置主题相关的 CSS 变量（如果需要）
  // 主题变量主要在 themes/light.scss 和 themes/dark.scss 中定义
  // 这里可以设置一些动态变量
  if (setCssVars) {
    setCssVars({
      '--theme-mode': mode
    })
  }
}
