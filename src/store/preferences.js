/**
 * 用户偏好设置状态管理
 * 职责：管理用户偏好（主题模式、字体大小、位置偏好等）
 * 使用者：设置页面、主题/字体工具
 */
import { defineStore } from 'pinia'
import { setWithTTL, getWithTTL } from '@/utils/native/storage'

const STORAGE_KEY = 'user_preferences'

export const usePreferencesStore = defineStore('preferences', {
  state: () => ({
    themeMode: 'light', // 'light' | 'dark'
    fontScale: 1, // 字体缩放比例
    cityCode: '',
    cityName: ''
  }),
  
  actions: {
    /**
     * 从本地存储加载偏好设置
     */
    async loadPreferences() {
      try {
        const saved = await getWithTTL(STORAGE_KEY)
        if (saved) {
          this.themeMode = saved.themeMode || 'light'
          this.fontScale = saved.fontScale || 1
          this.cityCode = saved.cityCode || ''
          this.cityName = saved.cityName || ''
        }
      } catch (e) {
        console.warn('加载用户偏好失败', e)
      }
    },
    
    /**
     * 保存偏好设置到本地存储
     */
    async savePreferences() {
      try {
        await setWithTTL(STORAGE_KEY, {
          themeMode: this.themeMode,
          fontScale: this.fontScale,
          cityCode: this.cityCode,
          cityName: this.cityName
        }, 365 * 24 * 60 * 60 * 1000) // 1年
      } catch (e) {
        console.error('保存用户偏好失败', e)
      }
    },
    
    setThemeMode(mode) {
      this.themeMode = mode
      this.savePreferences()
    },
    
    setFontScale(scale) {
      this.fontScale = scale
      this.savePreferences()
    },
    
    setCity(cityCode, cityName) {
      this.cityCode = cityCode
      this.cityName = cityName
      this.savePreferences()
    }
  }
})
