/**
 * 聊天字段映射
 * 职责：将聊天接口返回结构归一化为前端共享模型
 * 使用者：聊天 API 服务、聊天 Store
 */
import type { ChatMessage, ChatMessageContent, Conversation } from '@/shared/models/chat'
import type { ApiConversation, ApiMessage } from './types'

type ExtendRecord = Record<string, unknown>
type CardPayload = { cardType: string } & Record<string, unknown>

function toTimestamp(value: unknown, fallback = Date.now()): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) {
    const asNumber = Number(value)
    if (Number.isFinite(asNumber)) return asNumber
    const asDate = new Date(value).getTime()
    if (Number.isFinite(asDate)) return asDate
  }
  return fallback
}

function parseExtend(extend: ApiMessage['extend']): ExtendRecord {
  if (!extend) return {}
  if (typeof extend === 'object') return extend
  if (typeof extend === 'string') {
    try {
      const parsed = JSON.parse(extend)
      return parsed && typeof parsed === 'object' ? parsed : {}
    } catch {
      return {}
    }
  }
  return {}
}

function parseCard(content: string): null | CardPayload {
  const prefix = '[CARD]'
  if (!content || !content.startsWith(prefix)) return null
  try {
    const parsed = JSON.parse(content.slice(prefix.length))
    if (parsed && typeof parsed === 'object') return parsed
  } catch {
    return null
  }
  return null
}

function isImageLike(url: string, extend: ExtendRecord): boolean {
  const explicit = String(extend.fileType || extend.mimeType || '').toLowerCase()
  if (explicit.startsWith('image/')) return true
  return /\.(jpg|jpeg|png|gif|webp|bmp|heic|svg)(\?.*)?$/i.test(url || '')
}

export function mapConversation(apiItem: ApiConversation): Conversation {
  const peerId = String(apiItem.peerId || apiItem.id || '')
  return {
    id: peerId,
    title: apiItem.peerName || apiItem.title || '客服',
    avatar: apiItem.peerAvatarUrl || apiItem.peerAvatar || apiItem.avatar || '',
    lastMessage: apiItem.lastMsgContent || apiItem.lastMessage || apiItem.lastMsg || '',
    lastTime: toTimestamp(
      apiItem.lastMsgTime || apiItem.lastTime || apiItem.timestamp || apiItem.updateTime || apiItem.createTime
    ),
    unreadCount: Number(apiItem.unreadCount ?? apiItem.unread ?? 0) || 0,
    merchantId: String(apiItem.merchantId || apiItem.shopId || apiItem.storeId || peerId),
    shopId: String(apiItem.shopId || apiItem.storeId || '')
  }
}

export function mapMessage(apiItem: ApiMessage, conversationId: string, myUserId?: string): ChatMessage {
  const fromId = String(apiItem.fromId || apiItem.senderId || '')
  const from: 'user' | 'service' = myUserId && fromId === String(myUserId) ? 'user' : 'service'
  const rawContent = String(apiItem.content || apiItem.text || '')
  const extend = parseExtend(apiItem.extend)

  const messageType = apiItem.msgType ?? apiItem.msgKind ?? apiItem.messageType ?? apiItem.type ?? 1
  const numericType = Number(messageType)
  let type: ChatMessage['type'] = 'text'
  let content: ChatMessageContent = { text: rawContent }

  if (numericType === 2) {
    const duration = Number(extend.duration ?? extend.voiceDuration ?? 0) || 0
    if (duration > 0) {
      type = 'voice'
      content = { url: rawContent, duration }
    } else {
      type = isImageLike(rawContent, extend) ? 'image' : 'image'
      content = { url: rawContent }
    }
  } else {
    const card = parseCard(rawContent)
    if (card?.cardType === 'product') {
      type = 'product'
      content = {
        productId: card.productId ? String(card.productId) : undefined,
        productImage: card.productImage || '',
        productTitle: card.productTitle || '',
        productTag: card.productTag || '',
        productPrice: String(card.productPrice || '')
      }
    } else if (card?.cardType === 'order') {
      type = 'order'
      content = {
        orderId: card.orderId ? String(card.orderId) : undefined,
        orderNumber: card.orderNumber || '',
        productImage: card.productImage || '',
        productTitle: card.productTitle || '',
        orderPrice: String(card.orderPrice || ''),
        orderTime: card.orderTime || ''
      }
    }
  }

  const isRecalled = Number(apiItem.status) === 2
  if (isRecalled) {
    type = 'text'
    content = { text: '消息已撤回' }
  }

  return {
    id: String(apiItem.msgId || apiItem.id || `${conversationId}-${Date.now()}`),
    conversationId,
    from,
    type,
    content,
    createdAt: toTimestamp(apiItem.timestamp || apiItem.createdAt || apiItem.createTime),
    status: 'sent'
  }
}
