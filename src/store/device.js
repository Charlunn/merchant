/**
 * 设备信息状态管理
 * 职责：存储设备信息、屏幕尺寸、安全区域、响应式断点等
 * 使用者：适配层工具、需要设备信息的组件
 */
import { defineStore } from 'pinia'

export const useDeviceStore = defineStore('device', {
  state: () => ({
    deviceInfo: null,
    breakpoint: 'md', // xs | sm | md | lg
    gridCols: 12,
    safeAreaInsets: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    },
    platform: {
      isIOS: false,
      isAndroid: false,
      isH5: false,
      isWeixinMP: false
    }
  }),
  
  actions: {
    setDeviceInfo(info) {
      this.deviceInfo = info
    },
    
    setBreakpoint(bp) {
      this.breakpoint = bp
    },
    
    setGridCols(cols) {
      this.gridCols = cols
    },
    
    setSafeAreaInsets(insets) {
      this.safeAreaInsets = insets
    },
    
    setPlatform(platform) {
      this.platform = { ...this.platform, ...platform }
    }
  }
})
