/**
 * 商品评价数据获取 Composable
 * 职责：封装商品评价数据获取逻辑，处理 loading/error，返回响应式数据
 * 使用者：ProductReviewPreview 组件
 */
import { ref } from 'vue'
import { getProductReviews } from '@/services/review'

export function useProductReviews(productId: string | (() => string)) {
    const reviewData = ref({
        totalCount: 0,
        list: [],
    })

    const loading = ref(false)
    const error = ref<Error | null>(null)

    const loadPreview = async (limit = 3) => {
        const id = typeof productId === 'function' ? productId() : productId
        if (!id) return

        loading.value = true
        error.value = null

        try {
            // 优先显示5星评价
            const result = await getProductReviews(id, {
                tab: 'good', // 好评（4-5星）
                page: 1,
                limit: limit,
            })

            // 如果好评不足3条，补充全部评价
            if (result.list.length < limit) {
                const allResult = await getProductReviews(id, {
                    tab: 'all',
                    page: 1,
                    limit: limit,
                })
                // 合并去重，优先显示5星
                const goodReviews = result.list.filter((r) => r.rating === 5)
                const otherReviews = allResult.list.filter(
                    (r) => !goodReviews.find((gr) => gr.id === r.id)
                )
                reviewData.value = {
                    totalCount: allResult.totalCount,
                    list: [...goodReviews, ...otherReviews].slice(0, limit),
                }
            } else {
                reviewData.value = {
                    totalCount: result.totalCount,
                    list: result.list.slice(0, limit),
                }
            }
        } catch (err) {
            // 保持旧组件行为：静默处理，不重置 reviewData
            error.value = err instanceof Error ? err : new Error(String(err))
            // 不要改动 reviewData.value
        } finally {
            loading.value = false
        }
    }

    return {
        reviewData,
        loading,
        error,
        loadPreview,
    }
}
