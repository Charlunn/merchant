/**
 * 认证状态管理
 * 职责：统一管理 token、登录态、用户信息及按需拉取逻辑
 */
import { defineStore } from 'pinia'
import { get } from '@/services/request'

const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'
const REFRESH_TOKEN_KEY = 'refreshToken'

function normalizeUserInfo(raw) {
  if (!raw || typeof raw !== 'object') return null

  const userId = raw.userId || raw.id || ''
  const merchantId = raw.merchantId || ''
  const nickName = raw.nickName || raw.nickname || ''
  const userName = raw.userName || raw.username || ''
  const phonenumber = raw.phonenumber || raw.phoneNumber || raw.phone || ''
  const avatarUrl = raw.avatarUrl || ''
  const totalAmount = raw.totalAmount ?? raw.amount ?? raw.totalRevenueAmount ?? 0

  const normalized = {
    ...raw,
    id: raw.id || userId,
    userId,
    merchantId,
    nickName,
    userName,
    username: raw.username || userName,
    phonenumber,
    avatarUrl,
    totalAmount,
    amount: raw.amount ?? totalAmount,
    coupons: raw.coupons ?? raw.couponCount ?? 0,
    favorites: raw.favorites ?? raw.favoriteCount ?? 0
  }

  // 兼容钱包字段
  if (normalized.balance === undefined || normalized.balance === null) {
    normalized.balance = raw.amount ?? 0
  }

  return normalized
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '',
    refreshToken: '',
    userId: '',
    userInfo: null,
    loginInFlight: false,
    profileInFlight: false,
    profileLoadedAt: 0
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    isLogin: (state) => !!state.token,
    userAvatar: (state) => {
      return state.userInfo?.avatarUrl || state.userInfo?.avatar || 'https://img.yzcdn.cn/vant/cat.jpeg'
    },
    profile: (state) => {
      return {
        avatar: state.userInfo?.avatarUrl || state.userInfo?.avatar || 'https://img.yzcdn.cn/vant/cat.jpeg',
        nickname: state.userInfo?.nickName || state.userInfo?.userName || state.userInfo?.username || '用户',
        userId: state.userId || state.userInfo?.id || ''
      }
    }
  },

  actions: {
    setToken(token) {
      this.token = token || ''
      if (this.token) {
        uni.setStorageSync(TOKEN_KEY, this.token)
      } else {
        uni.removeStorageSync(TOKEN_KEY)
      }
    },

    setRefreshToken(refreshToken) {
      this.refreshToken = refreshToken || ''
      if (this.refreshToken) {
        uni.setStorageSync(REFRESH_TOKEN_KEY, this.refreshToken)
      } else {
        uni.removeStorageSync(REFRESH_TOKEN_KEY)
      }
    },

    /**
     * 从登录返回结构中提取认证信息
     */
    applyLoginData(loginData = {}) {
      const accessToken = loginData.access_token || loginData.accessToken || loginData.token || ''
      const refreshToken = loginData.refresh_token || loginData.refreshToken || ''
      const userId = loginData.userId || loginData.id || ''
      const merchantId = loginData.merchantId || ''

      if (accessToken) this.setToken(accessToken)
      if (refreshToken) this.setRefreshToken(refreshToken)
      if (userId) this.userId = userId

      // 登录接口已返回基础用户态字段，先落库用于页面即时展示。
      const loginUserInfo = normalizeUserInfo({
        ...(this.userInfo || {}),
        ...loginData,
        userId: userId || this.userId,
        merchantId: merchantId || this.userInfo?.merchantId || '',
        balance: loginData.balance ?? this.userInfo?.balance ?? 0,
        totalAmount: loginData.totalAmount ?? loginData.amount ?? this.userInfo?.totalAmount ?? 0
      })
      if (loginUserInfo) {
        this.setUserInfo(loginUserInfo)
      }
    },

    setUserInfo(userInfo) {
      const normalized = normalizeUserInfo(userInfo)
      this.userInfo = normalized
      this.userId = normalized?.id || normalized?.userId || this.userId || ''
      this.profileLoadedAt = normalized ? Date.now() : 0

      if (normalized) {
        uni.setStorageSync(USER_INFO_KEY, normalized)
      } else {
        uni.removeStorageSync(USER_INFO_KEY)
      }
    },

    patchUserInfo(partial = {}) {
      this.setUserInfo({ ...(this.userInfo || {}), ...partial })
    },

    setLoginInFlight(value) {
      this.loginInFlight = !!value
    },

    updateBalance(amount) {
      if (!this.userInfo) return
      const currentBalance = parseFloat(this.userInfo.balance || 0)
      const delta = parseFloat(amount || 0)
      this.patchUserInfo({ balance: currentBalance + delta })
    },

    initFromStorage() {
      try {
        const token = uni.getStorageSync(TOKEN_KEY)
        const refreshToken = uni.getStorageSync(REFRESH_TOKEN_KEY)
        const userInfo = uni.getStorageSync(USER_INFO_KEY)

        this.token = token || ''
        this.refreshToken = refreshToken || ''

        if (userInfo) {
          this.setUserInfo(userInfo)
        }
      } catch (error) {
        console.error('restore auth state failed', error)
      }
    },

    /**
     * 拉取当前登录用户信息
     */
    async fetchCurrentUser({ force = false, silent = false } = {}) {
      if (!this.token) return null
      if (this.profileInFlight) return this.userInfo
      if (!force && this.userInfo) return this.userInfo

      this.profileInFlight = true
      try {
        const resp = await get('/merchant/profile')
        const profile = resp?.data || resp

        if (resp?.code && resp.code !== 200) {
          throw new Error(resp?.msg || '获取用户信息失败')
        }

        if (profile) {
          const prev = this.userInfo || {}
          const mergedProfile = {
            ...prev,
            ...profile
          }

          // 后端 profile 若未返回商家字段，保留登录接口拿到的值。
          if (!mergedProfile.merchantId) {
            mergedProfile.merchantId = prev.merchantId || ''
          }
          if (mergedProfile.totalAmount === undefined || mergedProfile.totalAmount === null || mergedProfile.totalAmount === '') {
            mergedProfile.totalAmount = prev.totalAmount ?? prev.amount ?? 0
          }
          if (mergedProfile.balance === undefined || mergedProfile.balance === null || mergedProfile.balance === '') {
            mergedProfile.balance = prev.balance ?? 0
          }

          this.setUserInfo(mergedProfile)
        }

        return this.userInfo
      } catch (error) {
        if (!silent) {
          console.error('fetch current user failed', error)
        }
        throw error
      } finally {
        this.profileInFlight = false
      }
    },

    /**
     * 对外统一入口：页面需要用户信息时调用
     */
    async ensureUserInfo({ force = false, silent = true } = {}) {
      if (!this.token) return null
      if (!force && this.userInfo) return this.userInfo
      return this.fetchCurrentUser({ force: true, silent })
    },

    logout() {
      this.token = ''
      this.refreshToken = ''
      this.userId = ''
      this.userInfo = null
      this.loginInFlight = false
      this.profileInFlight = false
      this.profileLoadedAt = 0

      uni.removeStorageSync(TOKEN_KEY)
      uni.removeStorageSync(USER_INFO_KEY)
      uni.removeStorageSync(REFRESH_TOKEN_KEY)
    },

    /**
     * 兼容旧逻辑，不再使用
     */
    async loginWithWeixin() {
      throw new Error('请使用 getPhoneNumber 登录流程')
    }
  }
})
