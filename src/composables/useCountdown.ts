/**
 * 倒计时 composable
 * 职责：提供倒计时功能，支持格式化显示和自动清理
 * 使用者：需要倒计时的页面
 */
import { ref, onUnmounted } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'

export interface UseCountdownOptions {
  /**
   * 目标时间戳（毫秒）或日期字符串
   * 日期字符串格式：YYYY-MM-DD 或 YYYY/MM/DD
   */
  targetTime: number | string | null | undefined
  /**
   * 是否自动开始（默认 true）
   */
  autoStart?: boolean
}

/**
 * 解析目标时间
 * 兼容 mp-weixin：YYYY-MM-DD 格式需要转换为 YYYY/MM/DD
 */
function parseTargetTime(targetTime: number | string | null | undefined): number | null {
  if (!targetTime) return null

  // 如果是数字，直接返回
  if (typeof targetTime === 'number') {
    return targetTime > 0 ? targetTime : null
  }

  // 如果是字符串，尝试解析
  try {
    // mp-weixin 兼容：将 YYYY-MM-DD 转换为 YYYY/MM/DD
    let dateStr = targetTime.trim()
    if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
      dateStr = dateStr.replace(/-/g, '/')
      // 如果没有时间部分，添加默认时间
      if (!dateStr.includes(' ')) {
        dateStr += ' 00:00:00'
      }
    }

    const targetDate = new Date(dateStr)
    const timestamp = targetDate.getTime()

    // 检查是否有效
    if (isNaN(timestamp) || timestamp <= 0) {
      return null
    }

    return timestamp
  } catch (error) {
    return null
  }
}

/**
 * 格式化剩余时间
 * @param remainMs 剩余毫秒数
 * @returns 格式化后的字符串
 */
function formatRemainTime(remainMs: number): string {
  if (remainMs <= 0) {
    return '00:00:00'
  }

  const totalSeconds = Math.floor(remainMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const pad = (n: number) => String(n).padStart(2, '0')

  if (days > 0) {
    return `${days}天 ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  } else {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  }
}

/**
 * 倒计时 composable
 */
export function useCountdown(options: UseCountdownOptions) {
  const { targetTime, autoStart = true } = options

  const remainTime = ref('')
  const isVisible = ref(false)
  let timer: ReturnType<typeof setInterval> | null = null

  const targetTimestamp = ref<number | null>(null)

  /**
   * 更新倒计时
   */
  const updateCountdown = () => {
    if (!targetTimestamp.value) {
      isVisible.value = false
      remainTime.value = ''
      return
    }

    const now = Date.now()
    const remainMs = Math.max(0, targetTimestamp.value - now)

    if (remainMs <= 0) {
      isVisible.value = false
      remainTime.value = ''
      stop()
      return
    }

    isVisible.value = true
    remainTime.value = formatRemainTime(remainMs)
  }

  /**
   * 开始倒计时
   */
  const start = () => {
    stop()

    const parsed = parseTargetTime(targetTime)
    if (!parsed) {
      isVisible.value = false
      remainTime.value = ''
      return
    }

    targetTimestamp.value = parsed

    // 立即更新一次
    updateCountdown()

    // 如果已过期，不启动定时器
    if (targetTimestamp.value <= Date.now()) {
      isVisible.value = false
      remainTime.value = ''
      return
    }

    // 每秒更新
    timer = setInterval(() => {
      updateCountdown()
    }, 1000)
  }

  /**
   * 停止倒计时
   */
  const stop = () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  /**
   * 重新设置目标时间
   */
  const setTargetTime = (newTargetTime: number | string | null | undefined) => {
    stop()
    const parsed = parseTargetTime(newTargetTime)
    targetTimestamp.value = parsed

    if (!parsed) {
      isVisible.value = false
      remainTime.value = ''
      return
    }

    // 立即更新一次
    updateCountdown()

    // 如果已过期，不启动定时器
    if (targetTimestamp.value <= Date.now()) {
      isVisible.value = false
      remainTime.value = ''
      return
    }

    // setTargetTime 设置新时间后，总是启动定时器（不管 autoStart 的值）
    // 因为调用 setTargetTime 就表示要开始倒计时
    timer = setInterval(() => {
      updateCountdown()
    }, 1000)
  }

  // 自动开始
  if (autoStart) {
    start()
  }

  // 生命周期清理
  onHide(() => {
    stop()
  })

  onShow(() => {
    if (autoStart && targetTimestamp.value) {
      start()
    }
  })

  onUnmounted(() => {
    stop()
  })

  return {
    remainTime,
    isVisible,
    start,
    stop,
    setTargetTime
  }
}
