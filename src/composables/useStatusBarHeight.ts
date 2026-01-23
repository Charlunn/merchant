/**
 * 状态栏高度 composable
 * 职责：统一获取状态栏高度，避免重复代码
 * 使用者：所有自定义导航栏页面
 */
import { ref, onMounted } from 'vue'

/**
 * 获取状态栏高度
 * @returns {Ref<number>} 状态栏高度（px）
 */
export function useStatusBarHeight() {
    const statusBarHeight = ref(0)

    onMounted(() => {
        try {
            const systemInfo = uni.getSystemInfoSync()
            statusBarHeight.value = systemInfo.statusBarHeight || 0
        } catch (error) {
            statusBarHeight.value = 0
        }
    })

    return statusBarHeight
}
