/**
 * 透明叠加导航栏组件（OverlayNavBar）
 * 职责：
 *  - 提供透明导航栏，只叠加在页面顶部，不包裹页面，不改变页面布局
 *  - 支持随滚动从“透明 → 实色(阈值) → 回滚透明”的渐变 / 直接切换效果
 * 来源：从"我的订单页"提取的样式与结构
 * 特性：
 *  - fixed 定位 + 透明 spacer 占位，确保页面内容位置不变（兼容旧页面）
 *  - 可通过 fixedPage 禁用 spacer，避免本来一屏固定的页面被撑高变可滚
 */
<template>
  <!-- 导航栏本体（fixed 透明叠加） -->
  <view 
    class="overlay-navbar" 
    :style="navbarStyle"
  >
    <!-- 状态栏占位 -->
    <view 
      v-if="safe" 
      class="overlay-navbar__status" 
      :style="{ height: statusBarHeight + 'px' }"
    ></view>
    
    <!-- 导航栏主体 -->
    <view class="overlay-navbar__main">
      <view 
        v-if="showBack" 
        class="overlay-navbar__back" 
        @click="handleBack"
        :class="{ 'overlay-navbar__back--active': isPressing }"
        @touchstart="isPressing = true"
        @touchend="isPressing = false"
        @touchcancel="isPressing = false"
      >
        <view class="overlay-navbar__back-icon"></view>
      </view>
      <view v-else class="overlay-navbar__placeholder"></view>
      
      <!-- 标题区域（包含左侧图标和标题，整体居中） -->
      <view class="overlay-navbar__title-wrapper">
        <view v-if="$slots.left" class="overlay-navbar__left">
          <slot name="left"></slot>
        </view>
        <text 
          class="overlay-navbar__title"
          :style="{ color: titleColor }"
        >{{ title }}</text>
      </view>
      
      <view class="overlay-navbar__right">
        <slot name="right"></slot>
        <view v-if="!$slots.right" class="overlay-navbar__placeholder"></view>
      </view>
    </view>
  </view>
  
  <!-- 透明占位 spacer（关键：保持页面内容位置不变） -->
  <view 
    v-if="withSpacer && !fixedPage" 
    class="overlay-navbar__spacer" 
    :style="spacerStyle"
  ></view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStatusBarHeight } from '@/composables/useStatusBarHeight'
import { useSmartBack } from '@/composables/useSmartBack'

/**
 * 将 hex 颜色(#RRGGBB 或 #RGB) 转换为 { r,g,b }
 * 若已是 rgb/rgba 字符串，则返回 null，交由上层直接使用
 */
function parseHexColor (color) {
  if (!color || typeof color !== 'string') return null
  const hex = color.trim()
  if (!hex.startsWith('#')) return null

  let value = hex.slice(1)
  if (value.length === 3) {
    value = value.split('').map((ch) => ch + ch).join('')
  }
  if (value.length !== 6) return null

  const num = parseInt(value, 16)
  if (Number.isNaN(num)) return null

  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return { r, g, b }
}

const props = defineProps({
  /** 标题文本 */
  title: {
    type: String,
    default: ''
  },
  /** 是否显示返回键 */
  showBack: {
    type: Boolean,
    default: true
  },
  /** 返回模式：'auto' 智能返回，'back' 强制返回，'home' 强制回首页 */
  backMode: {
    type: String,
    default: 'auto',
    validator: (value) => ['auto', 'back', 'home'].includes(value)
  },
  /** 回首页路径（backMode='auto' 且栈深=1 时使用） */
  homePath: {
    type: String,
    default: '/pages/home/index'
  },
  /** 是否使用透明占位 spacer（保持页面内容位置不变） */
  withSpacer: {
    type: Boolean,
    default: true
  },
  /**
   * 当前页面滚动位置（由页面外部传入）
   * - 可来自 onPageScroll 或 scroll-view @scroll 的 detail.scrollTop
   */
  scrollTop: {
    type: Number,
    default: 0
  },
  /** 透明 → 实色 的触发阈值（滚动距离） */
  threshold: {
    type: Number,
    default: 50
  },
  /**
   * 渐变范围：
   * - 0：到阈值直接切换
   * - >0：从 threshold - fadeRange 开始到 threshold 平滑渐变
   */
  fadeRange: {
    type: Number,
    default: 0
  },
  /**
   * 透明度模式：
   * - 'switch'：直接 0/1 切换
   * - 'fade'：在 fadeRange 内平滑渐变
   */
  mode: {
    type: String,
    default: 'switch',
    validator: (value) => ['switch', 'fade'].includes(value)
  },
  /**
   * 实色背景基色：
   * - 支持 #RRGGBB / #RGB / rgb(...) / rgba(...)
   */
  solidColor: {
    type: String,
    default: '#FFFFFF'
  },
  /**
   * 最小透明度：
   * - 0：完全透明
   * - >0：类似玻璃遮罩，给一点点暗层
   */
  minAlpha: {
    type: Number,
    default: 0
  },
  /**
   * 是否为“本来一屏固定”的页面：
   * - true：导航仍 fixed，但不渲染 spacer，避免撑高导致整页可滚
   */
  fixedPage: {
    type: Boolean,
    default: false
  },
  /**
   * 导航栏内容高度（不含状态栏）
   * - 默认 56，与订单页保持一致
   */
  navBarHeight: {
    type: Number,
    default: 56
  },
  /** 标题颜色 */
  titleColor: {
    type: String,
    default: 'var(--nav-title-color, #323233)'
  },
  /** 返回键背景色（默认透明） */
  backBg: {
    type: String,
    default: 'var(--nav-back-bg, transparent)'
  },
  /** 是否包含状态栏安全区 */
  safe: {
    type: Boolean,
    default: true
  },
  /** z-index */
  zIndex: {
    type: Number,
    default: 1000
  }
})

