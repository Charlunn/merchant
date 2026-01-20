/**
 * 用户资料状态管理
 * 职责：管理当前用户的详细资料信息
 * 使用者：个人资料相关页面、services/user.js
 */
import { defineStore } from 'pinia'

export const useProfileStore = defineStore('profile', {
  state: () => ({
    profile: null,
    loading: false
  }),
  
  actions: {
    setProfile(profile) {
      this.profile = profile
    },
    
    setLoading(loading) {
      this.loading = loading
    },
    
    updateProfileField(field, value) {
      if (this.profile) {
        this.profile[field] = value
      }
    }
  }
})
