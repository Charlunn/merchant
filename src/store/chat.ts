/**
 * 聊天状态管理（Pinia）
 * 职责：管理会话列表、消息列表、发送消息等状态
 * 使用者：聊天页面、消息列表页面
 */
import { defineStore } from 'pinia'
import type { Conversation, ChatMessage } from '@/domains/chat/models'
import * as chatService from '@/services/chat'
import { useAuthStore } from '@/store/auth'

export const useChatStore = defineStore('chat', {
  state: () => ({
    conversations: [] as Conversation[],
    messagesByConv: {} as Record<string, ChatMessage[]>,
    cursorByConv: {} as Record<string, string | undefined>
  }),

  getters: {
    getMessages: (state) => (conversationId: string) => {
      return state.messagesByConv[conversationId] || []
    }
  },

  actions: {
    /** 获取会话列表 */
    async fetchConversations() {
      const list = await chatService.getConversations()
      this.conversations = list
      return list
    },

    /** 获取消息列表 */
    async fetchMessages(conversationId: string, options?: { refresh?: boolean; limit?: number }) {
      const { refresh = false, limit = 50 } = options || {}
      
      if (refresh) {
        this.messagesByConv[conversationId] = []
        this.cursorByConv[conversationId] = undefined
      }

      const cursor = this.cursorByConv[conversationId]
      const res = await chatService.getMessages(conversationId, { cursor, limit })
      
      if (refresh) {
        this.messagesByConv[conversationId] = res.list
      } else {
        const existing = this.messagesByConv[conversationId] || []
        this.messagesByConv[conversationId] = [...existing, ...res.list]
      }
      
      this.cursorByConv[conversationId] = res.nextCursor
      return res.list
    },

    /** 发送文本消息（乐观更新） */
    async sendText(conversationId: string, text: string) {
      const authStore = useAuthStore()
      const localId = `local-${Date.now()}`
      const localMsg: ChatMessage = {
        id: localId,
        conversationId,
        from: 'user',
        type: 'text',
        content: { text },
        createdAt: Date.now(),
        status: 'sending'
      }

      // 乐观插入
      if (!this.messagesByConv[conversationId]) {
        this.messagesByConv[conversationId] = []
      }
      this.messagesByConv[conversationId].push(localMsg)

      try {
        const res = await chatService.sendMessage(conversationId, {
          type: 'text',
          content: { text }
        })
        
        // 更新为成功状态
        const index = this.messagesByConv[conversationId].findIndex(m => m.id === localId)
        if (index !== -1) {
          this.messagesByConv[conversationId][index] = {
            ...localMsg,
            id: res.serverId,
            createdAt: res.createdAt,
            status: 'sent'
          }
        }
        
        return res
      } catch (error) {
        // 更新为失败状态
        const index = this.messagesByConv[conversationId].findIndex(m => m.id === localId)
        if (index !== -1) {
          this.messagesByConv[conversationId][index].status = 'failed'
        }
        throw error
      }
    },

    /** 发送语音消息 */
    async sendVoice(conversationId: string, tempFilePath: string, duration?: number) {
      const authStore = useAuthStore()
      
      // 先上传
      const uploadRes = await chatService.uploadVoice(tempFilePath)
      
      // 再发送
      const res = await chatService.sendMessage(conversationId, {
        type: 'voice',
        content: {
          url: uploadRes.url,
          duration: duration || uploadRes.duration || 0,
          tempFilePath
        }
      })

      // 插入消息
      const msg: ChatMessage = {
        id: res.serverId,
        conversationId,
        from: 'user',
        type: 'voice',
        content: {
          url: uploadRes.url,
          duration: duration || uploadRes.duration || 0
        },
        createdAt: res.createdAt,
        status: 'sent'
      }

      if (!this.messagesByConv[conversationId]) {
        this.messagesByConv[conversationId] = []
      }
      this.messagesByConv[conversationId].push(msg)
      
      return msg
    },

    /** 追加接收到的消息（WebSocket/轮询） */
    appendIncomingMessage(conversationId: string, msg: ChatMessage) {
      if (!this.messagesByConv[conversationId]) {
        this.messagesByConv[conversationId] = []
      }
      this.messagesByConv[conversationId].push(msg)
    },

    /** 标记已读 */
    async markRead(conversationId: string) {
      await chatService.markRead(conversationId)
      const conv = this.conversations.find(c => c.id === conversationId)
      if (conv) {
        conv.unreadCount = 0
      }
    }
  }
})
