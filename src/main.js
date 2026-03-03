/**
 * 应用入口文件
 * 职责：初始化 Vue 应用、Pinia store、全局样式，调用应用初始化逻辑
 * 使用者：uni-app 框架
 */
import { createSSRApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'
import '@/styles/index.scss'

// 导入 Loading 组件（已在 App.vue 中引入，这里主要是为了确保 store 可用）
import { useLoadingStore } from '@/store/loading'

export function createApp() {
  const app = createSSRApp(App)
  const pinia = createPinia()
  app.use(pinia)
  
  // 挂载全局 Loading 方法到 uni 对象
  // 注意：必须在 pinia 安装后执行，因为 store 依赖 pinia
  // 但由于 setup store 需要在组件或 setup 中使用，这里仅做简单挂载
  // 推荐在组件中 import { useLoadingStore } from '@/store/loading' 使用
  
  return {
    app,
    Pinia: pinia // 导出 Pinia 实例供非组件环境使用
  }
}
