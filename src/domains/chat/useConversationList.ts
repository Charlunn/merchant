/**
 * 会话列表数据获取 Composable
 * 职责：封装会话列表数据获取逻辑，处理 loading/error，返回响应式数据
 * 使用者：ConversationListBlock 组件
 */
import { ref } from 'vue'
import { getConversations } from '@/services/chat/index'
import type { Conversation } from '@/shared/models/chat'

export function useConversationList() {
  const conversations = ref<Conversation[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  /**
   * 加载会话列表
   * 输入：无
   * 输出：更新响应式会话列表、加载态和错误态
   */
  const loadConversations = async () => {
    loading.value = true
    error.value = null

    try {
      const data = await getConversations()
      conversations.value = Array.isArray(data) ? data : []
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
