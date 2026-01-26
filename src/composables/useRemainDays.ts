/**
 * 剩余天数计算 composable
 * 职责：计算目标日期距离今天的天数（向上取整，最小为 0）
 * 使用者：待归还详情页等需要显示剩余天数的页面
 */
import { computed, type Ref } from 'vue'

/**
 * 计算剩余天数
 * @param targetDate 目标日期（可以是字符串 YYYY-MM-DD、YYYY.MM.DD 或 Date 对象）
 * @returns 剩余天数（向上取整，最小为 0），如果日期无效则返回 null
 */
export function useRemainDays(targetDate: Ref<string | Date | null | undefined> | string | Date | null | undefined) {
  const remainDays = computed(() => {
    let date: Date | null = null

    // 处理响应式 ref
    const dateValue = typeof targetDate === 'object' && 'value' in targetDate ? targetDate.value : targetDate

    if (!dateValue) {
      return null
    }

    // 如果是 Date 对象
    if (dateValue instanceof Date) {
      date = dateValue
    } else if (typeof dateValue === 'string') {
      // 处理字符串日期：支持 YYYY-MM-DD 和 YYYY.MM.DD
      const normalizedDate = dateValue.replace(/\./g, '-')
      date = new Date(normalizedDate)
    }

    // 验证日期有效性
    if (!date || isNaN(date.getTime())) {
      return null
    }

    // 计算时间差（毫秒）
    const now = new Date()
    const diff = date.getTime() - now.getTime()

    // 转换为天数并向上取整，最小为 0
    const days = Math.ceil(diff / 86400000)
    return Math.max(0, days)
  })

  return remainDays
}
