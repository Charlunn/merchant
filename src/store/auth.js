/**
 * 认证状态管理
 * 职责：管理用户登录状态、token、用户基本信息
 * 使用者：需要认证的页面、services/auth.js
 */
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '',
    userId: '',
    userInfo: null
  }),
  
  getters: {
    isLoggedIn: (state) => !!state.token
  },
  
  actions: {
    setToken(token) {
      this.token = token
    },
    
    setUserInfo(userInfo) {
      this.userInfo = userInfo
      this.userId = userInfo?.id || ''
    },
    
    logout() {
      this.token = ''
      this.userId = ''
      this.userInfo = null
    }
  }
})