const statusBarHeight = useStatusBarHeight()
const isPressing = ref(false)

// 计算总高度（状态栏 + 导航栏）
const totalHeight = computed(() => {
  return (props.safe ? statusBarHeight.value : 0) + props.navBarHeight
})

/**
 * 根据 scrollTop / threshold / fadeRange / mode 计算透明度 alpha ∈ [0,1]
 * 再结合 minAlpha 计算最终透明度 finalAlpha
 */
const finalAlpha = computed(() => {
  const scrollTop = Math.max(0, props.scrollTop || 0)
  const threshold = Math.max(0, props.threshold || 0)
  const fadeRange = Math.max(0, props.fadeRange || 0)

  let alphaBase = 0

  if (props.mode === 'switch' || fadeRange === 0) {
    alphaBase = scrollTop >= threshold ? 1 : 0
  } else {
    // fade 模式
    const start = Math.max(0, threshold - fadeRange)
    if (scrollTop <= start) {
      alphaBase = 0
    } else if (scrollTop >= threshold) {
      alphaBase = 1
    } else {
      alphaBase = (scrollTop - start) / fadeRange
    }
  }

  const clampedBase = Math.min(1, Math.max(0, alphaBase))
  const min = Math.min(1, Math.max(0, props.minAlpha || 0))
  // finalAlpha = minAlpha + (1 - minAlpha) * alphaBase
  return min + (1 - min) * clampedBase
})

// 导航栏样式
const navbarStyle = computed(() => {
  const style = {
    zIndex: props.zIndex || 'var(--nav-z-index, 1000)',
    // 向外暴露总高度，便于页面按需使用
    '--nav-total-h': `${totalHeight.value}px`
  }

  const alpha = finalAlpha.value
  const baseColor = (props.solidColor || '').trim()

  if (!baseColor) {
    // 未配置实色，则保持默认透明背景
    return style
  }

  const hexParsed = parseHexColor(baseColor)

  if (hexParsed) {
    const { r, g, b } = hexParsed
    style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${alpha})`
  } else if (baseColor.startsWith('rgba')) {
    // 已是 rgba：用当前 alpha 替换原 alpha
    // 简单处理：提取前三个通道，忽略原有 alpha
    const match = baseColor.match(/rgba?\s*\(\s*([^)]+)\)/i)
    if (match) {
      const parts = match[1].split(',').map((s) => s.trim())
      const [r, g, b] = parts
      style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${alpha})`
    } else {
      style.backgroundColor = baseColor
    }
  } else if (baseColor.startsWith('rgb')) {
    const match = baseColor.match(/rgb\s*\(\s*([^)]+)\)/i)
    if (match) {
      const parts = match[1].split(',').map((s) => s.trim())
      const [r, g, b] = parts
      style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${alpha})`
    } else {
      style.backgroundColor = baseColor
    }
  } else {
    // 非 rgb/rgba/hex，直接使用传入值（尊重调用方）
    style.backgroundColor = baseColor
  }

  return {
    ...style
  }
})

// spacer 样式
const spacerStyle = computed(() => {
  return {
    height: `${totalHeight.value}px`
  }
})

// 返回逻辑处理
const handleBack = () => {
  if (props.backMode === 'back') {
    // 强制返回
    const { navigateBack } = require('@/utils/router')
    navigateBack().catch(() => {
      // 返回失败时回首页
      uni.reLaunch({ url: props.homePath })
    })
  } else if (props.backMode === 'home') {
    // 强制回首页
    uni.reLaunch({ url: props.homePath })
  } else {
    // 'auto' 模式：智能返回（能返回就返回，不能就回首页）
    const smartBack = useSmartBack({ 
      fallbackUrl: props.homePath,
      fallbackType: 'reLaunch'
    })
    smartBack()
  }
}
</script>

<style lang="scss" scoped>
// 引入导航栏样式令牌
@import '@/styles/tokens/navbar.scss';

.overlay-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  width: 100%;
  background: var(--nav-bg, transparent);
  z-index: var(--nav-z-index, 1000);
  pointer-events: none; // 默认不拦截点击，只让子元素可点击
  
  &__status {
    width: 100%;
    // 状态栏占位，透明
  }
  
  &__main {
    height: var(--nav-bar-height, 56px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--nav-padding-h, 16px);
    position: relative;
    pointer-events: auto; // 内部元素可点击
  }
  
  &__back {
    width: var(--nav-back-size, 44px);
    height: var(--nav-back-size, 44px);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: var(--nav-back-bg, transparent);
    border-radius: 0; // 无圆角，无胶囊背景
    transition: opacity 0.2s;
    cursor: pointer;
    
    &-icon {
      width: 16px;
      height: 16px;
      border-left: 2px solid var(--nav-back-color, #323233);
      border-bottom: 2px solid var(--nav-back-color, #323233);
      transform: rotate(45deg);
      box-sizing: border-box;
      margin-left: 6px;
    }
    
    &--active {
      opacity: var(--nav-back-active-opacity, 0.6);
    }
  }
  
  &__title-wrapper {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  
  &__left {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
  
  &__title {
    font-size: var(--nav-title-size, 18px);
    font-weight: var(--nav-title-weight, 700);
    color: var(--nav-title-color, #323233);
    white-space: nowrap;
    pointer-events: none; // 标题不可点击
  }
  
  &__right {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
  
  &__placeholder {
    width: var(--nav-back-size, 44px);
    flex-shrink: 0;
  }
}

// 透明占位 spacer（关键：保持页面内容位置不变）
.overlay-navbar__spacer {
  width: 100%;
  background: transparent; // 必须透明，不影响渐变
  flex-shrink: 0;
  pointer-events: none;
}
</style>
