/**
 * 应用入口文件
 * 职责：初始化 Vue 应用、Pinia store、全局样式，调用应用初始化逻辑
 * 使用者：uni-app 框架
 */
import { createSSRApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'
import '@/styles/index.scss'


export function createApp() {
  const app = createSSRApp(App)
  const pinia = createPinia()
  app.use(pinia)
  return {
    app
  }
}
