/**
 * 日志工具
 * 职责：提供开发环境日志输出功能（如环境配置打印）
 * 使用者：需要日志输出的模块
 */

let envLogged = false

/**
 * 打印环境配置（仅在开发环境打印一次）
 * @param {Object} envConfig 环境配置对象
 */
export function logEnvOnce(envConfig) {
  if (!envConfig.isDev || envLogged) {
    return
  }
  
  envLogged = true
  
  // console.log('========== 环境配置 ==========')
  // console.log('平台:', envConfig.platform)
  // console.log('环境:', envConfig.isDev ? '开发' : '生产')
  // console.log('BaseURL:', envConfig.baseURL || '(未配置)')
  // console.log('Mock:', envConfig.mock ? '启用' : '禁用')
  // console.log('============================')
}
