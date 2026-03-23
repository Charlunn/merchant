/**
 * 聊天 API 服务
 * 职责：对接聊天相关远程接口，包括会话、消息、发送与上传能力
 * 使用者：聊天 Store、聊天页面
 */
import { get, post, upload } from '../request'
import type { ChatMessage, ChatMessageContent, Conversation } from '@/shared/models/chat'
import { mapConversation, mapMessage } from './mapper'
import type { ApiConversation, ApiEnvelope, ApiMessage, ApiSendMessageResp } from './types'

function unwrap<T>(resp: ApiEnvelope<T> | T): T {
  if (resp && typeof resp === 'object' && Object.prototype.hasOwnProperty.call(resp, 'code')) {
    const envelope = resp as ApiEnvelope<T>
    if (typeof envelope.code === 'number' && envelope.code !== 200) {
      throw new Error(envelope.msg || '请求失败')
    }
    return envelope.data as T
  }
  return resp as T
}

function toMessagePayload(msg: { type: ChatMessage['type']; content: ChatMessageContent }): {
  type: number
  content: string
  extend?: string
} {
  if (msg.type === 'product' || msg.type === 'order') {
    return {
      type: 1,
      content: `[CARD]${JSON.stringify({
        cardType: msg.type,
        ...(msg.content || {})
      })}`
    }
  }

  if (msg.type === 'voice') {
    return {
      type: 2,
      content: msg.content?.url || '',
      extend: JSON.stringify({ duration: Number(msg.content?.duration || 0) || 0 })
    }
  }

  if (msg.type === 'image') {
    return {
      type: 2,
      content: msg.content?.url || ''
    }
  }

  return {
    type: 1,
    content: msg.content?.text || ''
  }
}

function toTimestamp(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value)
    if (Number.isFinite(n)) return n
    const t = new Date(value).getTime()
    if (Number.isFinite(t)) return t
  }
  return Date.now()
}

export async function getConversations(): Promise<Conversation[]> {
  const resp = await get('/im/msg/list')
  const data = unwrap<ApiConversation[]>(resp) || []
  return data.map(mapConversation)
}

export async function getMessages(
  conversationId: string,
  params?: { pageNum?: number; pageSize?: number }
): Promise<{ list: ChatMessage[]; pageNum: number; pageSize: number; hasMore: boolean }> {
  const pageNum = Number(params?.pageNum || 1) || 1
  const pageSize = Number(params?.pageSize || 20) || 20
  const resp = await get('/im/msg/history', {
    toUserId: conversationId,
    pageNum,
    pageSize
  })
  const data = unwrap<ApiMessage[]>(resp) || []
  const { useAuthStore } = await import('@/store/auth')
  const authStore = useAuthStore()
  const myUserId = String(authStore.userId || authStore.userInfo?.id || '')
  const list = data.map(item => mapMessage(item, conversationId, myUserId))
  return {
    list,
    pageNum,
    pageSize,
    hasMore: list.length >= pageSize
  }
}

export async function sendMessage(
  conversationId: string,
  msg: { type: ChatMessage['type']; content: ChatMessageContent }
): Promise<{ serverId: string; createdAt: number }> {
  const payload = toMessagePayload(msg)
  const resp = await post('/im/msg/send', {
    toUserId: conversationId,
    content: payload.content,
    type: payload.type,
    ...(payload.extend ? { extend: payload.extend } : {})
  })
  const data = unwrap<ApiSendMessageResp | null>(resp) || {}
  return {
    serverId: String(data.msgId || data.id || `server-${Date.now()}`),
    createdAt: toTimestamp(data.timestamp || data.createdAt)
  }
}

export async function uploadFile(filePath: string): Promise<{ url: string; fileName?: string; ossId?: string }> {
  const resp = await upload('/im/msg/upload/file', filePath, { name: 'file' })
  const data = unwrap<{ url: string; fileName?: string; ossId?: string }>(resp)
  if (!data?.url) {
    throw new Error('上传失败：未返回文件地址')
  }
  return data
}

export async function uploadVoice(filePath: string): Promise<{ url: string; duration?: number }> {
  const data = await uploadFile(filePath)
  return { url: data.url }
}

export async function markRead(conversationId: string): Promise<void> {
  const resp = await post('/im/msg/session/clearUnread', { peerId: conversationId })
  unwrap(resp)
}
