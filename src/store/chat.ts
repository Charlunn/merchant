import { defineStore } from 'pinia'
import type { Conversation, ChatMessage } from '@/domains/chat/models'
import * as chatService from '@/services/chat/index'
import { useAuthStore } from '@/store/auth'
import { getBaseUrl } from '@/services/request'
import { mapMessage } from '@/services/chat/mapper'

function uniqueById(messages: ChatMessage[]): ChatMessage[] {
  const map = new Map<string, ChatMessage>()
  messages.forEach(item => {
    if (!item?.id) return
    map.set(item.id, item)
  })
  return Array.from(map.values()).sort((a, b) => a.createdAt - b.createdAt)
}

function normalizeWsUrl(): string {
  const custom = uni.getStorageSync('IM_WS_URL')
  if (custom && typeof custom === 'string') return custom
  const base = getBaseUrl()
  if (!base) return ''
  if (base.startsWith('https://')) return base.replace('https://', 'wss://').replace('8083', '18081')+ '/im'
  if (base.startsWith('http://')) return base.replace('http://', 'ws://').replace('8083', '18081')+ '/im'
  return ''
}

export const useChatStore = defineStore('chat', {
  state: () => ({
    conversations: [] as Conversation[],
    messagesByConv: {} as Record<string, ChatMessage[]>,
    pageByConv: {} as Record<string, number>,
    hasMoreByConv: {} as Record<string, boolean>,
    activeConversationId: '',
    socketConnected: false,
    socketTask: null as any,
    heartbeatTimer: null as any,
    reconnectTimer: null as any,
    reconnectDelay: 1200
  }),

  getters: {
    getMessages: (state) => (conversationId: string) => {
      return state.messagesByConv[conversationId] || []
    }
  },

  actions: {
    setActiveConversation(conversationId: string) {
      this.activeConversationId = conversationId || ''
    },

    clearActiveConversation() {
      this.activeConversationId = ''
    },

    async fetchConversations() {
      const list = await chatService.getConversations()
      this.conversations = list.sort((a, b) => b.lastTime - a.lastTime)
      return this.conversations
    },

    async fetchMessages(conversationId: string, options?: { refresh?: boolean; pageSize?: number }) {
      const { refresh = false, pageSize = 20 } = options || {}
      const currentPage = refresh ? 1 : (this.pageByConv[conversationId] || 1) + 1
      const result = await chatService.getMessages(conversationId, {
        pageNum: currentPage,
        pageSize
      })

      const incoming = [...(result.list || [])].sort((a, b) => a.createdAt - b.createdAt)
      if (refresh) {
        this.messagesByConv[conversationId] = incoming
      } else {
        const existing = this.messagesByConv[conversationId] || []
        this.messagesByConv[conversationId] = uniqueById([...incoming, ...existing])
      }

      this.pageByConv[conversationId] = result.pageNum
      this.hasMoreByConv[conversationId] = result.hasMore
      return incoming
    },

    async sendText(conversationId: string, text: string) {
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

      this.appendIncomingMessage(conversationId, localMsg)
      this.updateConversationSummary(conversationId, text, localMsg.createdAt, true)

      try {
        const res = await chatService.sendMessage(conversationId, {
          type: 'text',
          content: { text }
        })
        const list = this.messagesByConv[conversationId] || []
        const index = list.findIndex(m => m.id === localId)
        if (index !== -1) {
          list[index] = { ...list[index], id: res.serverId, createdAt: res.createdAt, status: 'sent' }
        }
        this.updateConversationSummary(conversationId, text, res.createdAt, true)
        return res
      } catch (error) {
        const list = this.messagesByConv[conversationId] || []
        const index = list.findIndex(m => m.id === localId)
        if (index !== -1) {
          list[index] = { ...list[index], status: 'failed' }
        }
        throw error
      }
    },

    async sendImage(conversationId: string, tempFilePath: string) {
      const localId = `local-image-${Date.now()}`
      const localMsg: ChatMessage = {
        id: localId,
        conversationId,
        from: 'user',
        type: 'image',
        content: { url: tempFilePath },
        createdAt: Date.now(),
        status: 'sending'
      }
      this.appendIncomingMessage(conversationId, localMsg)

      const uploaded = await chatService.uploadFile(tempFilePath)
      const sent = await chatService.sendMessage(conversationId, {
        type: 'image',
        content: { url: uploaded.url }
      })
      const list = this.messagesByConv[conversationId] || []
      const index = list.findIndex(m => m.id === localId)
      if (index !== -1) {
        list[index] = {
          ...list[index],
          id: sent.serverId,
          createdAt: sent.createdAt,
          content: { url: uploaded.url },
          status: 'sent'
        }
      }
      this.updateConversationSummary(conversationId, '[图片]', sent.createdAt, true)
      return sent
    },

    async sendVoice(conversationId: string, tempFilePath: string, duration?: number) {
      const localId = `local-voice-${Date.now()}`
      const localMsg: ChatMessage = {
        id: localId,
        conversationId,
        from: 'user',
        type: 'voice',
        content: { url: tempFilePath, duration: Number(duration || 0) || 0 },
        createdAt: Date.now(),
        status: 'sending'
      }
      this.appendIncomingMessage(conversationId, localMsg)

      const uploaded = await chatService.uploadVoice(tempFilePath)
      const sent = await chatService.sendMessage(conversationId, {
        type: 'voice',
        content: {
          url: uploaded.url,
          duration: Number(duration || uploaded.duration || 0) || 0
        }
      })
      const list = this.messagesByConv[conversationId] || []
      const index = list.findIndex(m => m.id === localId)
      if (index !== -1) {
        list[index] = {
          ...list[index],
          id: sent.serverId,
          createdAt: sent.createdAt,
          content: {
            url: uploaded.url,
            duration: Number(duration || uploaded.duration || 0) || 0
          },
          status: 'sent'
        }
      }
      this.updateConversationSummary(conversationId, '[语音]', sent.createdAt, true)
      return sent
    },

    appendIncomingMessage(conversationId: string, msg: ChatMessage) {
      if (!this.messagesByConv[conversationId]) {
        this.messagesByConv[conversationId] = []
      }
      this.messagesByConv[conversationId] = uniqueById([
        ...this.messagesByConv[conversationId],
        msg
      ])
    },

    updateConversationSummary(conversationId: string, lastMessage: string, lastTime: number, self = false) {
      const conv = this.conversations.find(c => c.id === conversationId)
      if (conv) {
        conv.lastMessage = lastMessage
        conv.lastTime = lastTime
        if (!self && conversationId !== this.activeConversationId) {
          conv.unreadCount = Number(conv.unreadCount || 0) + 1
        }
      } else {
        this.conversations.unshift({
          id: conversationId,
          title: conversationId,
          avatar: '',
          lastMessage,
          lastTime,
          unreadCount: self ? 0 : 1,
          merchantId: conversationId
        })
      }
      this.conversations.sort((a, b) => b.lastTime - a.lastTime)
    },

    async markRead(conversationId: string) {
      if (!conversationId) return
      await chatService.markRead(conversationId)
      const conv = this.conversations.find(c => c.id === conversationId)
      if (conv) conv.unreadCount = 0
    },

    handleSocketPayload(payload: any) {
      if (!payload) return
      let body: any = payload
      if (typeof payload === 'string') {
        try {
          body = JSON.parse(payload)
        } catch {
          return
        }
      }

      const eventType = String(body.type || body.msgType || body.msgKind || body.messageType || '').toLowerCase()
      if (['ping', 'pong', 'heartbeat'].includes(eventType)) return

      const authStore = useAuthStore()
      const myUserId = String(authStore.userId || authStore.userInfo?.id || '')
      const candidate: any = body.data && typeof body.data === 'object' ? body.data : body
      const toId = String(candidate.toId || '')
      const fromId = String(candidate.fromId || '')

      const conversationId = toId.startsWith('group_')
        ? toId
        : (fromId && fromId === myUserId ? toId : fromId)

      if (!conversationId) return

      const msg = mapMessage(candidate, conversationId, myUserId)
      this.appendIncomingMessage(conversationId, msg)

      let summary = '[消息]'
      if (msg.type === 'text') summary = String(msg.content?.text || '')
      if (msg.type === 'image') summary = '[图片]'
      if (msg.type === 'voice') summary = '[语音]'
      if (msg.type === 'order') summary = '[订单]'
      if (msg.type === 'product') summary = '[商品]'

      this.updateConversationSummary(conversationId, summary, msg.createdAt, msg.from === 'user')

      if (conversationId === this.activeConversationId && msg.from !== 'user') {
        this.markRead(conversationId).catch(() => {})
      }
    },

    initSocket() {
      const authStore = useAuthStore()
      if (!authStore.token) return
      if (this.socketConnected || this.socketTask) return

      const wsBase = normalizeWsUrl()
      if (!wsBase) return

      const url = `${wsBase}${wsBase.includes('?') ? '&' : '?'}token=${encodeURIComponent(authStore.token)}`
      const task = uni.connectSocket({ url, complete: () => {} })
      this.socketTask = task

      task.onOpen(() => {
        this.socketConnected = true
        this.reconnectDelay = 1200
        if (this.reconnectTimer) {
          clearTimeout(this.reconnectTimer)
          this.reconnectTimer = null
        }
        if (this.heartbeatTimer) clearInterval(this.heartbeatTimer)
        this.heartbeatTimer = setInterval(() => {
          if (this.socketConnected && this.socketTask) {
            this.socketTask.send({ data: 'ping' })
          }
        }, 25000)
      })

      task.onMessage((res: any) => {
        this.handleSocketPayload(res?.data)
      })

      const handleClose = () => {
        this.socketConnected = false
        this.socketTask = null
        if (this.heartbeatTimer) {
          clearInterval(this.heartbeatTimer)
          this.heartbeatTimer = null
        }
        if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
        this.reconnectTimer = setTimeout(() => {
          this.initSocket()
        }, this.reconnectDelay)
        this.reconnectDelay = Math.min(this.reconnectDelay + 1200, 8000)
      }

      task.onClose(handleClose)
      task.onError(handleClose)
    },

    closeSocket() {
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer)
        this.heartbeatTimer = null
      }
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer)
        this.reconnectTimer = null
      }
      if (this.socketTask) {
        this.socketTask.close({})
      }
      this.socketTask = null
      this.socketConnected = false
    }
  }
})
