/**
 * 应用全局状态管理
 * 职责：管理应用级状态（平台标记 class、登录提示条状态等）
 * 使用者：App.vue、全局组件
 */
import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    platformClass: '',
    isLoggedIn: false
  }),
  
  actions: {
    setPlatformClass(classes) {
      this.platformClass = classes
    },
    
    setLoggedIn(status) {
      this.isLoggedIn = status
    }
  }
})
