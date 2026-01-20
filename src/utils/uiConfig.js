/**
 * UI 配置应用工具
 * 职责：将后台配置的 UI 参数转换为 CSS 变量并应用到页面
 * 使用者：App.vue（应用初始化时）
 */

/**
 * 应用 UI 配置
 * @param {Object} uiConfig UI 配置对象
 * @param {Function} setCssVars 设置 CSS 变量的函数
 */
export function applyUiConfig(uiConfig, setCssVars) {
  if (!uiConfig || !setCssVars) {
    return
  }
  
  const vars = {}
  
  // 处理主题色
  if (uiConfig.colors) {
    Object.keys(uiConfig.colors).forEach(key => {
      vars[`--c-${key}`] = uiConfig.colors[key]
    })
  }
  
  // 处理字体
  if (uiConfig.typography) {
    Object.keys(uiConfig.typography).forEach(key => {
      vars[`--fs-${key}`] = uiConfig.typography[key]
    })
  }
  
  // 处理间距
  if (uiConfig.spacing) {
    Object.keys(uiConfig.spacing).forEach(key => {
      vars[`--sp-${key}`] = uiConfig.spacing[key]
    })
  }
  
  // 处理圆角
  if (uiConfig.borderRadius) {
    Object.keys(uiConfig.borderRadius).forEach(key => {
      vars[`--radius-${key}`] = uiConfig.borderRadius[key]
    })
  }
  
  // 应用变量
  setCssVars(vars)
}
