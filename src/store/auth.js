/**
 * 认证状态管理
 * 职责：管理用户登录状态、token、用户基本信息
 * 使用者：需要认证的页面、services/auth.js
 */
import { defineStore } from 'pinia'
import { post } from '@/services/request'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '',
    userId: '',
    userInfo: null,
    loginInFlight: false
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isLogin: (state) => !!state.token, // 别名，兼容不同命名
    userAvatar: (state) => {
      return state.userInfo?.avatar || state.userInfo?.avatarUrl || 'https://img.yzcdn.cn/vant/cat.jpeg'
    },
    profile: (state) => {
      return {
        avatar: state.userInfo?.avatar || state.userInfo?.avatarUrl || 'https://img.yzcdn.cn/vant/cat.jpeg',
        nickname: state.userInfo?.nickName || state.userInfo?.username || '用户',
        userId: state.userId || state.userInfo?.id || ''
      }
    }
  },

  actions: {
    setToken(token) {
      this.token = token
      // 同步写入 storage
      if (token) {
        uni.setStorageSync('token', token)
      } else {
        uni.removeStorageSync('token')
      }
    },

    setUserInfo(userInfo) {
      this.userInfo = userInfo
      this.userId = userInfo?.id || userInfo?.userId || ''
      // 确保余额字段存在
      if (this.userInfo && (this.userInfo.balance === undefined || this.userInfo.balance === null)) {
        this.userInfo.balance = 0
      }
      // 同步写入 storage
      if (userInfo) {
        uni.setStorageSync('userInfo', userInfo)
      } else {
        uni.removeStorageSync('userInfo')
      }
    },

    setLoginInFlight(value) {
      this.loginInFlight = value
    },

    updateBalance(amount) {
      if (this.userInfo) {
        const currentBalance = parseFloat(this.userInfo.balance || 0)
        const newBalance = currentBalance + parseFloat(amount)
        this.userInfo.balance = newBalance
        // 同步更新 storage
        uni.setStorageSync('userInfo', this.userInfo)
      }
    },

    /**
     * 微信登录（已废弃，登录逻辑已改为直接使用 getPhoneNumber 按钮）
     * @deprecated 请使用页面组件中的 getPhoneNumber 按钮直接触发登录
     */
    async loginWithWeixin() {
      // #ifdef H5
      // H5 环境不调用 wx.login，使用 mock 数据
      try {
        const mockToken = 'mock_token_' + Date.now()
        const mockUserInfo = {
          id: 'mock_' + Date.now(),
          nickname: '游客用户',
          username: '游客用户',
          avatar: 'https://img.yzcdn.cn/vant/cat.jpeg'
        }

        this.setToken(mockToken)
        this.setUserInfo(mockUserInfo)

        return true
      } catch (error) {
        console.error('H5 Mock 登录失败', error)
        throw error
      }
      // #endif

      // #ifdef MP-WEIXIN
      throw new Error('请使用页面组件中的 getPhoneNumber 按钮直接触发登录')
      // #endif
    },

    /**
     * 从 storage 恢复登录状态
     */
    initFromStorage() {
      try {
        const token = uni.getStorageSync('token')
        const userInfo = uni.getStorageSync('userInfo')

        if (token) {
          this.token = token
        }

        if (userInfo) {
          this.userInfo = userInfo
          this.userId = userInfo?.id || userInfo?.userId || ''
        }
      } catch (error) {
        console.error('从 storage 恢复登录状态失败', error)
      }
    },

    logout() {
      this.token = ''
      this.userId = ''
      this.userInfo = null
      // 清除 storage
      uni.removeStorageSync('token')
      uni.removeStorageSync('userInfo')
    }
  }
})
