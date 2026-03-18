/**
 * 会话列表数据获取 Composable
 * 职责：封装会话列表数据获取逻辑，处理 loading/error，返回响应式数据
 * 使用者：ConversationListBlock 组件
 */
import { ref } from 'vue'
import { getConversations } from '@/services/chat/index'

export function useConversationList() {
  const conversations = ref<any[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  const loadConversations = async () => {
    loading.value = true
    error.value = null

    try {
      // TODO: 替换为真实 API 调用
      // const data = await getConversations()
      // conversations.value = data || []
      
      // 当前保持原组件行为：不实际请求，返回空数组
      conversations.value = []
    } catch (err) {
      console.error('加载会话列表失败', err)
      error.value = err instanceof Error ? err : new Error(String(err))
      conversations.value = []
    } finally {
      loading.value = false
    }
  }

  return {
    conversations,
    loading,
    error,
    loadConversations,
  }
}
