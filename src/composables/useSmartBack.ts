/**
 * 智能返回 composable
 * 职责：统一处理返回逻辑，支持栈深判断和 fallback
 * 使用者：所有带返回按钮的页面
 */
import { navigateBack } from '@/utils/router'

export interface UseSmartBackOptions {
    /**
     * fallback 目标 URL（当栈深为 1 时）
     * @default '/pages/home/index'
     */
    fallbackUrl?: string
    /**
     * fallback 跳转类型
     * @default 'reLaunch'
     */
    fallbackType?: 'reLaunch' | 'switchTab'
}

/**
 * 智能返回处理
 * @param options 配置选项
 * @returns handleBack 函数
 */
export function useSmartBack(options: UseSmartBackOptions = {}) {
    const {
        fallbackUrl = '/pages/home/index',
        fallbackType = 'reLaunch'
    } = options

    const handleBack = () => {
        const pages = getCurrentPages()

        if (pages.length > 1) {
            // 栈深 > 1，正常返回
            navigateBack()
        } else {
            // 栈深 = 1，执行 fallback
            if (fallbackType === 'switchTab') {
                uni.switchTab({
                    url: fallbackUrl
                })
            } else {
                uni.reLaunch({
                    url: fallbackUrl
                })
            }
        }
    }

    return handleBack
}
