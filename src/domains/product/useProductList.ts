/**
 * 商品列表数据获取 Composable
 * 职责：封装商品列表数据获取逻辑，处理 loading/error，返回响应式数据
 * 使用者：MineGuessLikeFeedBlock 等组件
 */
import { ref } from 'vue'
import { getProductList } from '@/services/product'

export function useProductList() {
  const products = ref<any[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  const loadProducts = async (params?: { page?: number; pageSize?: number; [key: string]: any }) => {
    loading.value = true
    error.value = null

    try {
      // TODO: 替换为真实 API 调用
      // const data = await getProductList({ page: 1, pageSize: 6 })
      // products.value = data.list || []
      
      // 当前保持原组件行为：不实际请求，返回空数组
      products.value = []
    } catch (err) {
      console.error('加载商品列表失败', err)
      error.value = err instanceof Error ? err : new Error(String(err))
      products.value = []
    } finally {
      loading.value = false
    }
  }

  return {
    products,
    loading,
    error,
    loadProducts,
  }
}
