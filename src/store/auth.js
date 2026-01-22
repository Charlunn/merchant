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
    isLoggedIn: (state) => !!state.token,
    userAvatar: (state) => {
      return state.userInfo?.avatar || 'https://img.yzcdn.cn/vant/cat.jpeg'
    }
  },
  
  actions: {
    setToken(token) {
      this.token = token
    },
    
    setUserInfo(userInfo) {
      this.userInfo = userInfo
      this.userId = userInfo?.id || ''
      // 确保余额字段存在
      if (this.userInfo && (this.userInfo.balance === undefined || this.userInfo.balance === null)) {
        this.userInfo.balance = 0
      }
    },
    
    updateBalance(amount) {
      if (this.userInfo) {
        const currentBalance = parseFloat(this.userInfo.balance || 0)
        const newBalance = currentBalance + parseFloat(amount)
        this.userInfo.balance = newBalance
      }
    },
    
    logout() {
      this.token = ''
      this.userId = ''
      this.userInfo = null
    }
  }
})
