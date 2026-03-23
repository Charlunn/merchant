/**
 * 聊天状态 Store
 * 职责：维护会话列表、消息缓存、未读状态与 WebSocket 连接
 * 使用者：消息页、聊天页
 */
import { defineStore } from 'pinia'
import type { Conversation, ChatMessage } from '@/domains/chat/models'
import * as chatService from '@/services/chat/index'
import { useAuthStore } from '@/store/auth'
import { getBaseUrl } from '@/services/request'
import { mapMessage } from '@/services/chat/mapper'

type SocketTaskLike = ReturnType<typeof uni.connectSocket>
type TimerHandle = ReturnType<typeof setInterval> | ReturnType<typeof setTimeout>
type SocketBody = Record<string, unknown>

function isSocketBody(value: unknown): value is SocketBody {
  return typeof value === 'object' && value !== null
}

// 按消息 id 去重，并按创建时间升序排列，避免分页和实时消息合并后出现重复或乱序。
function uniqueById(messages: ChatMessage[]): ChatMessage[] {
  const map = new Map<string, ChatMessage>()
  messages.forEach(item => {
    if (!item?.id) return
    map.set(item.id, item)
  })
  return Array.from(map.values()).sort((a, b) => a.createdAt - b.createdAt)
}

// 优先使用本地配置的 IM 地址，其次基于接口基础地址推导 WebSocket 地址。
function normalizeWsUrl(): string {
  const custom = uni.getStorageSync('IM_WS_URL')
  if (custom && typeof custom === 'string') return custom

  // --- For Development ---
  // To connect to your local WebSocket server on port 18081, uncomment the following line.
  // If you are testing on a real device, replace 'localhost' with your computer's IP address.
  // return 'ws://localhost:18081/im/ws'

  const base = getBaseUrl()
  if (!base) return ''
  if (base.startsWith('https://')) return base.replace('https://', 'wss://').replace('8083', '18081')+ '/im'
  if (base.startsWith('http://')) return base.replace('http://', 'ws://').replace('8083', '18081')+ '/im'
  return ''
}

export const useChatStore = defineStore('chat', {
  state: () => ({
    // 会话列表及每个会话的消息、分页状态都按会话 id 缓存，方便切换会话时直接复用。
    conversations: [] as Conversation[],
    messagesByConv: {} as Record<string, ChatMessage[]>,
    pageByConv: {} as Record<string, number>,
    hasMoreByConv: {} as Record<string, boolean>,
    activeConversationId: '',
    socketConnected: false,
    socketTask: null as SocketTaskLike | null,
    heartbeatTimer: null as TimerHandle | null,
    reconnectTimer: null as TimerHandle | null,
    reconnectDelay: 1200
  }),

  getters: {
    // 统一兜底，避免页面直接读取 undefined。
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
      // 刷新时从第一页覆盖，本地上拉翻页时继续请求下一页。
      const currentPage = refresh ? 1 : (this.pageByConv[conversationId] || 1) + 1
      const result = await chatService.getMessages(conversationId, {
        pageNum: currentPage,
        pageSize
      })

      const incoming = [...(result.list || [])].sort((a, b) => a.createdAt - b.createdAt)
      if (refresh) {
        this.messagesByConv[conversationId] = incoming
      } else {
        // 历史消息通常是向前翻页拿到更早的数据，这里与现有消息合并后再统一去重排序。
        const existing = this.messagesByConv[conversationId] || []
        this.messagesByConv[conversationId] = uniqueById([...incoming, ...existing])
      }

      this.pageByConv[conversationId] = result.pageNum
      this.hasMoreByConv[conversationId] = result.hasMore
      return incoming
    },

    async sendText(conversationId: string, text: string) {
      const localId = `local-${Date.now()}`
      // 先插入本地发送态消息，保证用户侧发送操作立即有反馈。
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
        // 服务端返回后，用正式消息 id 和时间覆盖本地占位消息。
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

      // 图片先上传文件，再以上传后的可访问地址发送消息体。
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

      // 语音时长优先使用调用方传入值，没有时再回退到上传接口识别的时长。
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
      // 实时消息和本地占位消息都走同一入口，统一保证列表去重和排序。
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
        // 当前会话或自己发出的消息不累加未读，其他情况视为新的未读消息。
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

    handleSocketPayload(payload: unknown) {
      if (!payload) return
      let body: unknown = payload
      if (typeof payload === 'string') {
        try {
          body = JSON.parse(payload)
        } catch {
          return
        }
      }

      if (!isSocketBody(body)) return

      const eventType = String(body.type || body.msgType || body.msgKind || body.messageType || '').toLowerCase()
      if (['ping', 'pong', 'heartbeat'].includes(eventType)) return

      const authStore = useAuthStore()
      const myUserId = String(authStore.userId || authStore.userInfo?.id || '')
      const candidate = isSocketBody(body.data) ? body.data : body
      const toId = String(candidate.toId || '')
      const fromId = String(candidate.fromId || '')

      // 单聊场景下，会话 id 始终取“对方 id”；群聊则直接使用群 id。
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
        // 当前正在查看该会话时，收到对方新消息后立即同步已读状态。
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
            // 定时心跳用于维持连接，服务端无业务消息时也能及时感知断线。
            this.socketTask.send({ data: 'ping' })
          }
        }, 25000)
      })

      task.onMessage((res) => {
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
        // 断线后逐步退避重连，避免频繁失败时持续打满请求。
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
