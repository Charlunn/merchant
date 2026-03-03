import { defineStore } from 'pinia'

export const useLoadingStore = defineStore('loading', {
  state: () => ({
    visible: false,
    text: '加载中...',
    mask: true,
    customImage: null // 如果设置，将显示图片/GIF 而不是默认的 loading 动画
  }),
  actions: {
    show(options = {}) {
      if (typeof options === 'string') {
        this.text = options
      } else {
        this.text = options.title || '加载中...'
        this.mask = options.mask !== false
        this.customImage = options.image || null
      }
      this.visible = true
    },
    hide() {
      this.visible = false
      // 这里的 reset 是可选的，如果不想保留上次的状态
      this.text = '加载中...'
      this.customImage = null
    }
  }
})
